// Jarai → suomi: luonnos ymmärrettäväksi suomeksi. kâo ƀu nao ôh → minä en mene, sang phrâo → uusi talo, amăng sang → talossa.
// Jaraissa sana ei taivu, joten suomen pääte päätellään tekijästä ja etusanasta.
import { VERBS } from "./lause.js";
import { fold } from "./words.js";
import { translate } from "./translate.js";

const V = "aeiouyäö";
const nfc = s => s.toLowerCase().normalize("NFC");
const back = w => /[aou]/.test(w.replace(/^.*[ -]/, ""));
const har = (w, e) => (back(w) ? e : e.replace(/a/g, "ä").replace(/o/g, "ö").replace(/u/g, "y"));
const WEAK = [[RegExp(`kk([${V}]+)$`), "k$1"], [RegExp(`pp([${V}]+)$`), "p$1"], [RegExp(`tt([${V}]+)$`), "t$1"], [RegExp(`nk([${V}]+)$`), "ng$1"], [RegExp(`nt([${V}]+)$`), "nn$1"], [RegExp(`lt([${V}]+)$`), "ll$1"], [RegExp(`rt([${V}]+)$`), "rr$1"], [RegExp(`mp([${V}]+)$`), "mm$1"],
  [RegExp(`([${V}h])t([${V}]+)$`), "$1d$2"], [RegExp(`([${V}lr])p([${V}]+)$`), "$1v$2"], [RegExp(`([${V}lr])k([${V}]+)$`), "$1$2"]];
const weak = s => { for (const [re, to] of WEAK) if (re.test(s)) return s.replace(re, to); return s; };

// Verbit: vahva ja heikko vartalo. Epäsäännölliset erikseen.
const ODD = { leikata: ["leikkaa", "leikkaa"], hakata: ["hakkaa", "hakkaa"], pakata: ["pakkaa", "pakkaa"], pilkata: ["pilkkaa", "pilkkaa"], palkata: ["palkkaa", "palkkaa"], rynnätä: ["ryntää", "ryntää"], kaivata: ["kaipaa", "kaipaa"], haudata: ["hautaa", "hautaa"], siepata: ["sieppaa", "sieppaa"], rapata: ["rappaa", "rappaa"], kadota: ["katoaa", "katoaa"], pudota: ["putoaa", "putoaa"], koota: ["kokoaa", "kokoaa"], olla: ["ole", "ole"], tehdä: ["teke", "tee"], nähdä: ["näke", "näe"], juosta: ["juokse", "juokse"], pelätä: ["pelkää", "pelkää"], hylätä: ["hylkää", "hylkää"], levätä: ["lepää", "lepää"], luvata: ["lupaa", "lupaa"], tavata: ["tapaa", "tapaa"], hypätä: ["hyppää", "hyppää"],
  maata: ["makaa", "makaa"], kuunnella: ["kuuntele", "kuuntele"], ajatella: ["ajattele", "ajattele"], suudella: ["suutele", "suutele"], riidellä: ["riitele", "riitele"], kiistellä: ["kiistele", "kiistele"], taistella: ["taistele", "taistele"], työskennellä: ["työskentele", "työskentele"], tapella: ["tappele", "tappele"], kulkea: ["kulke", "kulje"], hakea: ["hake", "hae"], lähteä: ["lähte", "lähde"] };
function verbStem(w) {
  if (ODD[w]) return ODD[w];
  if (/[dt][aä]$/.test(w) && /(oida|öidä|uida|äydä|uoda|yödä|aada|iedä|yydä)$/.test(w)) return [w.slice(0, -2), w.slice(0, -2)];
  if (/(ll|nn|rr|st)[aä]$/.test(w)) { const s = w.slice(0, -2) + "e"; return [s, s]; }
  if (w === "hallita") return ["hallitse", "hallitse"];
  if (/it[aä]$/.test(w)) { const s = w + "x"; return [s.slice(0, -2) + "se", s.slice(0, -2) + "se"]; }
  if (/[aouyäeö]t[aä]$/.test(w)) { const s = w.slice(0, -2) + w.at(-1); return [s, s]; }
  if (RegExp(`[${V}][aä]$`).test(w)) { const s = w.slice(0, -1); return [s, weak(s)]; }
  return null;
}
const END = { 1: "n", 2: "t", 4: "mme", 5: "tte" };
// Mennyt aika: näin, tuli, antoi. Päällä vain, kun lauseessa on eilen, viime vuonna tms. (jaraissa verbi ei muutu)
let PAST = false;
const ODDPAST = { tehdä: ["teki", "tei"], nähdä: ["näki", "näi"], juosta: ["juoksi", "juoksi"], lähteä: ["lähti", "lähdi"], tietää: ["tiesi", "tiesi"], käydä: ["kävi", "kävi"], syödä: ["söi", "söi"], juoda: ["joi", "joi"], lyödä: ["löi", "löi"], luoda: ["loi", "loi"], tuoda: ["toi", "toi"], viedä: ["vei", "vei"], saada: ["sai", "sai"], jäädä: ["jäi", "jäi"], myydä: ["myi", "myi"], pyytää: ["pyysi", "pyysi"], tuntea: ["tunsi", "tunsi"], sulkea: ["sulki", "sulji"], hoitaa: ["hoiti", "hoidi"], pitää: ["piti", "pidi"], alkaa: ["alkoi", "aloi"], jakaa: ["jakoi", "jaoi"], kaataa: ["kaatoi", "kaadoi"], saattaa: ["saattoi", "saatoi"], vuotaa: ["vuoti", "vuodi"], kyntää: ["kynti", "kynni"] };
function pastStem(w) {
  if (ODDPAST[w]) return ODDPAST[w];
  const st = verbStem(w);
  if (!st) return null;
  if (/(oida|öidä|uida)$/.test(w)) return st;
  if (/(ll|nn|rr|st)[aä]$/.test(w) || /tse$/.test(st[0]) || /kse$|le$/.test(st[0])) return st.map(x => x.replace(/e$/, "i"));
  if (/[aouyäeö]t[aä]$/.test(w) && !RegExp(`[${V}][aä]$`).test(w)) return st.map(x => x.slice(0, -1) + "si"); // tapaa → tapasi
  const [s, k] = st;
  if (/^[^aeiouyäö]*a[iu]?[^aeiouyäö]+a$/.test(s)) return [s.slice(0, -1) + "oi", k.slice(0, -1) + "oi"]; // antaa → antoi
  if (/([lnr]|[aouyäöe]{2})t[aä]$/.test(s)) { const x = s.slice(0, -2) + "si"; return [x, x]; } // ymmärtää → ymmärsi
  if (/[aäe]$/.test(s)) return [s.slice(0, -1) + "i", k.slice(0, -1) + "i"];
  return /i$/.test(s) ? [s, k] : [s + "i", k + "i"];
}
export function conj(w, p) { // p: 1–6 = minä…he, 0 = kiellon ja käskyn muoto, "nut" = mennyt
  if (w === "olla") return { 0: "ole", 1: "olen", 2: "olet", 3: "on", 4: "olemme", 5: "olette", 6: "ovat", nut: "ollut" }[p];
  if (PAST && typeof p === "number") {
    if (p === 0) return conj(w, "nut");
    const q = pastStem(w);
    if (q) return p === 3 ? q[0] : p === 6 ? q[0] + har(w, "vat") : q[1] + END[p];
  }
  const st = verbStem(w);
  if (!st) return w;
  if (w === "sulkea") st[1] = "sulje";
  const [s, k] = st;
  if (p === "nut") {
    if (/(tehdä|nähdä)$/.test(w)) return w.slice(0, -2) + "nyt";
    if (w === "tietää") return "tiennyt";
    const c = w.match(/(ll|nn|rr|st)[aä]$/)?.[1];
    if (c) return w.slice(0, -2) + har(w, { ll: "lut", nn: "nut", rr: "rut", st: "sut" }[c]);
    if (/[aouyäeöi]t[aä]$/.test(w) && !RegExp(`[${V}][aä]$`).test(w)) return w.slice(0, -2) + "n" + har(w, "nut");
    return s + har(w, "nut");
  }
  if (p === "kaa") { // auttakaa, tulkaa, syökää, pelätkää
    if (/(ll|nn|rr|st)[aä]$/.test(w)) return w.slice(0, -2) + har(w, "kaa");
    if (/[aouyäeö]t[aä]$/.test(w) && !RegExp(`[${V}][aä]$`).test(w)) return w.slice(0, -1) + har(w, "kaa");
    return s + har(w, "kaa");
  }
  if (p === "maan") return s + har(w, "maan");
  if (p === 0) return k;
  if (p === 3) return RegExp(`([${V}])\\1$|(uo|yö|ie|oi|öi|ui|äy)$`).test(s) ? s : s + s.at(-1);
  if (p === 6) return s + har(w, "vat");
  return k + END[p];
}

// Nimisanat: vain varmat taivutukset, muuten null (silloin käytetään etusanaa sellaisenaan).
const NOUN = { lääke: "lääkkee", käärme: "käärmee", kirje: "kirjee", siemen: "siemene", paimen: "paimene", vaikeus: "vaikeute", jeesus: "jeesukse", "tytär": "tyttäre", vaate: "vaattee", lapsi: "lapse", käsi: "käte", vesi: "vete", kieli: "kiele", henki: "henke", joki: "joke", meri: "mere", tuli: "tule", kivi: "kive", ovi: "ove", nimi: "nime", järvi: "järve", vuori: "vuore", veri: "vere", suu: "suu", mieli: "miele", ääni: "ääne", suomi: "suome", sydän: "sydäme", mies: "miehe", aviomies: "aviomiehe", kevät: "kevää", sormi: "sorme", hiili: "hiile", lumi: "lume", tuuli: "tuule", niemi: "nieme", hirvi: "hirve", susi: "sute", vuosi: "vuote", kuusi: "kuuse", pieni: "piene", suuri: "suure", nuori: "nuore", uusi: "uute", kaupunki: "kaupunki", lammas: "lampaa", taivas: "taivaa", vieras: "vieraa", sairas: "sairaa", rikas: "rikkaa", kuningas: "kuninkaa", ruumis: "ruumii", huone: "huonee", sade: "satee", perhe: "perhee", vene: "venee", kirves: "kirvee", eläin: "eläime", avain: "avaime", rukous: "rukoukse", pelastus: "pelastukse", vastaus: "vastaukse", siunaus: "siunaukse", perustus: "perustukse", rakkaus: "rakkaute", totuus: "totuute", viisaus: "viisaute", vanhurskaus: "vanhurskaute", kunnia: "kunnia", tie: "tie", poika: "poika", aika: "aika", isoveli: "isovelje", pikkuveli: "pikkuvelje", veli: "velje", poikaset: null, Jeesus: "Jeesukse", Kristus: "Kristukse" };
const STRONGONLY = /^(lääke|käärme|kirje|sokea|kipeä|makea|vaate|tytär|lammas|taivas|vieras|sairas|rikas|kuningas|ruumis|huone|sade|perhe|vene|kirves)$/;
function nounStem(w) {
  if (NOUN[w]) return NOUN[w];
  if (/^\p{Lu}\p{Ll}*[bcdfghjklmnprst]$/u.test(w) && w !== "Jeesus") return w + "i"; // Betlehem → Betlehemissä
  if (/nen$/.test(w)) return w.slice(0, -3) + "se";
  if (/[aouyäöi]$/.test(w) && w.length > 2) return w;
  return null;
}
export function decl(w, c) { // c: ssa sta lla lle n in
  const parts = w.split(" "), last = parts.pop(), s = nounStem(last);
  if (!s || parts.length) return null;
  if (c === "in") {
    if (/^(maa|puu|työ|tie|yö|suu|pää|kuu)$/.test(last)) return last + "h" + last.at(-1) + "n";
    if (STRONGONLY.test(last)) return s + "seen";
    return RegExp(`([${V}])\\1$`).test(s) ? s + "seen" : s + s.at(-1) + "n";
  }
  const k = /^(poika|aika)$/.test(last) ? last.slice(0, -3) + "ja" : /^\p{Lu}/u.test(last) || STRONGONLY.test(last) || /^(vanhurska|sydä)/.test(last) ? s : weak(s);
  return k + har(last, c);
}

// Objekti: "syön leipää" (partitiivi), "ostan talon" (genetiivi)
export function partitive(w) {
  const odd = { vesi: "vettä", käsi: "kättä", lapsi: "lasta", kieli: "kieltä", meri: "merta", veri: "verta", ääni: "ääntä", vuosi: "vuotta", mies: "miestä", aviomies: "aviomiestä", sydän: "sydäntä", tuli: "tulta", tie: "tietä", yö: "yötä", työ: "työtä", maa: "maata", puu: "puuta", pää: "päätä", suu: "suuta", pieni: "pientä", suuri: "suurta", nuori: "nuorta", uusi: "uutta", avain: "avainta", eläin: "eläintä" }[w];
  if (odd) return odd;
  if (/nen$/.test(w)) return w.slice(0, -3) + har(w, "sta");
  if (/(us|ys)$/.test(w) && /ute$/.test(NOUN[w] || "")) return w.slice(0, -1) + har(w, "tta");
  if (/s$/.test(w)) return w + har(w, "ta");
  if (/e$/.test(w)) return w + har(w, "tta");
  if (NOUN[w] && /e$/.test(NOUN[w])) return NOUN[w] + har(w, "a");
  return /[aouyäöi]$/.test(w) ? w + har(w, "a") : null;
}
const OWN = [, "ni", "si", "nsa", "mme", "nne", "nsa"];
// minun talo → taloni, talossa → talossani
const owned = (form, base, p) => (form === base || form === decl(base, "n") ? (nounStem(base) || base) : form.replace(/n$/, "")) + har(base.replace(/^(iso|pikku|avio)/, ""), OWN[p]);
const MASS = new Set("lääke vesi ruoka leipä raha maito riisi liha öljy viini suola hunaja apu".split(" "));
const PARTV = new Set("imettää halata suudella hallita varoa noudattaa lukea leipoa syödä juoda rakastaa auttaa odottaa etsiä kuunnella pelätä katsoa laulaa palvella kiittää ylistää haluta pyytää opettaa hoitaa tarvita puhua rukoilla siunata vihata seurata kysyä koskea totella keittää odotella lohduttaa".split(" "));
const ACC = { 1: "minut", 2: "sinut", 3: "hänet", 4: "meidät", 5: "teidät", 6: "heidät" };

const P = { "kâo": [1, "minä", "minun", "minua"], "ih": [2, "sinä", "sinun", "sinua"], "ñu": [3, "hän", "hänen", "häntä"], "gơ̆": [3, "hän", "hänen", "häntä"],
  "ƀing gơmơi": [4, "me", "meidän", "meitä"], "ƀing ta": [4, "me", "meidän", "meitä"], "ta": [4, "me", "meidän", "meitä"], "gơmơi": [4, "me", "meidän", "meitä"], "ƀing gih": [5, "te", "teidän", "teitä"], "gih": [5, "te", "teidän", "teitä"], "ƀing gơñu": [6, "he", "heidän", "heitä"], "gơñu": [6, "he", "heidän", "heitä"] };
const NUM = { 1: "yksi", 2: "kaksi", 3: "kolme", 4: "neljä", 5: "viisi", 6: "kuusi", 7: "seitsemän", 8: "kahdeksan", 9: "yhdeksän", 10: "kymmenen", 11: "yksitoista", 12: "kaksitoista", 20: "kaksikymmentä", 40: "neljäkymmentä", 70: "seitsemänkymmentä", 100: "sata", 1000: "tuhat" };
const MODAL = /^(haluta|voida|täytyä|saada|osata|mennä|tulla|yrittää|tietää|olla)$/, WAY = new Set(["rai", "nao", "đĭ", "trŭn", "glaĭ"]);
const NO = [, "en", "et", "ei", "emme", "ette", "eivät"];
const ADJ = new Set("oikea vasen voimakas tyyni nuori heikko nälkäinen janoinen kateellinen kiireinen vaikea korkea lämmin ahkera laiska iso suuri pieni uusi vanha hyvä huono paha kaunis kylmä kuuma lämmin raskas pitkä lyhyt köyhä rikas pyhä musta valkoinen punainen vahva heikko kuiva märkä puhdas likainen iloinen vihainen surullinen makea tyhjä sairas kipeä sokea kuuro vihreä kallis herkullinen helppo vaikea väsynyt nälkäinen rohkea kypsä laiska viisas matala syvä sileä liukas lihava laiha kova kylläinen janoinen märkä ahkera vapaa rikki valmis".split(" "));
const PREP = { "amăng": "ssa", "ƀơi": "lla", "mơ̆ng": "sta", "pơ": "in", "kơ": "lle", "nao pơ": "in", "glaĭ pơ": "in", "truh kơ": "in" };
const DROP = new Set(["ôh", "yơh", "laih", "đa", "ăh", "hơi", "či", "hĭ", "kơ", "sĭt yơh"]), QUEST = new Set(["lĕ", "hă", "mơ̆", "mơ̆n"]);
const VERB = /(taa|tää|kaa|kää|paa|pää|vaa|vää|naa|nää|laa|lää|ella|ellä|illa|illä|oida|öidä|iedä|uoda|yödä|yydä|aada|hdä|nua|hua|sua|skea|lkea|tkeä|skeä|ksyä|syä|sty[aä]|ntua|ntyä|oa|stua|stuä|ata|ätä|ota|uta|ytä|usta|estä|uosta|ulla|uolla|uida|hakea|äydä|aista|llita|valita|palkita|tuomita|urra|ennä|ia|iä|lvää|ymmärtää)$/;
const NOTVERB = new Set("kotoa kaukaa hauta pöytä rauta enää itse todella lähellä kaukana siellä täällä tuolla sinne maa pää vapaa kunnia asia leipä".split(" "));
const headVerb = t => { const w = t.split(" ")[0]; return isVerb(w) && (t === w || !/^(ja|tai)$/.test(t.split(" ")[1])); };
const conjAll = (t, p) => { const [w, ...rest] = t.split(" "); return [conj(w, p), ...rest].join(" "); };
export const isVerb = w => w === "olla" || (VERBS.has(fold(w)) && !!verbStem(w)) || w === "lähteä" || w === "nähdä" || (VERB.test(w) && !NOTVERB.has(w) && !ADJ.has(w) && !!verbStem(w));

// parts = translate()-palat, short = sanaston rivi → lyhyt suomennos. Palauttaa [{ t, miss }].
export function finnish(parts, short, question) {
  // Kiinteät ilmaukset auki, kun lauseessa on muutakin: ƀu hơmâo = ei ole, hơmâo hơmư̆ = on kuullut, brơi kơ kâo = anna minulle
  const open = [];
  parts.forEach((p, i) => {
    const j = nfc(p.src), next = parts[i + 1], m = j.match(/^hơmâo (.+)$/);
    if (j === "kâo ruă" && next) { open.push({ src: "kâo", words: [{ fi: "minä", jra: "kâo" }] }, { src: "ruă", words: [{ fi: "kipeä", jra: "ruă" }] }); return; }
    const one = (src, fi) => ({ src, words: [{ fi, jra: src }] }), nx = next ? nfc(next.src) : "", pv = i ? nfc(parts[i - 1].src) : "";
    if (/^(huă ƀơ̆ng|ƀơ̆ng huă)$/.test(j)) { open.push(one(j, "syödä")); return; }
    if (j === "huă" && nx === "ƀơ̆ng") { open.push(one("huă ƀơ̆ng", "syödä")); return; }
    if (j === "ƀơ̆ng" && pv === "huă") return;
    if (j === "hiam" && nx === "rô̆") { open.push(one("hiam rô̆", "kaunis")); return; }
    if (j === "rô̆" && pv === "hiam") return;
    if (j === "triăng" && nx === "mă bruă") { open.push(one("triăng", "ahkera")); return; }
    if (j === "mă bruă" && pv === "triăng") { open.push(one("mă bruă", "työssä")); return; }
    const school = nx === "hră" && j.match(/^(hơmâo|mơ̆ng|amăng|rai mơ̆ng|glaĭ mơ̆ng) sang$/); if (school) { open.push(...(school[1] === "glaĭ mơ̆ng" ? [one("glaĭ", "palata"), one("mơ̆ng", "jostakin")] : school[1] === "rai mơ̆ng" ? [one("rai", "tulla"), one("mơ̆ng", "jostakin")] : school[1] === "hơmâo" ? [{ src: "hơmâo", words: p.words }] : [one(school[1], "jostakin")]), one("sang hră", "koulu")); return; }
    if (j === "sang" && nx === "hră") { open.push(one("sang hră", "koulu")); return; }
    if (/(^| )pơ sang$/.test(j) && nx === "hră") { if (j !== "pơ sang") open.push(one("nao", "mennä")); open.push(one("pơ", "johonkin"), one("sang hră", "koulu")); return; }
    if (j === "hră" && /(^| )sang$/.test(pv)) return;
    if (j === "mlam" && nx === "anai") { open.push(one("mlam anai", "tänä yönä")); return; }
    if (j === "anai" && pv === "mlam") return;
    if (j === "rơngiă" && next && P[pv]) { open.push(one(j, "kadottaa")); return; }
    if (j === "buh ao" && next && nx !== "bĕ") { open.push(one("buh", "pukea"), one("ao", "vaate")); return; }
    if (/^ƀu dưi nao$/.test(j)) { open.push(one("ƀu", "ei"), one("dưi", "voida"), one("nao", "mennä")); return; }
    if (j === "ƀu dưi" && next) { open.push(one("ƀu", "ei"), one("dưi", "voida")); return; }
    if (j === "hơmư̆ bĕ" && next) { open.push(one("hơmư̆", "kuulla"), one("bĕ", "bĕ")); return; }
    if (j === "ƀu hơmâo hlơi pô" && next) { open.push(one("hlơi pô_", "kukaan"), one("ƀu", "ei")); return; }
    if (j === "hiam hloh" && parts.length > 1) { open.push(one("hiam", "hyvä"), one("hloh", "enemmän")); return; }
    const very = i && j.match(/^(\S+) biă mă$/), adj = very && translate(very[1], "j")?.whole?.find(w => ADJ.has(short(w)));
    if (adj) { open.push({ src: very[1], words: [adj] }, one("biă mă", "hyvin")); return; }
    if (j === "plei" && nx === "prŏng") { open.push(one("plei prŏng", "kaupunki")); return; }
    if (j === "prŏng" && pv === "plei") return;
    const on = next && j.match(/^(\S+) ƀơi$/), onV = on && translate(on[1], "j")?.whole?.find(w => headVerb(short(w)));
    if (onV && !P[nx]) { open.push({ src: on[1], words: [onV] }, one("ƀơi", "jonkin päällä")); return; }
    if (j === "ƀu thâo" && next?.words[0] && isVerb(short(next.words[0]))) { open.push(one("ƀu", "ei"), one("thâo", "osata")); return; }
    if (j === "hrŏm hơbĭt" || (j === "hrŏm" && nx === "hơbĭt")) { open.push(one("hrŏm hơbĭt", "yhdessä")); return; }
    if (j === "hơbĭt" && pv === "hrŏm") return;
    if (j === "pơhaih" && /^tơlơi/.test(nx)) { open.push(one(j, "tunnustaa")); return; }
    if (j === "pap brơi" && i) { open.push(one(j, "antaa anteeksi")); return; }
    if (j === "čuă hrăm hră" || (j === "čuă" && nx === "hrăm hră")) { open.push(one("čuă hrăm hră", "käydä koulua")); return; }
    if (j === "hrăm hră" && pv === "čuă") return;
    if (j === "tơlơi" && nx === "jarai") { open.push(one("tơlơi jarai", "jarain kieltä")); return; }
    if (j === "jarai" && pv === "tơlơi") return;
    if (j === "tañ" && /(^| )(rai|glaĭ)$/.test(pv)) { open.push(one(j, "pian")); return; }
    if (j === "tañ" && i && !/(rai|nao|glaĭ|truh|đuaĭ)$/.test(pv)) { open.push(one(j, "nopeasti")); return; }
    if (j === "kơtang" && i && parts[i - 1].words[0] && headVerb(short(parts[i - 1].words[0])) && !/^(jing|dŏ)$/.test(pv)) { open.push(one(j, "kovasti")); return; }
    if (j === "djŏp" && nx === "mơnuih") { open.push(one("djŏp", "jokainen")); return; }
    if (j === "glông" && /^(čư̆|kơyâo|phŭn kơyâo|sang)$/.test(pv)) { open.push(one(j, "korkea")); return; }
    if (i && (j === "hĭ laih" || (j === "hĭ" && nx === "laih"))) { if (j === "hĭ laih") open.push(one("laih", "jo")); return; }
    if (j === "glaĭ bĕ" || (j === "glaĭ" && !i && nx === "bĕ")) { open.push(one("glaĭ", "palata")); if (j === "glaĭ bĕ") open.push(one("bĕ", "bĕ")); return; }
    if (j === "čang rơmang" && P[pv]) { open.push(one(j, "toivoa")); return; }
    if (j === "gah" && nx === "anăp") { open.push(one("gah anăp", "jonkun edessä")); return; }
    if (j === "anăp" && pv === "gah") return;
    if (j === "sĭt" && pv === "jing") { open.push(one(j, "totta")); return; }
    if (j === "hiam" && !next && i && parts[i - 1].words[0] && headVerb(short(parts[i - 1].words[0])) && !/^(jing|dŏ)$/.test(pv)) { open.push(one(j, "hyvin")); return; }
    if (j === "adoh bơni" && next) { open.push(one(j, "ylistää")); return; }
    if (j === "ơ" && next) { open.push(one(j, "oi")); return; }
    if (j === "pơ anŭn" && i) { open.push(one(j, /(^| )(nao|đuaĭ)$/.test(pv) ? "sinne" : "siellä")); return; }
    if (j === "mă ƀañ tơpŭng") { open.push(one("mă", "ottaa"), one("ƀañ tơpŭng", "leipä")); return; }
    if (j === "či" && i && next) return;
    if (j === "mơhao" && nx === "ia") { open.push(one("mơhao ia", "janoinen")); return; }
    if (j === "mơhao ia" && i) { open.push(one(j, "janoinen")); return; }
    if (j === "ia" && pv === "mơhao") return;
    if (j === "glaĭ" && i && /^(mơ̆ng|pơ)( |$)/.test(nx) && !headVerb(short(parts[i - 1].words[0] || { fi: "" }))) { open.push(one(j, "palata")); return; }
    if (j === "prŏng" && /^đĭ( |$)/.test(nx)) { open.push(one("prŏng đĭ", "kasvaa")); return; }
    if (j === "đĭ" && pv === "prŏng") return;
    if (j === "hlak" && next?.words[0] && headVerb(short(next.words[0]))) return;
    if (j === "hơdip hlŏng lar" && P[pv]) { open.push(one("hơdip", "elää"), one("hlŏng lar", "ikuisesti")); return; }
    if (j === "hiam klă" && i) { open.push(one(j, "hyvä")); return; }
    if (j === "tơlơi kơtang") { open.push(one(j, "voima")); return; }
    if (j === "tơlơi" && nx === "kơtang") { open.push(one("tơlơi kơtang", "voima")); return; }
    if (j === "kơtang" && pv === "tơlơi") return;
    if (j === "ƀing" && nx === "wai triu") { open.push(one("ƀing wai triu", "paimenet")); return; }
    if (j === "wai triu" && pv === "ƀing") return;
    if (j === "ƀing" && nx === "ding kơna") { open.push(one("ƀing ding kơna", "opetuslapset")); return; }
    if (j === "ding kơna" && pv === "ƀing") return;
    if (j === "ană" && i && /^A/.test(p.src)) { open.push(one(j, "poika")); return; }
    if (/^huă bĕ$/.test(j) && pv === "ƀơ̆ng") { open.push(one("bĕ", "bĕ")); return; }
    if (j === "huă" && pv === "ƀơ̆ng") return;
    if (j === "tơlơi" && nx === "rơnŭk rơnua") { open.push(one("tơlơi rơnŭk rơnua", "rauha")); return; }
    if (j === "rơnŭk rơnua" && pv === "tơlơi") return;
    if (j === "ơi" && nx === "yă") { open.push(one("ơi yă", "isovanhemmat")); return; }
    if (j === "yă" && pv === "ơi") return;
    if (j === "hơmâo ană" && i) { open.push({ src: "hơmâo", words: p.words }, one("ană", "lapsi")); return; }
    if (j === "djŏp" && i && /^prăk|^gơnam/.test(pv)) { open.push(one(j, "tarpeeksi")); return; }
    // sokea ihminen = mơnuih bum mơta: taivutetaan osat erikseen
    if (i && p.words[0]) { const w2 = short(p.words[0]).split(" "); if (w2.length === 2 && ADJ.has(w2[0]) && decl(w2[1], "n") && !isVerb(w2[1])) { open.push(one(j, w2[1]), one("·", w2[0])); return; } }
    if (j === "djai ƀơi" && next) { open.push(one("djai", "kuolla"), one("ƀơi", "jonkin päällä")); return; }
    if (j === "apui ƀơ̆ng" && next) { open.push(one("apui", "tuli"), one("ƀơ̆ng", "polttaa")); return; }
    if (j === "asăp" && nx === "apui") { open.push(one("asăp apui", "savu")); return; }
    if (j === "apui" && pv === "asăp") return;
    if (j === "răng" && !i && nx === "kơ") { open.push(one(j, "varoa")); return; }
    if (j === "sĭt" && pv === "pơhiăp") { open.push(one(j, "totta")); return; }
    if (j === "tơpă" && /(^| )nao$/.test(pv)) { open.push(one(j, "suoraan")); return; }
    if (j === "tơpă bĕ" && /(^| )nao$/.test(pv)) { open.push(one(j, "suoraan"), one("bĕ", "bĕ")); return; }
    if (j === "sĭt" && !next && i && /^tơlơi (anai|anŭn)$/.test(pv)) { open.push(one(j, "totta")); return; }
    if (/^sĭt( yơh)?$/.test(j) && !/^(ao|sum|abăn|khăn|jă̱)/.test(nx) && parts.length > 1) { open.push(one(j, "todella")); return; }
    if (j === "huă" && /(^| )ƀơ̆ng$/.test(pv)) return;
    if (j === "tơlơi iâu laĭ" || (j === "tơlơi" && nx === "iâu laĭ")) { open.push(one("tơlơi iâu laĭ", "rukous")); return; }
    if (j === "iâu laĭ" && pv === "tơlơi") return;
    if (j === "hăng" && nx === "tơdruă") { open.push(one("hăng tơdruă", "keskenään")); return; }
    if (j === "hăng tơdruă") { open.push(one(j, "keskenään")); return; }
    if (j === "tơdruă" && pv === "hăng") return;
    if (j === "ƀu či" && next) { open.push(one("ƀu", "ei")); return; }
    // ayŏng amai adơi → veljet ja sisaret, ayŏng adơi → veljet
    if (j === "ayŏng" && (nx === "amai" || (nx === "adơi" && parts[i + 2] && nfc(parts[i + 2].src) === "amai"))) { open.push(one("ayŏng amai adơi", "veljet ja sisaret")); return; }
    if (j === "ayŏng" && nx === "adơi") { open.push(one("ayŏng adơi", "veljet")); return; }
    if (/^(amai|adơi|amai adơi)$/.test(j) && /^(ayŏng|amai|adơi)$/.test(pv) && parts.slice(0, i).some(x => nfc(x.src) === "ayŏng")) return;
    // gih pô → te itse, kơnơ̆ng … đôč → vain, ƀu … dơ̆ng tah → ei enää
    if (j === "pô" && P[pv]) { open.push(one(j, "itse")); return; }
    if (j === "đôč" && parts.slice(0, i).some(x => /^kơnơ̆ng/.test(nfc(x.src)))) return;
    if (j === "dơ̆ng tah" && parts.slice(0, i).some(x => /(^| )(ƀu|anăm)( |$)/.test(nfc(x.src)))) { open.push(one(j, "enää")); return; }
    if (j === "dơ̆ng" && nx === "tah" && parts.slice(0, i).some(x => /(^| )(ƀu|anăm)( |$)/.test(nfc(x.src)))) { open.push(one("dơ̆ng tah", "enää")); return; }
    if (j === "tah" && pv === "dơ̆ng") return;
    if (j === "pô wai" && i) { open.push(one(j, "paimen")); return; }
    if (/ hăng$/.test(j) && nx === "tơdruă" && p.words[0]) { open.push(one(j.replace(/ hăng$/, ""), short(p.words[0]).replace(/ jonkun kanssa$/, "")), one("hăng tơdruă", "keskenään")); return; }
    if (j === "tơdruă" && / hăng$/.test(pv)) return;
    if (j === "ană" && nx === "bă") { open.push(one("ană bă", "lapset")); return; }
    if (j === "bă" && pv === "ană") return;
    if (j === "anih" && nx === "kơđap") { open.push(one("anih kơđap", "turvapaikka")); return; }
    if (j === "kơđap" && pv === "anih") return;
    if (j === "tơlơi dưi") { open.push(one(j, "voima")); return; }
    if (j === "tơlơi" && nx === "dưi") { open.push(one("tơlơi dưi", "voima")); return; }
    if (j === "dưi" && pv === "tơlơi") return;
    if (j === "hiam" && !next && P[pv] && i > 1 && parts[i - 2].words[0] && headVerb(short(parts[i - 2].words[0])) && !/^(jing|dŏ)$/.test(nfc(parts[i - 2].src))) { open.push(one(j, "hyvin")); return; }
    if (j === "grĭ") { open.push(one(j, "likainen")); return; }
    if (j === "tơbiă nao") { open.push(one(j, "lähteä")); return; }
    if (j === "tơbiă" && nx === "nao") { open.push(one("tơbiă nao", "lähteä")); return; }
    if (j === "nao" && pv === "tơbiă") return;
    if (j === "thŭn pơanăp" && !i && next) { open.push(one(j, "ensi vuonna")); return; }
    if (j === "thŭn" && nx === "pơanăp" && !i) { open.push(one("thŭn pơanăp", "ensi vuonna")); return; }
    if (j === "pơanăp" && pv === "thŭn") return;
    if (j === "mơguah" && nx === "anai") { open.push(one("mơguah anai", "tänä aamuna")); return; }
    if (j === "anai" && pv === "mơguah") return;
    if (j === "glaĭ" && !next && i && (P[pv] || pv === "či")) { open.push(one(j, "palata")); return; }
    if (j === "boh hiăp" && !/^B/.test(p.src)) { open.push(one(j, "sana")); return; }
    if (j === "git" && nx === "gai") { open.push(one("git gai", "hallita")); return; }
    if (j === "git gai") { open.push(one(j, "hallita")); return; }
    if (j === "gai" && pv === "git") return;
    if (j === "lŏn čar") { open.push(one(j, "maa")); return; }
    if (j === "pơplih" && /^tơlơi/.test(nx)) { open.push(one(j, "muuttaa")); return; }
    if (j === "hlâo adih" && !i && next) { open.push(one(j, "aiemmin")); return; }
    if (j === "abih" && i === 1 && (!next || (nx === "laih" && parts.length === 3))) { open.push(one("jing_", "olla"), one(j, "loppu")); return; }
    if (/(^| )pơ sang$/.test(j) && nx === "ơi adai") { if (j !== "pơ sang") open.push(one("nao", "mennä")); open.push(one("pơ", "johonkin"), one("sang ơi adai", "kirkko")); return; }
    if (j === "ơi adai" && /(^| )pơ sang$/.test(pv)) return;
    if (j === "anŏ" && P[nx]) { open.push({ src: "anŏ_", words: [{ fi: P[nx][2], jra: "anŏ" }] }); return; }
    if (P[j] && pv === "anŏ") return;
    const own2 = j.match(/^anŏ (.+)$/); if (own2 && P[own2[1]] && i) { open.push({ src: "anŏ_", words: [{ fi: P[own2[1]][2], jra: "anŏ" }] }); return; }
    if (j === "ƀu djơ̆" && next && (P[nx] || /^anŏ/.test(nx) || (next.words[0] && nounStem(short(next.words[0])) && !headVerb(short(next.words[0]))))) { open.push(one("ƀu", "ei"), one("jing", "olla")); return; }
    if (j === "tŭ baptem") { open.push(one(j, "ottaa kaste")); return; }
    if (j === "rĭm hrơi" && nx === "tơjuh") { open.push(one(j, "joka sunnuntai")); return; }
    if (j === "tơjuh" && pv === "rĭm hrơi") return;
    if (j === "rĭm" && nx === "hrơi tơjuh") { open.push(one(j, "joka sunnuntai")); return; }
    if (j === "hrơi tơjuh" && pv === "rĭm") return;
    if (j === "tơlơi adoh") { open.push(one(j, "laulu")); return; }
    if (j === "tơlơi" && nx === "adoh" && /(^| )(lu|sa|khul)$/.test(pv)) { open.push(one("tơlơi adoh", "laulu")); return; }
    if (j === "adoh" && pv === "tơlơi") return;
    if (/^tơlơi mơsêh mơyang$/.test(j)) { open.push(one(j, "ihme")); return; }
    if (j === "tơlơi ruă" && !P[nx]) { open.push(one(j, "kipu")); return; }
    if (j === "tơlơi" && nx === "ruă") { open.push(one("tơlơi ruă", "kipu")); return; }
    if (j === "ruă" && pv === "tơlơi") return;
    if (j === "phat kơđi") { open.push(one(j, "tuomita")); return; }
    if (j === "phat" && nx === "kơđi") { open.push(one("phat kơđi", "tuomita")); return; }
    if (j === "kơđi" && pv === "phat") return;
    if (j === "kơ abih bang" && i) { open.push(one(j, "kaikesta")); return; }
    if (j === "djơ̆" && pv === "ƀu" && next && nx !== "ôh") { open.push(one("jing", "olla")); return; }
    if (j === "kơ" && nx === "abih bang" && i > 1 && !parts[i + 2]) { open.push(one("kơ abih bang", "kaikesta")); return; }
    if (j === "abih bang" && pv === "kơ" && !next && i > 2) return;
    if (j === "sa čô" && next && (next.words[0] && nounStem(short(next.words[0])) || /^(mơnuih|đah)/.test(nx))) { open.push(one("sa", "yksi")); return; }
    if (j === "jing hĭ" && next && !/^(laih|ôh)$/.test(nx)) { open.push(one("jing hĭ", "tulla joksikin")); return; }
    if (j === "wơ̆t glaĭ pơ") { open.push(one("wơ̆t glaĭ", "palata"), one("pơ", "johonkin")); return; }
    if (j === "abih hrơi") { open.push(one(j, "koko päivän")); return; }
    if (j === "abih" && nx === "hrơi") { open.push(one("abih hrơi", "koko päivän")); return; }
    if (j === "hrơi" && pv === "abih") return;
    if (j === "yôhan" || j === "maria") { open.push(one(j, j === "maria" ? "Maria" : "Johannes")); return; }
    if (j === "mơdưh" && P[pv] && !/^laih/.test(nx)) { open.push(one(j, "herätä")); return; }
    if (j === "khăt kơyâo") { open.push(one("khăt", "leikata"), one("kơyâo", "puu")); return; }
    if (j === "čơđai" && /^(kơmơi|rơkơi|đah kơmơi|đah rơkơi)$/.test(nx)) { open.push(one("čơđai " + nx, /kơmơi/.test(nx) ? "tyttö" : "poika")); return; }
    if (/^(kơmơi|rơkơi|đah kơmơi|đah rơkơi)$/.test(j) && pv === "čơđai") return;
    if (!i && P[nx] && /^(klăm|mlam|mơguah)$/.test(j)) { open.push(one(j, { "klăm": "illalla", "mlam": "yöllä", "mơguah": "aamulla" }[j])); return; }
    if (j === "djŏp anih" || (j === "djŏp" && nx === "anih")) { open.push(one("djŏp anih", "joka paikasta")); return; }
    if (j === "anih" && pv === "djŏp") return;
    if (j === "čuă" && P[nx] && /(^| )(rai|nao)$/.test(pv)) { open.push(one(j, "tavata")); return; }
    if (j === "sa drơi" && next) { open.push(one("sa", "yksi")); return; }
    if (j === "drơi" && pv === "sa" && next) return;
    if (j === "ƀu kơƀah" && nx === "kiăng") { open.push(one("ƀu", "ei"), one("kơƀah kiăng", "tarvita")); return; }
    if (j === "kiăng" && /(^| )kơƀah$/.test(pv)) return;
    if (j === "kơƀah kiăng" || (j === "kơƀah" && (nx === "kiăng" || (i && next && (P[pv] || pv === "laih anŭn"))))) { open.push(one(j, "tarvita")); return; }
    if (j === "pơđuaĭ" && pv === "mă") { open.push(one(j, "pois")); return; }
    if (/^hĭ( bĕ)?$/.test(j) && pv === "pơđuaĭ") { if (j !== "hĭ") open.push(one("bĕ", "bĕ")); return; }
    if (j === "brơi mĕm" || (j === "brơi" && nx === "mĕm")) { open.push(one("brơi mĕm", "imettää")); return; }
    if (j === "mĕm" && pv === "brơi") return;
    if (j === "dŏ bơnai" && i) { open.push(one(j, "mennä naimisiin")); return; }
    if (j === "dŏ" && nx === "bơnai" && !parts[i + 2]) { open.push(one("dŏ bơnai", "mennä naimisiin")); return; }
    if (j === "bơnai" && pv === "dŏ" && !next) return;
    if (!i && j === "blan pơanăp" && next) { open.push(one(j, "ensi kuussa")); return; }
    if (!i && j === "blan" && nx === "pơanăp") { open.push(one("blan pơanăp", "ensi kuussa")); return; }
    if (j === "pơanăp" && pv === "blan") return;
    if (j === "gơnam brơi" || (j === "gơnam" && nx === "brơi" && !parts[i + 2])) { open.push(one("gơnam brơi", "lahja")); return; }
    if (j === "brơi" && pv === "gơnam" && !next) return;
    if (/^sĭt$/.test(j) && !next && i && /(anai|anŭn)$/.test(pv)) { open.push(one(j, "totta")); return; }
    if (j === "pioh" && parts.some(x => nfc(x.src) === "pơ anai")) { open.push(one(j, "laittaa")); return; }
    if (j === "pơ anai" && parts.some(x => nfc(x.src) === "pioh")) { open.push(one(j, "tähän")); return; }
    if (/^đĭ( bĕ)?$/.test(j) && pv === "lăng") { open.push(one("đĭ_", "ylös")); if (/bĕ/.test(j)) open.push(one("bĕ", "bĕ")); return; }
    if (j === "mơ̆ng anai" || (j === "mơ̆ng" && nx === "anai" && !parts[i + 2])) { open.push(one("mơ̆ng anai", "täältä")); return; }
    if (j === "anai" && pv === "mơ̆ng" && !next) return;
    if (j === "thâo hluh") { open.push({ src: j, words: [{ fi: "ymmärtää", jra: j }] }); return; }
    if (j === "phŭn" && next && nfc(next.src) === "kơyâo") { open.push({ src: "phŭn kơyâo", words: [{ fi: "puu", jra: "phŭn kơyâo" }] }); return; }
    if (j === "kơyâo" && i && nfc(parts[i - 1].src) === "phŭn") return;
    if (j === "tơkeng" && i && (!next || /^(tơ̆m|hrơi|amăng|ƀơi|pơ|laih)/.test(nfc(next.src))) && parts.slice(0, i).some(x => /^(ană|čơđai)/.test(nfc(x.src)))) { open.push({ src: j, words: [{ fi: "syntyä", jra: j }] }); return; }
    if (j === "hơmâo wăn" && i) { open.push({ src: "hơmâo", words: p.words }, { src: "wăn", words: [{ fi: "aika", jra: "wăn" }] }); return; }
    if (j === "yang" && /^yêsu/.test(nfc(next?.src || ""))) return;
    const own = j.match(/^(.+) yơh$/), no = j.match(/^ƀu (.+)$/), rest = no && no[1] !== "hơmâo" && parts.length > 1 && translate(no[1], "j")?.whole;
    if (own && P[own[1]]) { open.push({ src: own[1], words: [{ fi: P[own[1]][1], jra: own[1] }] }); return; }
    const act = rest && rest.find(w => headVerb(short(w)));
    if (act) { open.push({ src: "ƀu", words: p.words }, { src: no[1], words: [act] }); return; }
    const sub = j.match(/^(.+) hơmâo$/);
    if (sub && P[sub[1]] && next) open.push({ src: sub[1], words: [{ fi: P[sub[1]][1], jra: sub[1] }] }, { src: "hơmâo", words: p.words });
    else if (j === "kiăng kơ" && i && (P[nfc(parts[i - 1].src)] || /(^| )ƀu$/.test(nfc(parts[i - 1].src)))) open.push({ src: "kiăng", words: [{ fi: "haluta", jra: "kiăng" }] });
    else if (parts.length > 1 && j === "ƀu hơmâo") open.push({ src: "ƀu", words: p.words }, { src: "hơmâo", words: p.words });
    else if (parts.length > 1 && m && p.words[0] && headVerb(short(p.words[0]))) open.push({ src: "hơmâo", words: p.words }, { src: m[1], words: p.words });
    else if (j === "brơi kơ" && next && !parts.slice(parts.slice(0, i).map(x => nfc(x.src)).lastIndexOf("laih anŭn") + 1, i).some(x => x.words[0] && headVerb(short(x.words[0])))) open.push({ src: "brơi", words: [{ fi: "antaa", jra: "brơi" }] }, { src: "kơ", words: [{ fi: "jollekin", jra: "kơ" }] });
    else open.push(p);
  });
  for (let i = 0; i < open.length - 1; i++) if (nfc(open[i].src) === "gơnam" && nfc(open[i + 1].src) === "ƀơ̆ng") open.splice(i, 2, { src: "gơnam ƀơ̆ng", words: [{ fi: "ruoka", jra: "gơnam ƀơ̆ng" }] });
  // kâo ƀu thâo ñu dŏ pơpă → en tiedä missä hän on
  const kn = open.findIndex(p => /thâo$/.test(nfc(p.src))), pa = open.findIndex((p, i) => i > kn + 1 && /^(pơpă|pă)$/.test(nfc(p.src)));
  if (kn >= 0 && pa > 0 && P[nfc(open[kn + 1].src)]) open.splice(kn + 1, 0, { src: "samơ̆", words: [{ fi: "missä", jra: "pơpă" }] }, ...[]), open.splice(pa + 1, 1);
  const it = open.map(p => {
    const j = nfc(p.src), w = p.words[0];
    let t = w ? short(w) : p.src, kind = "x";
    if (!w) return { j, t, miss: true, kind: "?" };
    if (NUM[t]) return { j, t: NUM[t], kind: "num" };
    if (/^\d+$/.test(t)) return { j, t, kind: "num" };
    if (P[j]) kind = "p";
    else if (j === "sang") { t = "talo"; kind = "n"; }
    else if (headVerb(t)) { kind = "v"; t = t.replace(/ (jollekulle|jollekin)$/, ""); }
    else if (ADJ.has(t)) kind = "a";
    else if (!t.includes(" ") && nounStem(t) && !/^(ja|tai|eikä|ei|nyt|mitä|mikä|kuka|missä|minne|milloin|miksi|kun|jos|että|mutta|tämä|tuo|se|täällä|siellä|tänään|huomenna|eilen|vain|myös|sitten|kaikki|hyvin|paljon|joka|koska|jotta|sekä|mistä|aina|vielä|jo|kanssa|ennen|lopuksi|takaisin|ylös|alas|pois|heti|pian|ehkä|todellakin|kaukana|yhdessä|runsaasti|aikaisin|vähän|enemmän|liian|kuin|niin|kohta|lähes|melkein|hiljaa|yksin|tunti)$|.(lla|llä|ssa|ssä|sti|ksi)$/.test(t)) kind = "n";
    return { j, t, kind };
  });
  // Mukana olevat ilmaukset, joiden merkitys tulee säännöstä
  for (const x of it) { if (x.j === "dŏ") { x.t = "olla"; x.kind = "v"; } if (x.j === "huĭ") { x.t = "pelätä"; x.kind = "v"; } if (x.j === "hră") { x.t = "kirja"; x.kind = "n"; } if (x.j === "jing") { x.t = "olla"; x.kind = "v"; } if (x.j === "hơmâo") { x.t = "olla"; x.kind = "have"; } if (x.j === "nao pơ") { x.t = "mennä"; x.kind = "v"; } if (x.j === "glaĭ pơ") { x.t = "palata"; x.kind = "v"; } }
  // dua čô ană → kaksi lasta (čô, drơi, boh … ovat laskusanoja)
  // tơlơi kâo iâu laĭ → rukoukseni
  for (let i = 0; i + 2 < it.length; i++) if (it[i].j === "tơlơi" && P[it[i + 1].j] && it[i + 2].j === "iâu laĭ") { const q = P[it[i + 1].j][0]; it.splice(i, 3, { j: "", t: owned("rukouksen", "rukouksen", q).replace("rukouksen" + OWN[q], "rukoukse" + OWN[q]), kind: "x" }); }
  // klâo hrơi hlâo → kolme päivää sitten
  if (it[0]?.kind === "num" && it[2]?.j === "hlâo" && (it.length === 3 || (it[3]?.kind === "p" && it[4]?.kind === "v"))) it[2].t = "sitten";
  // Omistaja on jaraissa sanan jälkeen: hiăp Ơi Adai → Jumalan sana, ană pơtao → kuninkaan lapsi
  for (let i = it.length - 2; i >= 0; i--) {
    const own = /^(tơlơi dưi|ƀañ tơpŭng|tơlơi bơngač|hiăp|boh hiăp|sang|hră|ană|anăn|tơngan|pran jua|bruă|ding kơna)$/.test(it[i].j) && /^(tơlơi hơdip|lŏn tơnah|čơđai|nai|nai pơtô|pô pơtô|ayŏng|adơi|bơnai|rơkơi|gơyut|mơnuih|ơi adai|yahweh|khua yang|ama|amĭ|pơtao|krist)$/.test(it[i + 1].j) && decl(it[i + 1].t, "n");
    if (own && it[i].j === "tơlơi bơngač" && it[i + 1].j === "lŏn tơnah") { it.splice(i, 2, { j: "", t: "maailman", kind: "x" }, { ...it[i], kind: "n" }); continue; }
    if (own && !(/^tơlơi hơdip$/.test(it[i + 1].j) && !/^(ƀañ|hiăp|boh)/.test(it[i].j))) it.splice(i, 2, { j: "", t: own, kind: "x" }, { ...it[i], kind: "n" });
  }
  for (let i = it.length - 2; i > 0; i--) if ((it[i - 1].kind === "num" || it[i - 1].j === "hơdôm") && /^(čô|drơi|boh|ƀĕ|blah|pŏk|ară|ƀe̱|klŏ|hnơč)$/.test(it[i].j) && it[i + 1].kind === "n") it.splice(i, 1);
  // prŏng biă mă → hyvin iso, yom đơi → liian kallis
  for (let i = 1; i < it.length; i++) if (/^(biă mă|đơi|hloh)$/.test(it[i].j) && it[i - 1].kind === "a") { it[i - 1] = { ...it[i - 1], adv: { "biă mă": "hyvin", "đơi": "liian", "hloh": "enemmän" }[it[i].j] }; it.splice(i, 1); i--; }
  // Ih pơhiăp hăng hlơi → kenen kanssa sinä puhut
  let whom = false;
  if (it.length >= 3 && it.at(-1).j === "hlơi" && it.at(-2).j === "hăng") { it.splice(-2, 2); whom = true; }
  else if (it.length >= 2 && it.at(-1).j === "hlơi" && / hăng$/.test(it.at(-2).j)) { it.pop(); const v = it.at(-1); it[it.length - 1] = { ...v, t: v.t.replace(/ jonkun kanssa$/, "") }; whom = true; }
  else if (it.length >= 2 && it.at(-1).j === "hăng hlơi") { it.pop(); whom = true; }
  // Anai hơdôm prăk → paljonko tämä maksaa
  if (it.length === 3 && /^(anai|anŭn)$/.test(it[0].j) && it[1].j === "hơdôm" && it[2].j === "prăk") return [{ t: "paljonko" }, { t: it[0].j === "anai" ? "tämä" : "se" }, { t: "maksaa?" }];
  // Gih hơmâo hơdôm čô ană → kuinka monta lasta teillä on
  { const h = it.findIndex(x => x.j === "hơdôm"); if (h === 2 && it[0].kind === "p" && it[1].kind === "have") { const q = it.splice(0, 2), nn = it.findIndex(x => x.kind === "n"); if (nn > 0 && partitive(it[nn].t)) return [{ t: "kuinka monta" }, { t: partitive(it[nn].t) }, { t: [, "minulla", "sinulla", "hänellä", "meillä", "teillä", "heillä"][P[q[0].j][0]] }, { t: "on?" }]; it.unshift(...q); } }
  // pơpă pô anŭn → missä hän on
  if (it.length >= 2 && it.length <= 4 && /^pơpă( anih)?$/.test(it[0].j) && /^pô( anŭn)?$/.test(it[1].j) && it.slice(2).every(x => x.j === "anŭn" || QUEST.has(x.j))) return [{ t: "missä" }, { t: "hän" }, { t: "on?" }];
  // Ih rai mơ̆ng plei pă → mistä kylästä sinä tulet; Ih dŏ hơdôm hrơi → kuinka monta päivää sinä olet
  let front = null;
  if (it.length >= 4 && it.at(-1).j === "pă" && it.at(-3).j === "mơ̆ng" && it.at(-2).kind === "n" && decl(it.at(-2).t, "sta")) { front = ["mistä", decl(it.at(-2).t, "sta")]; it.splice(-3, 3); }
  else if (it.length === 4 && it[0].kind === "p" && it[1].kind === "v" && it[2].j === "hơdôm" && it[3].kind === "n" && partitive(it[3].t)) { front = ["kuinka monta", partitive(it[3].t)]; it.splice(2, 2); }
  // Hră anai jing hră hlơi → kenen kirja tämä on
  if (it.length >= 4 && it.at(-1).j === "hlơi" && it.at(-2).kind === "n" && it.some(x => x.t === "olla") && it.some(x => x.j === "anai" || x.j === "anŭn")) return [{ t: "kenen" }, { t: it.at(-2).t }, { t: it.some(x => x.j === "anai") ? "tämä" : "se" }, { t: "on?" }];
  // kysymyssana alkuun: Ih ngă hơget lĕ → mitä sinä teet
  if (it.some(x => QUEST.has(x.j)) || question || !it.some(x => x.j === "ôh")) { const q = it.findIndex(x => /^(hơget|hơget tơlơi|pơpă|pă|mơ̆ng pă|pơpă anih|hơbĭn|hlơi|hlơi pô)$/.test(x.j)); if (q > 0 && it.slice(0, q).every(x => ["v", "x", "p", "n"].includes(x.kind) && !/^(ƀu|hăng|laih anŭn)$/.test(x.j)) && it.slice(0, q).some(x => x.kind === "v")) it.unshift(...it.splice(q, 1)); }
  for (const x of it) if (/^hơget( tơlơi)?$/.test(x.j)) x.t = it.some(y => y.j === "ƀu" || y.j === "anăm") ? "mitään" : "mitä";
  const where = it.find(x => /^(pơpă( anih)?|pă)$/.test(x.j)); if (where && (where.j === "pă" || it.some(x => x.j === "dŏ"))) where.t = "missä";
  const who_ = it.findIndex(x => x.j === "hlơi");
  if (who_ === 1 && it[0].kind === "n" && /^(anai|anŭn)$/.test(it[2]?.j) && it.length <= 4) return [{ t: "kenen" }, { t: it[0].t }, { t: it[2].j === "anai" ? "tämä" : "se" }, { t: "on?" }];
  // Bơni kơ ih lu → kiitos sinulle paljon
  if (/^bơni/.test(it[0]?.j) && it.some(x => /(^| )ih$/.test(x.j)) && it.length <= 4 && it.every(x => ["bơni", "kơ", "ih", "kơ ih", "lu", "bơni kơ"].includes(x.j))) return [{ t: "kiitos" }, { t: "sinulle" }, ...(it.some(x => x.j === "lu") ? [{ t: "paljon" }] : [])];
  // Bơni kơ ih, kâo ƀơ̆ng laih → kiitos, minä olen syönyt
  let thanks = false;
  if (/^bơni/.test(it[0]?.j)) { const k = it.findIndex(x => /(^| )ih$/.test(x.j)); if (k > 0 && k <= 2 && it[k + 1]?.kind === "p" && it[k + 2]) { it.splice(0, k + 1); thanks = true; } }
  // tha hloh kâo → vanhempi kuin minä
  const CMP = { vanha: "vanhempi", hyvä: "parempi", iso: "isompi", suuri: "suurempi", pieni: "pienempi", kaunis: "kauniimpi", vahva: "vahvempi", pitkä: "pidempi", kallis: "kalliimpi" };
  for (let i = 0; i < it.length; i++) if (it[i].adv === "enemmän" && CMP[it[i].t]) {
    it[i] = { ...it[i], t: CMP[it[i].t], adv: null };
    let k = i + 1; if (it[k]?.j === "kơ") it.splice(k, 1);
    if (P[it[k]?.j]) it[k] = { j: "", t: "kuin " + P[it[k].j][1], kind: "x" }; else if (it[k]?.kind === "n" && it[k + 1]?.kind === "p") { const q = P[it[k + 1].j][0]; it.splice(k, 2, { j: "", t: "kuin " + owned(it[k].t, it[k].t, q), kind: "x" }); } else if (it[k]?.kind === "n") it[k] = { j: "", t: "kuin " + it[k].t, kind: "x" };
  }
  // Anăn ih hơget → mikä sinun nimesi on
  const nm = it.findIndex(x => x.j === "anăn"); if (nm >= 0 && it.length <= 4 && it.every(x => /^(hơget|hlơi|jing|anăn)/.test(x.j) || x.kind === "p") && it.some(x => /^(hơget|hlơi)/.test(x.j)) && it.some(x => x.kind === "p")) { const q = P[it.find(x => x.kind === "p").j]; return [{ t: "mikä" }, { t: q[2] }, { t: owned("nimi", "nimi", q[0]) }, { t: "on?" }]; }
  const out = [], say = (t, miss) => out.push({ t, miss, past: PAST });
  PAST = !it.some(x => /^(bĕ|anăm)$/.test(x.j)) && it.some(x => /^(eilen|viime yönä|viime vuonna|muinoin|aiemmin|sitten|ennen vanhaan)$/.test(x.t) && x.j !== "giŏng anŭn");
  let who = 0, neg = false, verbDone = false, ask = question, command = it.some(x => x.j === "bĕ") || (it[0]?.j === "răng" && it[1]?.j === "kơ") || (it[0]?.j === "pơklaih" && it[1]?.kind === "p") || (it[0]?.kind === "v" && it[1]?.j === "hăng" && it[2]?.kind === "v") || (it[0]?.kind === "v" && it[1]?.j === "kâo" && it[2]?.kind === "v") || (it[0]?.j === "brơi" && it[1]?.j === "kơ" && !!P[it[2]?.j]) || (it[0]?.j === "brơi" && it.some(x => x.j === "kơ") && it[1]?.kind !== "p"), subjAt = -1;
  const reset = () => { who = 0; neg = verbDone = false; subjAt = -1; };
  let lastVerb = "";
  if (whom) { say("kenen kanssa"); ask = true; }
  if (thanks) say("kiitos,");
  if (front) { front.forEach(t => say(t)); ask = true; }
  const caseOf = (j, w) => (j === "amăng" && /^(pelto|yö|aamu|ilta|tori|kesä|talvi)$/.test(w) ? "lla" : PREP[j]);
  // Objektin muoto viimeisen verbin mukaan
  // ruoka-aineet ja raha: anna minulle vettä, ostaa leipää; muuten anna kirja
  const obj = w => MASS.has(w) && /^(antaa|ostaa|tuoda|hakea|myydä|ottaa)$/.test(lastVerb) ? partitive(w) || w : (!verbDone || !lastVerb || lastVerb === "olla" || lastVerb === "tulla" || lastVerb === "mennä" ? w : (neg || PARTV.has(lastVerb) ? partitive(w) : command ? w : decl(w, "n")) || w);
  // minä rakastan perhettäni (ei: minun perhettäni), kun omistaja on sama kuin tekijä
  const poss = p => { if (!(verbDone && (subjAt >= 0 || (p[0] === 3 && !command)) && p[0] === who)) say(p[2]); };
  const THAT = /^(tietää|uskoa|sanoa|haluta|nähdä|kuulla|odottaa)$/, goes = y => y && (["v", "have"].includes(y.kind) || y.j === "ƀu" || y.t === "täytyä");
  const isPos = i => it[i]?.kind === "p" && (it[i + 1]?.kind !== "have" || (i === 1 && it[0].kind === "n"));
  for (let i = 0; i < it.length; i++) {
    const x = it[i], n = it[i + 1], prev = it[i - 1];
    if (PAST && x.t === "nyt") PAST = false;
    if (QUEST.has(x.j)) { ask = true; continue; }
    { const m = x.kind === "x" && verbDone && !neg && /^(tehdä|ostaa|myydä|ottaa|nähdä|lopettaa|aloittaa|antaa|tuoda|viedä)$/.test(lastVerb) && !command && x.t.match(/^(tämä|se) (\p{Ll}+)$/u); if (m && decl(m[2], "n")) { say(m[1] === "se" ? "sen" : "tämän"); say(decl(m[2], "n")); continue; } }
    // ymmärrän, mitä luen = thâo hluh tơlơi kâo đŏk
    if (x.j === "tơlơi" && n?.kind === "p" && it[i + 2]?.kind === "v" && verbDone && /^(ymmärtää|tietää|muistaa|unohtaa|kuulla|nähdä)$/.test(lastVerb)) { out[out.length - 1] = { ...out.at(-1), t: out.at(-1).t + "," }; say("mitä"); reset(); lastVerb = ""; x.comma = true; continue; }
    if (x.j === "tơdruă" && verbDone && who > 3 && PARTV.has(lastVerb) && !command) { say(who === 4 ? "toisiamme" : who === 5 ? "toisianne" : "toisiaan"); continue; }
    if (x.kind === "p" && verbDone && lastVerb === "kysyä") { say([, "minulta", "sinulta", "häneltä", "meiltä", "teiltä", "heiltä"][P[x.j][0]]); continue; }
    if (x.j === "anŏ_") { if (!verbDone && i > 0) { say("on"); verbDone = true; } say(x.t); continue; }
    if (x.j === "hlơi pô" && neg && verbDone) { say("ketään"); continue; }
    if (x.j === "kơ" && n?.t === "köyhät" && verbDone) { say("köyhille"); i++; continue; }
    if (x.t === "ulkona" && verbDone) { say("ulkona"); continue; }
    if (x.j === "lu" && n && (MASS.has(n.t) || n.t === "työ") && partitive(n.t)) { say("paljon"); say(partitive(n.t)); i++; continue; }
    if (x.t === "totta") { if (!verbDone && i > 0) { say("on"); verbDone = true; } say("totta"); continue; }
    // tơdơi kơ ƀơ̆ng huă → syömisen jälkeen, hlâo kơ nao → ennen menemistä
    if (/^(tơdơi|hlâo) kơ$/.test(x.j) && n?.kind === "v" && /m[aä][aä]n$/.test(conj(n.t, "maan"))) { const b = conj(n.t, "maan").replace(/m[aä][aä]n$/, "mis"); say(x.j === "tơdơi kơ" ? b + "en jälkeen" : "ennen " + b + har(n.t, "tä")); i++; reset(); lastVerb = ""; continue; }
    if (x.j === "rĭm" && n && /^(aamu|ilta|yö|kuukausi|vuosi|viikko|ihminen|kylä|talo)$/.test(n.t)) { say("joka " + n.t); i++; continue; }
    if (x.t === "hiukset" && n?.kind === "a" && decl(n.t, "t")) { say(decl(n.t, "t")); say(x.t); i++; continue; }
    if (x.kind === "num" && !(n?.j === "mông" && /^(herätä|mennä|tulla|lähteä|syödä|nukkua|alkaa|palata)$/.test(lastVerb)) && /^(yö|tunti|kuukausi)$/.test(n?.t) && x.t !== "yksi") { say(x.t); say({ yö: "yötä", tunti: "tuntia", kuukausi: "kuukautta" }[n.t]); i++; continue; }
    if (x.kind === "p" && /(^| )ennen$/.test(out.at(-1)?.t || "")) { say(P[x.j][3]); continue; }
    { const m = /^(kiittää|ylistää|rakastaa|auttaa|totella|seurata|siunata)$/.test(lastVerb) && { minulle: "minua", sinulle: "sinua", hänelle: "häntä", meille: "meitä", teille: "teitä", heille: "heitä" }[x.t]; if (m) { say(m); continue; } }
    // hlơi pô đaŏ či hơmâo … → joka uskoo, hänellä on …
    if (i === 0 && x.j === "hlơi pô" && n?.kind === "v" && !question && it.slice(2).some(y => ["v", "have"].includes(y.kind))) { say("joka"); who = 3; x.rel = true; continue; }
    if (it[0].rel && verbDone && (x.kind === "have" || x.kind === "v") && !it.some(y => y.comma)) { out[out.length - 1] = { t: out.at(-1).t + "," }; x.comma = true; say("hän"); verbDone = false; lastVerb = ""; who = 3; subjAt = i - 1; }
    // tơdang čơđai pĭt, kâo mă bruă → …, minä teen; kâo thâo Ơi Adai khăp → tiedän, että Jumala rakastaa
    const kg = x.j === "kơ" && lastVerb === "haluta" && n?.kind === "p" && goes(it[i + 2]);
    const jj = kg ? n : x, nn = kg ? it[i + 2] : n;
    if (verbDone && /^(sanoa|tietää|uskoa)$/.test(lastVerb) && /^(huomenna|eilen|tänään|nyt)$/.test(x.t) && n?.kind === "p" && goes(it[i + 2])) { out[out.length - 1] = { ...out.at(-1), t: out.at(-1).t + "," }; say("että"); say(x.t); reset(); lastVerb = ""; continue; }
    if (verbDone && x.kind === "v" && i > 2 && /^(tơdah|tơdang)$/.test(it[0].j) && it.slice(i).some(y => y.j === "bĕ") && !it.slice(0, i).some(y => y.comma || y.j === "bĕ")) { out[out.length - 1] = { ...out.at(-1), t: out.at(-1).t + "," }; x.comma = true; reset(); lastVerb = ""; command = true; }
    if (verbDone && verbDone !== "no" && i > 1 && (jj.kind === "p" || jj.kind === "n" || /^(Jumala|Jeesus|Herra|Pyhä Henki)$/.test(jj.t)) && (goes(nn) || (jj.kind === "p" && nn?.kind === "a")) && prev?.kind !== "have") {
      const when = it.slice(0, i).some(y => /^(tơdah|tơdang)$/.test(y.j)) && !it.slice(0, i).some(y => y.comma);
      if ((THAT.test(lastVerb) && (kg || lastVerb !== "haluta") && !when) || when) {
        if (out.length) out[out.length - 1] = { ...out.at(-1), t: out.at(-1).t + "," };
        if (!when) say("että"); x.comma = true; reset(); lastVerb = ""; command = false;
        if (kg) continue;
      }
    }
    if (x.j === "hăng" && n?.kind === "v" && (prev?.kind === "v" || prev?.j === "bĕ")) { say("ja"); verbDone = false; lastVerb = ""; if (command && !it[0].j.match(/^(kâo|ih|ñu)$/)) who = 0; continue; }
    // Yahweh, hơmư̆ kâo bĕ → Herra, kuule minua
    if (i === 0 && /^(Herra|Jumala|Jeesus)$/.test(x.t) && n?.kind === "v" && it.at(-1).j === "bĕ") { say(x.t + ","); continue; }
    if (x.j === "ơ" && n && /^(Jumala|Jeesus|Herra|[a-zäö]+)$/.test(n.t) && n.kind !== "v") { say("oi"); say(n.t); i++; continue; }
    // brơi kâo nao → anna minun mennä
    if (i === 0 && x.j === "brơi" && n?.kind === "p" && it[2]?.kind === "v") { say("anna"); say(P[n.j][2]); say(it[2].t); verbDone = true; who = 2; lastVerb = it[2].t; i = 2; continue; }
    if (x.j === "bĕ") continue;
    // kâo aka ƀu ƀơ̆ng ôh → minä en ole vielä syönyt
    if (x.j === "aka ƀu" && n?.kind === "v") { const w = who || 3; say(NO[w]); if (n.t === "tietää") { say("vielä tiedä"); neg = verbDone = true; who = w; lastVerb = "tietää"; i++; continue; } say("ole vielä"); if (/^olla ./.test(n.t)) say(n.t.slice(5)); else say(w > 3 ? conjAll(n.t, "nut").replace(/[uy]t\b/, "eet") : conjAll(n.t, "nut")); neg = verbDone = true; who = w; lastVerb = n.t.split(" ")[0]; i++; continue; }
    // triu ƀu hơmâo pô wai → lammas ilman paimenta
    if (x.j === "ƀu" && n?.kind === "have" && (it[i + 2]?.kind === "n" || it[i + 2]?.t === "paimen") && !who && prev?.kind === "n" && out.at(-1)?.t === prev.t && partitive(it[i + 2].t)) { say("ilman"); say(partitive(it[i + 2].t)); i += 2; continue; }
    if (x.j === "ƀu") { neg = true; if (!who) { who = 3; } say(NO[who]); continue; }
    if (x.j === "anăm") { neg = true; who ||= 2; say(who === 5 ? "älkää" : "älä"); command = false; verbDone = "no"; continue; }
    if (/^(samơ̆|laih anŭn|tơdah|tơdang|yuakơ)$/.test(x.j)) { if (x.j === "laih anŭn") { if (!verbDone || !lastVerb || lastVerb === "olla" || !n || n.kind === "p" || it.slice(i + 1).some(y => ["v", "have", "a", "?"].includes(y.kind) || /^(ƀu|anăm|laih)$/.test(y.j))) { neg = verbDone = false; lastVerb = ""; } } else { reset(); lastVerb = ""; if (x.j === "samơ̆") command = it.slice(i).some(y => y.j === "bĕ"); } say(x.t); continue; }
    // khul bơnga → kukat, ƀing mơnuih → ihmiset
    if ((x.j === "khul" || x.j === "ƀing") && n?.kind === "n" && !isPos(i + 2) && decl(n.t, "t")) {
      const a = it[i + 2];
      if (a?.kind === "a" && decl(a.t, "t")) { say(decl(a.t, "t")); i++; }
      say(decl(n.t, "t")); i++; if (!who && !verbDone) who = 6;
      continue;
    }
    // kaksi lasta
    if (x.kind === "num" && n?.j === "mông" && i + 2 === it.length && verbDone && /^(herätä|mennä|tulla|lähteä|syödä|nukkua|alkaa|palata)$/.test(lastVerb)) { say("kello " + x.t); i++; continue; }
    if (x.t === "yksi" && n?.kind === "n" && verbDone && lastVerb !== "olla" && !neg && decl(n.t, "n")) { say(PARTV.has(lastVerb) ? "yhtä" : "yhden"); say(PARTV.has(lastVerb) ? partitive(n.t) : decl(n.t, "n")); i++; continue; }
    if (x.kind === "num") { say(x.t); if (n?.kind === "n" && x.t !== "yksi" && partitive(n.t)) { say(partitive(n.t)); i++; } continue; }
    // kiăng kơ djru → auttaa (jotta ilman tekijää = perusmuoto)
    if (x.j === "kiăng kơ" && n?.kind === "v") { say("jotta"); say(n.t); verbDone = true; lastVerb = n.t; i++; continue; }
    // dŏ hrŏm hăng ih → olla … sinun kanssasi
    const with_ = x.t.match(/^(.*?) ?jonkun (kanssa|puolesta|edessä|nimessä)$/);
    if (with_ && n && !n.miss && (P[n.j] || (n.kind !== "v" && !n.t.includes(" ")))) {
      if (/^(sairaat|köyhät|lapset|ihmiset)$/.test(n.t)) { if (with_[1]) { say(conjAll(with_[1], who || 0)); verbDone = true; } say({ sairaat: "sairaiden", köyhät: "köyhien", lapset: "lasten", ihmiset: "ihmisten" }[n.t]); say(with_[2]); i++; continue; }
      const at = with_[2], mine = p => at + (at === "kanssa" || at === "puolesta" ? OWN[p].replace("nsa", "an") : har(at, OWN[p]).replace("nsä", "än"));
      const t = with_[1].replace(/ yhdessä$/, "");
      if (t) { say(verbDone ? t : neg || (command && !who) ? conjAll(t, 0) : who ? conjAll(t, who) : t); verbDone = true; }
      if (P[n.j]) { say(P[n.j][2]); say(mine(P[n.j][0])); } else { say(decl(n.t, "n") || n.t); say(at); }
      i++; continue;
    }
    if (x.j === "hơdôm" && n?.kind === "n" && partitive(n.t)) { say("kuinka monta"); say(partitive(n.t)); i++; if (it[i + 1]?.j === "amăng" && !it.some(y => ["v", "have"].includes(y.kind))) { say("on"); verbDone = true; lastVerb = "olla"; who = 3; } continue; }
    if (x.t === "opetuslapset" && n?.kind === "p" && it[i + 2]?.kind !== "v") { const q = P[n.j][0], obj_ = verbDone && PARTV.has(lastVerb); poss(P[n.j]); say(obj_ ? "opetuslapsia" + OWN[q].replace("nsa", "an") : "opetuslapse" + OWN[q]); if (!who) who = 6; i++; continue; }
    if (x.t === "isovanhemmat" && n?.kind === "p") { say(P[n.j][2]); say("isovanhempa" + OWN[P[n.j][0]]); if (!who) who = 6; i++; continue; }
    // ană bă kâo → lapseni, rakastan lapsiani
    if (x.j === "ană bă" && n?.kind === "p") { const q = P[n.j], part = verbDone && (neg || PARTV.has(lastVerb)); poss(q); say(part ? "lapsia" + OWN[q[0]].replace("nsa", "an") : "lapse" + OWN[q[0]]); if (!who && !verbDone) who = 6; i++; continue; }
    // sang adih → tuo talo
    if (x.kind === "n" && n?.j === "adih") { const o = obj(x.t); say(o === x.t ? "tuo" : o === partitive(x.t) ? "tuota" : "tuon"); say(o); i++; if (!verbDone) who = 3; continue; }
    if (/^(anai|anŭn)$/.test(x.j) && i && it[i - 1].t === "kantaa" && it[0].t === "auttaa") { say(x.j === "anai" ? "tätä" : "sitä"); continue; }
    if (/^(anai|anŭn)$/.test(x.j) && verbDone && lastVerb === "katsoa") { say(x.j === "anai" ? "tätä" : "sitä"); continue; }
    if (neg && !verbDone && /^(oikein|väärin|totta)$/.test(x.t)) { say("ole"); say(x.t); verbDone = true; continue; }
    if (x.t === "väärin" && who && !verbDone && !neg) { say(conj("olla", who)); say("väärässä"); verbDone = true; continue; }
    // kâo hăng bơnai kâo nao → minä ja vaimoni menemme
    if (i === 0 && x.kind === "p" && n?.j === "hăng" && (it[2]?.kind === "p" || (it[2]?.kind === "n" && it[3]?.kind === "p"))) {
      const a = P[x.j][0], b = P[(it[2].kind === "p" ? it[2] : it[3]).j][0], second = it[2].kind === "p";
      say(P[x.j][1]); say("ja"); say(second ? P[it[2].j][1] : owned(it[2].t, it[2].t, b));
      who = a === 1 || (second && b === 1) ? 4 : a === 2 || (second && b === 2) ? 5 : 6; i = second ? 2 : 3; continue;
    }
    if (x.t === "paimen" && n?.kind === "p") { const q = P[n.j]; poss(q); say("paimene" + OWN[q[0]]); i++; continue; }
    if (x.j === "ƀu" && n?.t === "puuttua" && who) { out[out.length - 1] = { t: [, "minulta", "sinulta", "häneltä", "meiltä", "teiltä", "heiltä"][who] }; say("ei puutu"); neg = verbDone = true; lastVerb = "tarvita"; i++; continue; }
    if (x.j === "mông" && prev?.kind === "num" && (i === 1 || it[i - 2]?.t === "nyt") && !n) { const nu = out.pop(); say("kello on"); say(nu.t); continue; }
    if (x.t === "tulla joksikin" && n && decl(n.t, "ssa")) { say(neg ? "tule" : conj("tulla", who || 3)); say(decl(n.t, "ssa").replace(/ss[aä]$/, "ksi")); verbDone = true; lastVerb = "tulla"; i++; continue; }
    if (x.t === "tulla joksikin") x.t = "muuttua";
    if (x.t === "kadonnut lammas" && verbDone) { say(PARTV.has(lastVerb) ? "kadonnutta lammasta" : "kadonneen lampaan"); continue; }
    if (x.j === "djă̱" && n?.j === "tơngan" && it[i + 2]?.kind === "p" && who) { say(conj("pitää", who)); say(P[it[i + 2].j][3]); say("kädestä"); verbDone = true; i += 2; continue; }
    if (x.j === "pơ" && n && /^(isä|äiti|ystävä|lääkäri|veli|isoveli|pikkuveli|lapsi|vaimo|kuningas|opettaja)$/.test(n.t) && verbDone) { const q = it[i + 2]?.kind === "p" ? P[it[i + 2].j] : null; if (q) { poss(q); say(owned(decl(n.t, "n"), n.t, q[0])); i++; } else say(decl(n.t, "n")); say("luo"); i++; continue; }
    { const m = x.j === "kơ" && verbDone && !/^(kastaa|rakastaa|auttaa|ylistää|kiittää)$/.test(lastVerb) && { opetuslapset: "opetuslapsille", "kaikki ihmiset": "kaikille ihmisille", ihmiset: "ihmisille", lapset: "lapsille" }[n?.t]; if (m) { say(m); i++; continue; } }
    if (x.j === "lu" && n?.j === "hră" && /^(kirjoittaa|lähettää)$/.test(lastVerb)) { say("monta kirjettä"); i++; continue; }
    // hơmâo sa čô mơnuih dŏ … → on yksi ihminen, joka asuu …
    if (it[0].kind === "have" && x.kind === "v" && verbDone && prev?.kind === "n" && !it.some(y => y.comma)) { out[out.length - 1] = { t: out.at(-1).t + "," }; say("joka"); x.comma = true; verbDone = false; who = 3; lastVerb = ""; if (x.j === "dŏ") x.t = "asua"; }
    if (/^(enää|kaikesta|koko päivän|kotoa|kaukaa)$/.test(x.t)) { say(x.t); continue; }
    if (x.t === "ei puutu" && who) { out[out.length - 1] = { t: [, "minulta", "sinulta", "häneltä", "meiltä", "teiltä", "heiltä"][who] }; say("ei puutu"); neg = verbDone = true; lastVerb = "tarvita"; continue; }
    if (neg && verbDone && /^hơget( gĕt)?$/.test(x.j)) { say("mitään"); continue; }
    if (x.kind === "n" && who > 3 && lastVerb === "olla" && verbDone && !/^(anai|anŭn)$/.test(n?.j)) { const m = { ystävä: "ystäviä", ihminen: "ihmisiä", opettaja: "opettajia", vieras: "vieraita" }[x.t]; if (m) { if (isPos(i + 1)) { poss(P[n.j]); i++; } say(m); continue; } }
    if (x.kind === "num" && n?.j === "mông" && i + 2 === it.length && verbDone && /^(herätä|mennä|tulla|lähteä|syödä|nukkua|alkaa|palata)$/.test(lastVerb)) { say("kello " + x.t); i++; continue; }
    if (x.t === "yksi" && n?.kind === "n" && verbDone && lastVerb !== "olla" && !neg && decl(n.t, "n")) { say(PARTV.has(lastVerb) ? "yhtä" : "yhden"); say(PARTV.has(lastVerb) ? partitive(n.t) : decl(n.t, "n")); i++; continue; }
    if (x.kind === "a" && neg && !verbDone) { say("ole"); say(x.t); verbDone = true; lastVerb = "olla"; continue; }
    if (x.j === "kơ" && lastVerb === "tehdä" && n?.kind === "n" && it[i + 2]?.kind === "a" && partitive(n.t) && decl(it[i + 2].t, "ssa")) { say(partitive(n.t)); say(decl(it[i + 2].t, "ssa").replace(/ss[aä]$/, "ksi")); i += 2; continue; }
    // jĕ apui → lähellä tulta, jĕ kâo → lähellä minua
    if (x.t === "lähellä" && n && verbDone !== "no" && (n.kind === "p" || (n.kind === "n" && partitive(n.t)) || n.t === "koulu")) {
      if (!verbDone) { say(conj("olla", who || 3)); verbDone = true; lastVerb = "olla"; }
      say("lähellä"); const q = n.kind !== "p" && it[i + 2]?.kind === "p" && it[i + 3]?.kind !== "v" ? P[it[i + 2].j] : null;
      say(n.kind === "p" ? P[n.j][3] : q ? owned(partitive(n.t), n.t, q[0]) : partitive(n.t)); i += q ? 2 : 1; continue;
    }
    if (x.t === "kaikki ihmiset" && !verbDone && n?.kind === "a" && i + 2 === it.length) { say(x.t); say("ovat"); who = 6; verbDone = true; lastVerb = "olla"; continue; }
    if (x.j === "kơ" && n?.j === "hlơi pô" && neg) { say("kenellekään"); i++; continue; }
    if (x.j === "hăng" && n?.t === "vesi" && /^(pestä|huuhdella|puhdistaa|kastella)$/.test(lastVerb)) { const a = it[i + 2]?.t === "puhdas" ? "puhtaalla" : it[i + 2]?.kind === "a" && decl(it[i + 2].t, "lla"); if (a) { say(a); i++; } say("vedellä"); i++; continue; }
    // ayŏng adơi kâo → veljeni, khăp kơ ayŏng amai adơi → rakastan veljiä ja sisaria
    if (/^veljet/.test(x.t)) {
      const both = x.t !== "veljet", part = verbDone && (neg || PARTV.has(lastVerb)), own_ = n?.kind === "p" && !["v", "have"].includes(it[i + 2]?.kind === "v" && i > 0 ? "v" : "") ? P[n.j] : null;
      if (own_) { const o = OWN[own_[0]]; poss(own_); say(part ? "veljiä" + o.replace("nsa", "än") + (both ? " ja sisaria" + o.replace("nsa", "an") : "") : "velje" + o.replace("nsa", "nsä") + (both ? " ja sisare" + o : "")); i++; }
      else say(part ? (both ? "veljiä ja sisaria" : "veljiä") : x.t);
      if (!who && !verbDone) who = 6; continue;
    }
    if (x.t === "vanhemmat" && n?.kind === "p") { say(P[n.j][2]); say("vanhempa" + OWN[P[n.j][0]]); if (!who) who = 6; i++; continue; }
    if (x.j === "hơjan" && !verbDone && (!n || n.kind === "p")) { say("sataa"); reset(); continue; }
    // thâo adoh = osaa laulaa
    if (x.j === "thâo" && n?.kind === "v" && !verbDone) x.t = "osata";
    if (x.kind === "p") {
      const [p, nom, , part] = P[x.j];
      if ((verbDone && verbDone !== "no") || (who && prev?.kind === "v")) { say(neg || PARTV.has(lastVerb) ? part : lastVerb === "olla" ? nom : ACC[p]); continue; }
      who = p; subjAt = i; say(nom); continue;
    }
    // hơmâo + verbi = tehty asia, muuten "minulla on"
    if (x.kind === "have") {
      // ană kâo hơmâo rơma thŭn → lapseni on viisi vuotta vanha
      if (n?.kind === "num" && it[i + 2]?.j === "thŭn" && (i + 3 >= it.length || (it[i + 3].j === "laih" && i + 4 >= it.length))) { say(conj("olla", who || 3)); say(n.t); say("vuotta vanha"); break; }
      const next = it.slice(i + 1, i + 3).find(y => y.kind === "v");
      if (n?.kind === "v" && next) { const w = who || 3; say(neg ? "ole" : conj("olla", w)); say(w > 3 ? conjAll(n.t, "nut").replace(/[uy]t\b/, "eet") : conjAll(n.t, "nut")); verbDone = true; lastVerb = n.t.split(" ")[0]; i++; continue; }
      if (who && subjAt === i - 1 - (neg ? 1 : 0)) { const at = out.length - 1 - (neg ? 1 : 0), L = { 1: "minulla", 2: "sinulla", 3: "hänellä", 4: "meillä", 5: "teillä", 6: "heillä" }; out[at] = { t: L[who] }; if (neg) out[at + 1] = { t: "ei" }; }
      if (isPos(i - 1) && it[i - 2]?.kind === "n" && i === 2 && decl(it[0].t, "lla")) out[out.length - 1] = { t: owned(decl(it[0].t, "lla"), it[0].t, P[prev.j][0]) };
      else if (prev?.kind === "n" && out.at(-1)?.t === prev.t && decl(prev.t, "lla")) out[out.length - 1] = { t: decl(prev.t, "lla") };
      say(neg ? "ole" : "on"); verbDone = true; lastVerb = neg || MASS.has(n?.t) || n?.t === "aika" ? "tarvita" : "olla"; continue;
    }
    if (WAY.has(x.j) && prev?.kind === "v" && !MODAL.test(prev.t)) continue; // suuntasana: pơkiaŏ rai = lähettää (tänne)
    if (x.j === "dŏ" && n?.kind === "v" && n.j !== "dŏ" && who) continue; // dŏ tơguan = odottaa parhaillaan
    // kâo khŏm nao → minun täytyy mennä
    if (x.t === "täytyä") { if (who && subjAt === i - 1) out[out.length - 1] = { t: [, "minun", "sinun", "hänen", "meidän", "teidän", "heidän"][who] }; say(neg ? "täydy" : "täytyy"); verbDone = true; lastVerb = "täytyä"; continue; }
    // kâo ruă akŏ → minun pääni on kipeä
    if (x.j === "ruă" && subjAt === i - 1 && who && n?.kind === "n") { out[out.length - 1] = { t: [, "minun", "sinun", "hänen", "meidän", "teidän", "heidän"][who] }; say(owned(n.t, n.t, who)); say("on kipeä"); verbDone = true; i++; continue; }
    // uskon Jeesukseen
    if (verbDone && /^(uskoa|toivoa|luottaa)$/.test(lastVerb) && (x.kind === "n" || /^(Jeesus|Jumala|Herra)$/.test(x.t)) && decl(x.t, "in")) { say(decl(x.t, "in")); continue; }
    if (x.kind === "v") {
      if (!who && !verbDone && !command && i > 0 && !/^(jotta|ja|tai|kun|jos|että)$/.test(prev?.t)) who = 3;
      const lastWas = lastVerb;
      const ws = x.t.split(" ");
      lastVerb = isVerb(ws.at(-1)) ? ws.at(-1) : ws[0]; // voida auttaa → auttaa sinua
      // ñu nao laih → hän on mennyt
      if (!PAST && !verbDone && !neg && !command && who && n?.j === "laih" && !/^(olla|täytyä|voida|haluta)/.test(x.t)) {
        say(conj("olla", who)); say(who > 3 ? conjAll(x.t, "nut").replace(/[uy]t\b/, "eet") : conjAll(x.t, "nut")); verbDone = true; i++; continue;
      }
      if (!verbDone || verbDone === "no") {
        say(command && !who && !neg ? conjAll(x.t, it.some(y => y.j === "tơdruă") ? "kaa" : 0) : neg ? conjAll(x.t, 0) : who ? conjAll(x.t, who) : it.length > 1 && i > 0 && ["n", "a"].includes(prev?.kind) ? conjAll(x.t, 3) : command ? conjAll(x.t, 0) : x.t);
        verbDone = true; if (!who) who = 3;
      } else say(/^(oppia|mennä|tulla|opettaa|kutsua|pyytää|auttaa|lähteä|juosta)$/.test(lastWas) ? conjAll(x.t, "maan") : x.t);
      if ((x.j === "nao pơ" || x.j === "glaĭ pơ") && n?.kind === "n") { const f = decl(n.t === "talo" ? "koti" : n.t, "in"), a = it[i + 2]; if (f) { if (a?.kind === "p" && it[i + 3]?.kind !== "v") { poss(P[a.j]); say(owned(f, n.t, P[a.j][0])); i++; } else say(f); i++; } }
      continue;
    }
    if (x.j === "kơ" && n && lastVerb === "kysyä" && !P[n.j] && decl(n.t, "lta")) { say(decl(n.t, "lta")); i++; continue; }
    if (x.j === "kơ" && n && /^(uskoa|luottaa|toivoa)$/.test(lastVerb) && P[n.j]) { say([, "minuun", "sinuun", "häneen", "meihin", "teihin", "heihin"][P[n.j][0]]); i++; continue; }
    if (x.j === "kơ" && n && /^\p{Lu}\p{Ll}+$/u.test(n.t) && !/^(Jumala|Jeesus|Herra)$/.test(n.t) && verbDone && decl(n.t, "lle")) { say(decl(n.t, "lle")); i++; continue; }
    if (x.j === "amăng" && n?.t === "päivä" && /^(anai|anŭn)$/.test(it[i + 2]?.j)) { say(it[i + 2].j === "anai" ? "tänä päivänä" : "sinä päivänä"); i += 2; continue; }
    if (x.j === "amăng" && n?.t === "tänään") continue;
    if (x.j === "amăng" && n?.t === "sunnuntai") { say("sunnuntaina"); i++; continue; }
    if (x.j === "ƀơi" && n?.t === "risti") { say("ristillä"); i++; continue; }
    if (x.j === "ƀơi" && n?.t === "vesi" && lastVerb === "kävellä") { say("veden päällä"); i++; continue; }
    if (x.j === "pơ" && n?.t === "vuori" && decl(n.t, "lle")) { say(decl(n.t, "lle")); i++; continue; }
    if (x.j === "amăng" && n && /^(mennä|tulla)$/.test(lastVerb) && decl(n.t, "in") && n.kind === "n") { if (/ sisään$/.test(out.at(-1)?.t || "")) out[out.length - 1] = { t: out.at(-1).t.replace(/ sisään$/, "") }; say(decl(n.t === "talo" ? "koti" : n.t, "in")); i++; continue; }
    if (x.j === "amăng" && n && /^\p{Lu}\p{Ll}+$/u.test(n.t) && decl(n.t, "ssa")) { say(decl(n.t, "ssa")); i++; continue; }
    if (x.j === "kơ" && n && /^(kysyä|pyytää)$/.test(lastVerb) && P[n.j]) { say([, "minulta", "sinulta", "häneltä", "meiltä", "teiltä", "heiltä"][P[n.j][0]]); i++; continue; }
    if (x.j === "hră" && /^(kirjoittaa|lähettää)$/.test(lastVerb)) { say("kirjeen"); continue; }
    // lu gơyut → monta ystävää
    if (x.j === "lu" && n?.kind === "n" && !MASS.has(n.t) && partitive(n.t)) { say("monta"); say(partitive(n.t)); i++; continue; }
    // djru kơ ih → auttaa sinua, bơni kơ Yahweh → ylistää Herraa
    if (x.j === "kơ" && n && verbDone && PARTV.has(lastVerb) && !/^(antaa|puhua|laulaa|rukoilla|pyytää|opettaa|haluta|keittää)$/.test(lastVerb)) {
      if (P[n.j]) { say(P[n.j][3]); i++; continue; }
      if ((n.kind === "n" || n.kind === "x") && !n.t.includes(" ") && /[aouyäöi]$/.test(n.t) && partitive(n.t)) { say(partitive(n.t)); i++; continue; }
    }
    if (x.j === "kơ" && n && /^(uskoa|toivoa|luottaa)$/.test(lastVerb) && !P[n.j]) continue;
    if (PREP[x.j] && n && (n.kind === "n" || P[n.j])) {
      if (P[n.j]) { if (x.j === "kơ" && verbDone) { say({ 1: "minulle", 2: "sinulle", 3: "hänelle", 4: "meille", 5: "teille", 6: "heille" }[P[n.j][0]]); i++; continue; } }
      else {
        const stay = (x.j === "pơ" && !verbDone && !it.some(y => y.kind === "v")) || x.j === "pơ" && /^(olla|istua|asua|jäädä|nukkua|elää)$/.test(lastVerb), pc = stay ? "ssa" : caseOf(x.j, n.t), home = x.j === "pơ" && n.t === "talo", a = it[i + 2];
        const f = home && stay && a?.kind !== "p" ? "kotona" : decl(home ? "koti" : n.t, pc);
        if (f) {
          if (a?.kind === "a" && decl(a.t, pc)) { say(decl(a.t, pc)); say(f); i += 2; }
          else if (a?.kind === "p" && !(it[i + 3]?.kind === "v")) { poss(P[a.j]); say(owned(f, n.t, P[a.j][0])); i += 2; }
          else if (a && (a.j === "anai" || a.j === "anŭn")) { say({ ssa: ["tässä", "siinä"], lla: ["tällä", "sillä"], sta: ["tästä", "siitä"], in: ["tähän", "siihen"], lle: ["tälle", "sille"] }[pc][a.j === "anai" ? 0 : 1]); say(f); i += 2; }
          else { say(f); i++; }
          continue;
        }
      }
    }
    if (x.j === "hăng" && n) {
      if (prev?.kind === "n" && n.kind === "n") { say("ja"); continue; }
      if (P[n.j]) { say(P[n.j][2]); say("kanssa" + OWN[P[n.j][0]].replace("nsa", "an")); i++; continue; }
      if (n.kind === "n" && verbDone && isPos(i + 2) && decl(n.t, "n")) { const q = P[it[i + 2].j]; poss(q); say(owned(decl(n.t, "n"), n.t, q[0])); say("kanssa"); i += 2; continue; }
      if (n.kind === "n" && verbDone && decl(n.t, "n")) { say(decl(n.t, "n")); say("kanssa"); i++; continue; }
    }
    if (DROP.has(x.j)) continue;
    if (x.kind === "n") {
      if (!verbDone && !who && n?.kind === "a" && i + 2 === it.length && (n.adv || /^\p{Lu}/u.test(x.t))) { say(x.t); say("on"); if (n.adv) say(n.adv); say(n.t); i++; continue; }
      if ((who > 3 && lastVerb === "olla" && x.t === "lapsi") || (ask && x.t === "lapsi" && prev?.kind === "have")) { say("lapsia"); continue; }
      const o = prev?.t === "kuin" ? x.t : obj(x.t);
      // đah rơkơi ruă anŭn → se sairas mies
      if (n?.kind === "a" && /^(anai|anŭn)$/.test(it[i + 2]?.j) && !verbDone) { say(it[i + 2].j === "anai" ? "tämä" : "se"); say(n.t); say(x.t); i += 2; who = 3; continue; }
      if (n?.kind === "a" && (it[i + 2]?.kind !== undefined || i + 2 === it.length)) { if (isPos(i + 2)) poss(P[it[i + 2].j]); if (n.adv) say(n.adv); say(obj(n.t)); say(isPos(i + 2) ? owned(o, x.t, P[it[i + 2].j][0]) : o); i += isPos(i + 2) ? 2 : 1; if (!who) who = 3; continue; }
      if (n && (n.j === "anai" || n.j === "anŭn")) {
        const kind = o === x.t ? 0 : o === partitive(x.t) ? 2 : 1;
        say((n.j === "anai" ? ["tämä", "tämän", "tätä"] : ["se", "sen", "sitä"])[kind]); say(o); i++; if (!verbDone) who = 3; continue;
      }
      if (isPos(i + 1)) { const q = P[n.j]; poss(q); say(owned(o, x.t, q[0])); i++; if (!verbDone) who = 3; continue; }
      if (!who && !verbDone) who = 3;
      say(o); continue;
    }
    // kâo ruă duăm → minä olen sairas
    if (x.kind === "x" && (x.j === "anai" || x.j === "anŭn") && !who && !verbDone) who = 3;
    if (x.j === "tơdruă" && it.some(y => y.j === "bĕ")) { say("toisianne"); continue; }
    if (/^täällä$/.test(x.t) && /^(tulla|mennä|tuoda|lähettää|palata)$/.test(lastVerb)) { say("tänne"); continue; }
    if (x.t === "lapset" && PARTV.has(lastVerb) && verbDone) { say("lapsia"); continue; }
    // hrơi anai rơŏt → tänään on kylmä
    if (x.kind === "a" && !verbDone && !who && !n && (/^(tänään|huomenna|eilen|nyt|täällä|siellä)$/.test(prev?.t) || / (anai|anŭn)$/.test(prev?.j))) { say("on"); verbDone = true; }
    if (x.kind === "x" && x.t === "paimen" && n?.kind === "a") { say(n.t); say(x.t); i++; continue; }
    if (x.kind === "a" && !verbDone && !who && !n && i > 0 && !it.some(y => ["v", "have"].includes(y.kind)) && (/^(Jumala|Jeesus|Herra|kaikki)$/.test(prev?.t) || (prev?.kind === "x" && / /.test(prev.t) && prev.j !== "laih anŭn"))) { say("on"); verbDone = true; }
    if (/^(kaukana|lähellä)$/.test(x.t) && !verbDone && who && !neg) { say(conj("olla", who)); verbDone = true; lastVerb = "olla"; }
    if (x.kind === "a" && verbDone === "no") { say("ole"); verbDone = true; lastVerb = "olla"; }
    if (x.kind === "a" && !verbDone && who && !neg) { say(conj("olla", who)); verbDone = true; lastVerb = "olla"; }
    if (!who && !verbDone && /^(kaikki )?\p{L}{4,}t$/u.test(x.t) && it.slice(i + 1).some(y => y.kind === "v")) who = 6;
    if (x.adv) say(x.adv);
    // me olemme iloisia
    if (x.kind === "a" && who > 3 && lastVerb === "olla" && /nen$/.test(x.t)) { say(x.t.slice(0, -3) + har(x.t, "sia")); continue; }
    say(x.t, x.miss);
  }
  PAST = false;
  const PASTW = { "on": "oli", "ole": "ollut", "olen": "olin", "olet": "olit", "olemme": "olimme", "olette": "olitte", "ovat": "olivat", "täytyy": "täytyi", "täydy": "täytynyt", "sataa": "satoi", "on kipeä": "oli kipeä" };
  out.forEach((x, i) => {
    if (x.past && PASTW[x.t]) x.t = PASTW[x.t];
    if (x.past && /^(emme|ette|eivät)$/.test(out[i - 1]?.t) && /[nlrs][uy]t( |$)/.test(x.t)) x.t = x.t.replace(/[uy]t( |$)/, "eet$1");
  });
  const res = out.filter(x => x.t);
  // sinä voit auttaa? → voitko sinä auttaa?
  if (ask && !front && res.length > 1 && /^(minä|sinä|hän|me|te|he)$/.test(res[0].t) && /^\p{Ll}+(n|t|mme|tte|vat|vät|i|a|ä|o|ö|u|y|e)$/u.test(res[1].t.split(" ")[0]) && it[0].kind === "p" && (it[1]?.kind === "v" || (it[1]?.j === "ƀu" && it[2]?.kind === "v"))) {
    const v = res[1].t.split(" ");
    res.splice(0, 2, { t: v[0] + har(v[0], "ko") }, res[0], ...(v.length > 1 ? [{ t: v.slice(1).join(" ") }] : []));
  }
  if (ask && res[1]?.t === "on" && /^(minulla|sinulla|hänellä|meillä|teillä|heillä|se|tämä|tuo)$/.test(res[0].t) && it[0].kind !== "x") res.splice(0, 2, { t: "onko" }, res[0]);
  if (ask && res.length) res[res.length - 1] = { ...res.at(-1), t: res.at(-1).t + "?" };
  return res;
}

// Aihe "Verbit" kokoaa verbit kaikista aiheista. Listalla ovat sanat, jotka vain näyttävät verbeiltä.
const LOOKS = new Set("miniä lähellä rauta pöytä siellä kantapää sota juhla-ateria pyydä hauta nälänhätä muta pata savipata villa huomenaamulla hääateria mätä aamulla ympärillä yläpää yhtäkkiä tuolla vakaa luuta puuvilla sata keskellä oikeusasia enää ainoa kaukaa ateria liikaa tiellä kotoa ovella sisäpuolella terveisiä kultaa olkapää".split(" "));
export const isVerbEntry = w => {
  const t = w.fi.replace(/\s*\([^)]*\)/g, "").split(/[,/]/)[0].trim();
  return /^\p{Ll}+$/u.test(t) && !LOOKS.has(t) && !/(kaa|kää|aa?t?ko)$/.test(t) && isVerb(t);
};
