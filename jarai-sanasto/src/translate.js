// Kääntäjä: etsii tekstistä sanaston sanat ja lauseet (pisin osuma ensin).
// Se ei tunne kielioppia, joten tulos on sanasta sanaan, ei valmis käännös.
import { WORDS, fold, search } from "./words.js";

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
for (const k of ["j", "f"]) for (const list of INDEX[k].values()) list.sort((a, b) => a.rank - b.rank);

// Suomen tavallisimmat taivutetut muodot → sanaston perusmuoto.
const FI = Object.fromEntries(Object.entries({
  "minä": "minua minut minun minussa minusta minuun minulla minulta", "sinä": "sinua sinut sinun sinussa sinusta sinuun sinulla sinulta",
  "hän": "häntä hänet hänen hänessä hänestä häneen hänellä häneltä", "me": "meitä meidät meidän meissä meistä meihin meillä meiltä",
  "te": "teitä teidät teidän teissä teistä teihin teillä teiltä", "he": "heitä heidät heidän heissä heistä heihin heillä heiltä ne",
  "olla": "olen olet on olemme olette ovat ole oli olin olit olivat olkaa olkoon ollut oleva", "ei": "en et emme ette eivät eikä",
  "älä": "älkää älköön", "tämä": "tätä tämän nämä näitä näiden", "tuo": "se sitä sen tuota tuon nuo", "joka": "jotka jota jonka joita joiden",
  "mikä": "mitä minkä mitkä", "kuka": "ketä kenen keitä ketkä", "kaikki": "kaikkea kaiken kaikkia kaikkien", "mennä": "menen menet menee menemme menette menevät mene menkää meni meni mennyt",
  "tulla": "tulen tulet tulee tulemme tulette tulevat tule tulkaa tuli tullut", "tehdä": "teen teet tekee teemme teette tekevät tee tehkää teki tehnyt",
  "nähdä": "näen näet näkee näemme näette näkevät näe näki nähnyt", "antaa": "annan annat annamme annatte antavat anna antakaa antoi antanut",
  "haluta": "haluan haluat haluaa haluamme haluatte haluavat", "voida": "voin voit voi voimme voitte voivat", "syödä": "syön syöt syö syömme syötte syövät syökää söi syönyt",
  "juoda": "juon juot juo juomme juotte juovat juokaa joi juonut", "vesi": "vettä veden vedessä vedellä", "päivä": "päivää päivän päivänä", "yö": "yötä yön yöllä",
  "äiti": "äidin äidille", "isä": "isää isän isälle", "lapsi": "lasta lapsen lapset lapsia lasten lapselle", "sanoa": "sanon sanot sanoo sanoi sanovat", "tietää": "tiedän tiedät tietävät tiedä",
  "ystävä": "ystävää ystävän ystäväni ystävät", "käsi": "kättä käden kädet", "elämä": "elämää elämän", "työ": "työtä työn", "ruoka": "ruokaa ruoan ruoasta ruokaan", "nälkä": "nälkää nälissä", "kiittää": "kiitos kiitä kiitän kiitämme kiittäkää",
}).flatMap(([base, forms]) => forms.split(" ").map(f => [fold(f), fold(base)])));

const WORD_LIST = { f: [...INDEX.f.keys()].filter(k => !k.includes(" ") && k.length > 3) };

// Arvaus taivutetusta suomen sanasta: "taloon" → "talo". Mieluummin ei mitään kuin väärä sana.
function guess(word) {
  const plain = word.replace(/ko$/, ""); // oletko → olet
  for (const w of [word, plain]) { if (FI[w] && INDEX.f.has(FI[w])) return FI[w]; if (w !== word && INDEX.f.has(w)) return w; }
  if (word.length < 5) return null;
  let best = null, top = 0;
  for (const k of WORD_LIST.f) {
    let n = 0;
    while (n < k.length && n < word.length && k[n] === word[n]) n++;
    const cut = k.length - n, tail = word.length - n;
    if (n < 4 || cut > 2 || tail > 5 || (cut && n < 6)) continue;
    const score = n * 2 - cut * 2 - tail;
    if (score > top) { top = score; best = k; }
  }
  return best;
}

const tokens = t => " " + nfc(t).split(/[^\p{L}\p{M}\p{N}ʼ]+/u).filter(Boolean).join(" ") + " ";
const spelled = (w, k, original) => tokens(k === "j" ? w.jra : w.fi).includes(tokens(original));

function rows(k, key, original) {
  const list = (INDEX[k].get(key) || []).map(x => x.w);
  // Jos erikoismerkit on kirjoitettu, täsmälleen sama sana voittaa (đaŏ ei ole đao).
  const same = list.filter(w => spelled(w, k, original));
  return (same.length ? same : list).slice(0, 3);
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
      const exact = !marked || INDEX[from].get(key).some(x => spelled(x.w, from, raw.slice(i, i + n).join(" ")));
      if (exact || n === 1) options.push({ n, key, cost: exact ? 1 : 5 });
    }
    if (from === "f" && !INDEX.f.has(words[i])) { const g = guess(words[i]); if (g) options.push({ n: 1, key: g, cost: 3, guessed: true }); }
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
