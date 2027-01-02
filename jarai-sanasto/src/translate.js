// Kääntäjä: etsii tekstistä sanaston sanat ja lauseet (pisin osuma ensin).
// Se ei tunne kielioppia, joten tulos on sanasta sanaan, ei valmis käännös.
import { WORDS, fold, search } from "./words.js";
import { FORMS, NO_GUESS, stems, fits } from "./suomi.js";

const clean = s => fold(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const nfc = s => s.toLowerCase().normalize("NFC");
const noParens = s => s.replace(/\([^)]*\)/g, " ");

// avain (sanat ilman erikoismerkkejä) → sanaston rivit, erikseen kumpaankin suuntaan
const INDEX = { j: new Map(), f: new Map() };
const MAX = { j: 1, f: 1 };
function put(k, key, w, rank) {
  if (!key) return;
  const list = INDEX[k].get(key) || [];
  if (!list.some(x => x.w === w)) list.push({ w, rank });
  INDEX[k].set(key, list);
  MAX[k] = Math.max(MAX[k], key.split(" ").length);
}
for (const w of WORDS) {
  for (const k of ["j", "f"]) {
    const src = noParens(k === "j" ? w.jra : w.fi), dst = noParens(k === "j" ? w.fi : w.jra);
    if (src.includes("...")) continue;
    put(k, clean(src), w, 0);
    // "haistaa, tuoksua" = kaksi vaihtoehtoa; lauseen pilkku ei erota vaihtoehtoja
    const alts = src.split(/[,/;]/).map(clean).filter(Boolean);
    if (alts.length > 1 && alts.every(a => a.split(" ").length <= 2) && clean(dst).split(" ").length <= 4) alts.forEach(a => put(k, a, w, 1));
  }
}
// Arkisana ennen erisnimeä: "isäni" on oma isä, ei Isä (Jumala).
const name = w => (/^\p{Lu}/u.test(w.fi) ? 1 : 0);
for (const k of ["j", "f"]) for (const list of INDEX[k].values()) list.sort((a, b) => a.rank - b.rank || name(a.w) - name(b.w));

// Suomen taivutetut muodot ja synonyymit → sanaston sana (lista: suomi.js).
const FI = {}, FI_RAW = {};
for (const [base, forms] of Object.entries(FORMS)) {
  const key = clean(base);
  if (INDEX.f.has(key)) for (const f of forms.split(" ")) { FI[fold(f)] ??= key; (FI_RAW[fold(f)] ??= new Set()).add(f); }
}

const WORD_LIST = [...INDEX.f.keys()].filter(k => !k.includes(" ") && k.length > 3);
const STEMS = new Map();
for (const key of INDEX.f.keys()) if (!key.includes(" ") && key.length > 2) for (const s of stems(key)) STEMS.set(s, [...(STEMS.get(s) || []), key]);
// Ä ja ö erottavat sanoja (väärä ei ole vaara), joten arvattu alku tarkistetaan myös niiden kanssa.
const sameLetters = (key, raw, n) => !/[äö]/.test(raw) || INDEX.f.get(key).some(x => nfc(x.w.fi).split(/[^\p{L}]+/u).some(t => t.slice(0, n) === raw.slice(0, n)));

// Arvaus taivutetusta suomen sanasta: "taloon" → "talo". Mieluummin ei mitään kuin väärä sana.
function guess(word, raw) {
  const plain = word.replace(/ko$/, ""); // oletko → olet
  for (const w of [word, plain]) { if (FI[w] && (!/[äö]/.test(nfc(raw)) || [...FI_RAW[w]].some(f => nfc(raw).startsWith(f) || f === nfc(raw)))) return FI[w]; // sää ei ole saa
    if (w !== word && INDEX.f.has(w)) return w; }
  if (word.length < 4 || NO_GUESS.test(word)) return null;
  // Ensin oikea taivutus (pisin vartalo), sitten pelkkä samanlainen alku.
  for (let n = word.length; n > 2; n--) for (const kind of ["n", "v"]) {
    if (!fits(kind, word.slice(n))) continue;
    const hit = (STEMS.get(kind + word.slice(0, n)) || []).find(k => sameLetters(k, nfc(raw), Math.min(n, k.length) - 2));
    if (hit) return hit;
  }
  if (word.length < 5) return null;
  let best = null, top = 0;
  for (const k of WORD_LIST) {
    let n = 0;
    while (n < k.length && n < word.length && k[n] === word[n]) n++;
    const cut = k.length - n, tail = word.length - n;
    if (n < 4 || cut > 2 || tail > 4 || (cut && n < 6)) continue;
    const score = n * 2 - cut * 2 - tail;
    if (score > top && sameLetters(k, nfc(raw), n)) { top = score; best = k; }
  }
  return best;
}

const tokens = t => " " + nfc(t).split(/[^\p{L}\p{M}\p{N}ʼ]+/u).filter(Boolean).join(" ") + " ";
const spelled = (w, k, original) => tokens(k === "j" ? w.jra : w.fi).includes(tokens(original));

function rows(k, key, original) {
  const list = (INDEX[k].get(key) || []).map(x => x.w);
  // Jos erikoismerkit on kirjoitettu, täsmälleen sama sana voittaa (đaŏ ei ole đao).
  const same = list.filter(w => spelled(w, k, original));
  const seen = new Set(), target = w => nfc(k === "j" ? w.fi : w.jra);
  return (same.length ? same : list).filter(w => !seen.has(target(w)) && seen.add(target(w))).slice(0, 3);
}

export function translate(text, from) {
  const raw = text.match(/[\p{L}\p{M}\p{N}ʼ']+/gu) || [];
  const words = raw.map(clean);
  if (!words.length) return null;
  const marked = from === "j" && nfc(text) !== fold(text).normalize("NFC");
  // Vähiten tuntemattomia sanoja ja vähiten palasia.
  const best = Array(words.length + 1).fill(null);
  best[words.length] = { cost: 0 };
  for (let i = words.length - 1; i >= 0; i--) {
    const options = [];
    for (let n = Math.min(MAX[from], words.length - i); n > 0; n--) {
      const key = words.slice(i, i + n).join(" ");
      if (!INDEX[from].has(key)) continue;
      // "ană kâo ruă" = lapseni on sairas, ei lapsi + "kâo ruă"
      if (from === "j" && n > 1 && i > 0 && /^(kao|ih|nu|go|gih|gonu|ta)$/.test(words[i]) && !/^(anun|samo|todah|todang|yuako)$/.test(words[i - 1])) continue;
      // "tämä on minun" ei saa katkaista lausetta "tämä on minun taloni"
      if (from === "f" && n > 1 && i + n < words.length && /^(minun|sinun|hanen|meidan|teidan|heidan)$/.test(words[i + n - 1])) continue;
      const exact = !marked || INDEX[from].get(key).some(x => spelled(x.w, from, raw.slice(i, i + n).join(" ")));
      if (exact || n === 1) options.push({ n, key, cost: exact ? 1 : 5 });
    }
    if (from === "f" && !INDEX.f.has(words[i])) { const g = guess(words[i], raw[i]); if (g) options.push({ n: 1, key: g, cost: 3, guessed: true }); }
    options.push({ n: 1, key: null, cost: 10 });
    best[i] = options.map(o => ({ ...o, cost: o.cost + best[i + o.n].cost })).reduce((a, b) => (b.cost < a.cost ? b : a));
  }
  const parts = [];
  for (let i = 0; i < words.length; i += best[i].n) {
    const { n, key, guessed } = best[i], src = raw.slice(i, i + n).join(" ");
    parts.push({ src, guessed: !!guessed, words: key ? rows(from, key, guessed ? key : src) : [] });
  }
  return { parts, whole: parts.length === 1 && !parts[0].guessed && parts[0].words.length ? parts[0].words : null };
}

// Samanlaiset lauseet: paljon samoja harvinaisia sanoja.
const stem = (t, k) => (k === "j" ? t : (FI[t] || t).slice(0, 5));
const SETS = { j: null, f: null };
function sets(k) {
  if (SETS[k]) return SETS[k];
  const df = new Map();
  const rowsOf = WORDS.map(w => { const s = new Set(clean(k === "j" ? w.jra : w.fi).split(" ").map(t => stem(t, k))); s.forEach(t => df.set(t, (df.get(t) || 0) + 1)); return { w, s }; });
  return (SETS[k] = { rows: rowsOf, weight: t => Math.log(WORDS.length / (1 + (df.get(t) || 0))) });
}
export function similar(text, from, max = 6) {
  const q = new Set(clean(text).split(" ").filter(Boolean).map(t => stem(t, from)));
  if (q.size < 2) return search(text, from).slice(0, max);
  const { rows: all, weight } = sets(from);
  const total = [...q].reduce((a, t) => a + weight(t), 0);
  return all.map(({ w, s }) => {
    let hit = 0, size = 0;
    s.forEach(t => { const x = weight(t); size += x; if (q.has(t)) hit += x; });
    return [s.size > 1 ? (2 * hit) / (total + size) : 0, w];
  }).filter(([x]) => x > 0.42).sort((a, b) => b[0] - a[0]).slice(0, max).map(([, w]) => w);
}
