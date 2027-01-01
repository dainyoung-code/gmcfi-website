// Sanasivun aineisto luetaan suoraan projektin sanastosta (docs/jarai-sanasto.md).
import md from "../docs/jarai-sanasto.md?raw";

// Sanaston otsikko → sivulla näkyvä aihe. Tuntematon otsikko näkyy omalla nimellään.
const TOPICS = [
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
  [/^(Tekeminen|Arki: Tavallisia)/, "Verbit"],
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
  return hit ? hit[1] : h.replace(/^Arki:\s*/, "").replace(/: lisää( \d+)?$/, "");
}

function parse(text) {
  const out = [], seen = new Set();
  let topic = null;
  for (const line of text.split("\n")) {
    const h = line.match(/^#{2,3} (.+)/);
    if (h) { topic = SKIP.test(h[1]) ? null : topicOf(h[1]); continue; }
    if (!topic || !line.startsWith("| ")) continue;
    const [fi, jra, ref] = line.split("|").slice(1, 4).map(x => x.trim());
    if (!jra || fi === "Suomi" || fi === "Numero") continue;
    const key = fold(fi) + "|" + fold(jra);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ fi, jra, ref, topic, f: fold(fi), j: fold(jra) });
  }
  return out;
}

export const WORDS = parse(md);
export const TOPIC_LIST = [...new Set(WORDS.map(w => w.topic))];

// Parhaat osumat ensin: koko sana, sanan alku, mikä tahansa kohta.
export function search(query, topic) {
  const q = fold(query);
  const list = topic ? WORDS.filter(w => w.topic === topic) : WORDS;
  if (!q) return list;
  const score = t => t === q ? 0 : t.startsWith(q) ? 1 : (" " + t.replace(/[(),./]/g, " ")).includes(" " + q) ? 2 : t.includes(q) ? 3 : 9;
  return list.map(w => [Math.min(score(w.f), score(w.j)), w]).filter(([s]) => s < 9)
    .sort((a, b) => a[0] - b[0] || a[1].f.length - b[1].f.length).map(([, w]) => w);
}
