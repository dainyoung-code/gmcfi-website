// Sanat luetaan suoraan tiedostosta docs/jarai-sanasto.md (repon juuressa).
import md from "../../docs/jarai-sanasto.md?raw";

// Sanaston otsikko → sivulla näkyvä aihe. Tuntematon otsikko näkyy omalla nimellään.
const TOPICS = [
  [/^Pikkusanat/, "Pikkusanat"],
  [/^(Löydetty Raamatusta|Usko ja elämä|Usko ja uusi elämä|Hengen hedelmä)/, "Usko"],
  [/^(Jumalanpalvelus|Seurakun|Eri-ikäiset|Seurakunnan vahvistamat)/, "Seurakunta"],
  [/^Rukous/, "Rukous"],
  [/^Saarna/, "Saarna"],
  [/^Musiikki/, "Musiikki"],
  [/^Joulu/, "Joulu"],
  [/^Pääsiäinen/, "Pääsiäinen"],
  [/^Häät/, "Häät"],
  [/^(Hautajaiset|Toivo)/, "Hautajaiset ja lohdutus"],
  [/^(Pyhäkoulu|Lasten|Nooan|Joona|Laupias|Hyvä paimen|Luominen)/, "Lapset ja Raamatun kertomukset"],
  [/^(Ihmiset|Arki: (Perhe|Ihmiset))/, "Ihmiset ja perhe"],
  [/^Numerot/, "Numerot"],
  [/^(Arki: Aika|Aika, luonto|Arki: Ilmansuunnat)/, "Aika, luonto ja paikka"],
  [/^(Tekeminen|Arki: (Tavallisia|Tekeminen))/, "Verbit"],
  [/^Arki: (Tervehdykset|Lyhyitä)/, "Tervehdykset ja lyhyet lauseet"],
  [/^Arki: (Koti|Ruoka)/, "Koti, ruoka ja vaatteet"],
];
const SKIP = /^(Epävarmat|Tarkistamatta|Luetut|Säännöt)/;

// Haku toimii ilman erikoismerkkejä: "hroi tojuh" löytää "Hrơi Tơjuh".
export const fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u02bc']/g, "")
  .replace(/đ/g, "d").replace(/ƀ/g, "b").replace(/\s+/g, " ").trim();

function topicOf(heading) {
  const h = heading.replace(/\s*\(.*$/, "");
  const hit = TOPICS.find(([re]) => re.test(h));
  return hit ? hit[1] : h.replace(/^Arki:\s*/, "").replace(/:.*$/, "");
}

// Ä ja Ö ovat suomen omia kirjaimia; jarain Ă, Â, Ơ ja Ƀ löytyvät kirjainten A, O ja B alta.
const letterOf = (text, sort) => {
  const first = text.replace(/^[^\p{L}\p{N}]+/u, "").charAt(0).toUpperCase();
  return "ÅÄÖ".includes(first) ? first : sort.charAt(0).toUpperCase();
};

// Hakua varten: koko teksti, vaihtoehdot erikseen ("sĭt, djơ̆" → sit | djo) ja aakkostus.
function side(text) {
  const all = fold(text);
  const plain = all.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  const alts = plain.split(/\s*[,/;]\s*/).map(x => x.replace(/[.!?“”"]/g, "").trim()).filter(Boolean);
  const sort = plain.replace(/^[^\p{L}\p{N}]+/u, "") || all;
  return { words: " " + all.replace(/[^\p{L}\p{N}]+/gu, " ") + " ", alts, sort, letter: letterOf(text, sort) };
}

function parse(text) {
  const out = [], seen = new Set();
  let topic = null;
  for (const line of text.split("\n")) {
    const h = line.match(/^#{2,3} (.+)/);
    if (h) { topic = SKIP.test(h[1]) ? null : topicOf(h[1]); continue; }
    if (!topic || !line.startsWith("| ")) continue;
    const [fi, jra] = line.split("|").slice(1, 3).map(x => x.trim());
    if (!jra || fi === "Suomi" || fi === "Numero") continue;
    // "mies / nainen | đah rơkơi / đah kơmơi" on kaksi eri sanaa.
    const fis = fi.split(" / "), jras = jra.split(" / ");
    const pairs = fis.length === jras.length ? fis.map((f, i) => [f, jras[i]]) : [[fi, jra]];
    for (const [f, j] of pairs) {
      const id = fold(f) + "|" + fold(j);
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ id, fi: f, jra: j, topic, f: side(f), j: side(j) });
    }
  }
  return out;
}

export const WORDS = parse(md);
export const TOPIC_LIST = [...new Set(WORDS.map(w => w.topic))];
export const TOPIC_COUNT = Object.fromEntries(TOPIC_LIST.map(t => [t, WORDS.filter(w => w.topic === t).length]));

// Aakkosellinen lista kumpaankin suuntaan. from: "j" = jaraista suomeksi, "f" = suomesta jaraiksi.
const sorted = (from, locale) => {
  const c = new Intl.Collator(locale, { numeric: true });
  const text = w => (from === "j" ? w.jra : w.fi).toLowerCase().replace(/^[^\p{L}\p{N}]+/u, "");
  return [...WORDS].sort((a, b) => (from === "j" ? c.compare(a.j.sort, b.j.sort) || c.compare(a.jra, b.jra) : c.compare(text(a), text(b))));
};
export const BY_ALPHA = { j: sorted("j", "vi"), f: sorted("f", "fi") };
export const LETTERS = Object.fromEntries(["j", "f"].map(k => [k, [...new Set(BY_ALPHA[k].map(w => w[k].letter))].filter(l => /\p{L}/u.test(l))]));

// Parhaat osumat ensin: sama sana, sanan alku, sana lauseen sisällä, sanan osa.
export function search(query, from, list = WORDS) {
  const q = fold(query);
  if (!q) return [];
  const inner = " " + q.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (inner === " ") return [];
  const score = s => s.alts.includes(q) ? 0
    : s.words.startsWith(inner + " ") ? 1
    : s.words.startsWith(inner) ? 2
    : s.words.includes(inner + " ") ? 3
    : s.words.includes(inner) ? 4
    : s.words.includes(inner.trim()) ? 5 : 9;
  // Jos haussa on erikoismerkit, täsmälleen samoin kirjoitetut tulevat ensin (đaŏ ennen sanaa đao).
  const exact = query.toLowerCase().normalize("NFC").trim();
  const marks = exact !== q;
  const miss = w => marks && !(from === "j" ? w.jra : w.fi).toLowerCase().normalize("NFC").includes(exact) ? 10 : 0;
  return list.map(w => [score(w[from]), w]).filter(([s]) => s < 9).map(([s, w]) => [s + miss(w), w])
    .sort((a, b) => a[0] - b[0] || a[1][from].sort.length - b[1][from].sort.length).map(([, w]) => w);
}
