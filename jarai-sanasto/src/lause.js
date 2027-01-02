// Suomi → jarai: pieni kielioppi sanojen järjestykseen. Jokainen sääntö näkyy sanaston lauseissa:
//   en tiedä = kâo ƀu thâo ôh, minun huoneeni = sang kâo, uusi laulu = tơlơi adoh phrâo, tämä kylä = plei anai,
//   auta minua! = djru kâo bĕ, mitä sinä näet? = hơget ih ƀuh lĕ?, puhutko …? = ih pơhiăp … hă?
// Jos sääntö ei varmasti sovi, sanat jäävät suomen järjestykseen.
import { FORMS, stems, fits } from "./suomi.js";
import { fold } from "./words.js";

const set = s => new Set(s.split(" ").map(fold));
const low = s => s.toLowerCase().normalize("NFC");
const PRON = {};
for (const [jra, list] of Object.entries({
  "kâo": "minä minun minua minut mä mun mua", "ih": "sinä sinun sinua sinut sä sun sua", "ñu": "hän hänen häntä hänet",
  "ƀing gơmơi": "me meidän meitä meidät", "ƀing gih": "te teidän teitä teidät", "ƀing gơñu": "he heidän heitä heidät",
})) for (const f of list.split(" ")) PRON[fold(f)] = jra;
const SUBJ = set("minä sinä hän me te he mä sä"), GEN = set("minun sinun hänen meidän teidän heidän mun sun");
const NEG = { en: "kâo", et: "ih", ei: "", emme: "ƀing gơmơi", ette: "ƀing gih", eivat: "" };
const ASK = set("mihin_ ketä mitä mikä missä mistä minne mihin kuka kenen kenet miksi milloin miten kuinka montako paljonko");
const BREAK = set("ja mutta koska että jos kun sillä vai tai");
const THIS = Object.fromEntries([..."tämä tämän tätä tässä tällä tähän".split(" ").map(f => [fold(f), "anai"]), ..."tuo tuon tuota tuossa tuolla se sen siinä siihen".split(" ").map(f => [fold(f), "anŭn"])]);
const ADJ = set("iso suuri pieni uusi vanha hyvä huono paha kaunis kylmä kuuma lämmin raskas pitkä lyhyt köyhä rikas pyhä musta valkoinen punainen vahva heikko kuiva märkä puhdas likainen iloinen vihainen surullinen makea tyhjä sairas sokea kuuro kallis helppo vaikea väsynyt nälkäinen janoinen rohkea kypsä kipeä laiska ahkera viisas tyhmä leveä kapea matala syvä sileä liukas vihreä sininen tuore lihava laiha vapaa nopea hidas");
export const VERBS = set("tanssia valehdella ommella pysähtyä toivoa aloittaa luottaa ajatella katua leipoa suunnitella hymyillä hyväksyä noudattaa omistaa lunastaa salata suostua kuljettaa marssia rikastua moittia ohjata karkottaa jäätyä kaivata lopettaa leikata istuttaa munia säilyttää laittaa lainata palauttaa pelata siivota hakata vuokrata palkata parantua nukahtaa suuttua suudella tunnustaa julistaa kumartua erota pysähtyä särkyä syntyä kadota pudota kaatua herättää pukea riisua kaivaa peittää täyttää tavata piilottaa kysellä luvata kokea kärsiä sammuttaa lakaista täytyä kuulua loistaa puhaltaa jäädä kutoa puuttua mennä tulla tehdä nähdä antaa haluta voida syödä juoda saada sanoa tietää puhua kertoa kysyä vastata kuulla kuunnella lähteä kävellä istua seisoa nukkua herätä odottaa etsiä löytää ottaa tuoda viedä avata sulkea jättää hylätä unohtaa muistaa oppia opettaa lukea kirjoittaa rakastaa luottaa uskoa rukoilla siunata auttaa kiittää ylistää iloita itkeä nauraa laulaa maksaa ostaa myydä jakaa heittää lyödä sitoa kuolla elää palata kääntyä seurata asua pyytää tuntea kantaa armahtaa pelastaa katsoa kutsua pestä ymmärtää parantaa kastaa leikkiä tanssia keittää paistaa rakentaa korjata lähettää näyttää hoitaa levätä juosta pelätä palvella vihata voittaa tarvita totella kokoontua kalastaa metsästää kylvää kasvaa käydä työskennellä matkustaa opiskella");
const LOCAL = /(ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|ona|önä|ksi|[aeiouyäö]h[aeiouyäö]n|aan|ään|een|iin|oon|öön|uun|yyn|seen)((ni|si|nsa|nsä|mme|nne)?)$/;

// Sijapääte → jarain etusana (amăng sang = talossa, mơ̆ng plei = kylästä, pơ sang = kotiin). "-lla" vain paikoille ja ajoille.
const PLACE = set("pelto puutarha piha"), ON = set("joki ranta tie vuori pöytä järvi meri katto sänky"), TIME = set("yö päivä aamu ilta talvi kesä viikko");
const bases = it => fold((it.p.words[0]?.fi || it.p.src || "").replace(/\([^)]*\)/g, "")).split(/[,/;]/).map(x => x.trim());
// "maan" ja "puun" ovat genetiivejä, "minulle" ei ole paikka
const local = it => LOCAL.test(low(it.raw)) && !(it.p?.words.length && bases(it).some(b => fold(it.raw) === b + "n")) && !/^(minu|sinu|häne|mei|tei|hei|kaik)/.test(low(it.raw));
const WHO = set("jumala jeesus herra kristus");
function prep(it) {
  const f = low(it.raw).replace(/(ni|si|nsa|nsä|mme|nne)$/, "").replace(/(lle|ssa|ssä|sta|stä|lta|ltä|lla|llä)(en|an|än)$/, "$1"), base = bases(it);
  const is = s => base.some(b => s.has(b));
  if (!it.p.guessed) return null;
  if (/^koti|^koton/.test(f) && !/(sta|lta)$/.test(f)) return /(ii|in|na|ona|ssa)$/.test(f) ? "pơ" : null;
  if (/(ssa|ssä)$/.test(f)) return "amăng";
  if (base.some(b => fold(f) === b + "ta" || (/nen$/.test(b) && fold(f) === b.slice(0, -3) + "sta")) || f === "lasta") return null; // partitiivi: sairasta, naista
  if (/(sta|stä|lta|ltä)$/.test(f)) return "mơ̆ng";
  if (/(lla|llä)$/.test(f)) return is(TIME) || is(PLACE) ? "amăng" : is(ON) ? "ƀơi" : is(set("tori kauppapaikka")) ? "pơ" : null;
  if (/lle$/.test(f)) return is(ON) ? "ƀơi" : is(PLACE) ? "pơ" : "kơ";
  if (/ehen$/.test(f) || (/een$/.test(f) && base.some(b => /e$/.test(b)))) return null; // genetiivi: miehen, perheen
  if (/([aeiouyäö])\1n$|([aiouyäö])h\2n$|seen$/.test(f)) return is(WHO) ? "kơ" : fold(f) === base[0] + "n" ? null : "pơ";
  return null;
}
// perheesi puolesta → brơi kơ sang anŏ ih
const POST = /^(puolesta|kanssa|edessä|luona|luokse|kautta|takia|vuoksi|tähden|mukaan|läpi|päällä|päälle|alla|vieressä)/;
const HAVE = { minulla: "kâo", sinulla: "ih", hanella: "ñu", meilla: "ƀing gơmơi", teilla: "ƀing gih", heilla: "ƀing gơñu" };

// Mikä sana on: v = verbi, a = adjektiivi, n = nimisana, x = muu (ei siirretä).
const FUNC = set("tänne sinne täältä sieltä ei ja mutta kun jos että nyt tänään huomenna eilen täällä siellä aina vain myös sitten ehkä kaikki paljon vähän usein heti pian joka kanssa jonkin jonkun");
function kindOf(p) {
  const f = fold(p.src), w = p.words[0];
  if (!w || p.src.includes(" ")) return "x";
  if (f in PRON || f in NEG || ASK.has(f) || BREAK.has(f) || f in THIS || FUNC.has(f)) return "x";
  const bs = bases({ p });
  if (bs.some(b => VERBS.has(b)) || /^(olla|nousta|kulkea|juosta|matkustaa|huutaa|tehdä|käydä|peloissaan)/.test(low(w.fi))) return "v";
  if (/^suut[tu]/.test(f) && f !== "suutari") return "v"; // suuttua = hil (vihainen)
  if (bs.some(b => ADJ.has(b)) || ADJ.has(f)) return "a";
  if (bs.some(b => b.includes(" ")) || /^\d/.test(w.fi)) return "x";
  const vForm = b => stems(b).some(s => s[0] === "v" && f.startsWith(s.slice(1)) && fits("v", f.slice(s.length - 1))), nForm = b => stems(b).some(s => s[0] === "n" && f.startsWith(s.slice(1)) && fits("n", f.slice(s.length - 1)));
  if (bs.some(b => /(ttaa|staa|taa|aista|ata|illa|ella|oida|uttaa)$/.test(b) && vForm(b) && !nForm(b))) return "v";
  // Nimisana vain, jos muoto on sanan oma taivutusmuoto.
  const isForm = b => b === f || stems(b).some(s => s[0] === "n" && f.startsWith(s.slice(1)) && fits("n", f.slice(s.length - 1))) || (FORMS[bs[0]] || "").split(" ").some(x => fold(x) === f);
  return bs.some(isForm) || Object.entries(FORMS).some(([b, l]) => bs.includes(fold(b)) && l.split(" ").some(x => fold(x) === f)) ? "n" : "x";
}

const person = raw => {
  const f = low(raw).split(" ")[0];
  if (/^(herään|herätän)$/.test(f)) return "kâo";
  if (/(aat|äät)(ko|kö)?$/.test(f)) return "ih";
  if (/^(turvaan|osaan|puhun|otan|annan)(ko|kö)?$/.test(f)) return "kâo";
  if (/^(teen|syön|juon|vien|tuon|saan|myyn|jään)(ko|kö)?$/.test(f)) return "kâo";
  if (/^(on|oli|onko|oliko)$/.test(f) || /([aeiouyäö])\1n$|[aeiouyäö]h[aeiouyäö]n$/.test(f)) return null;
  if (/mme$/.test(f)) return "ƀing gơmơi";
  if (/tte(ko)?$/.test(f)) return "ƀing gih";
  if (/(nut|nyt|neet|vat|vät)$/.test(f)) return null;
  if (/[aeiouyäö]t(ko|kö)?$/.test(f)) return "ih";
  if (/[^aäeo]t(ko|kö)?$|[aäeoö]t(ko|kö)?$/.test(f) && !/(at|ät)$/.test(f.replace(/[aä][aä]t$/, ""))) return "ih";
  if (/[aeiouyäö]n(ko|kö)?$/.test(f) && !/(maan|mään|taan|tään|daan|dään)$/.test(f)) return "kâo";
  return null;
};

// parts = translate()-palat, short = sana → lyhyt käännös. Palauttaa [{ t, miss }].
export function inOrder(parts, short, question) {
  const items = parts.map(p => ({ p, raw: p.src, f: fold(p.src), t: p.words.length ? short(p.words[0]) : p.src, miss: !p.words.length, k: kindOf(p) }));
  // Samannäköiset sanat: voi (voida / voi), jää (jäädä / jää), näin (nähdä / näin)
  items.forEach((it, i) => {
    const n = items[i + 1], verb = t => { it.t = t; it.k = "v"; it.miss = false; };
    if (it.f === "voi" && items.slice(i + 1, i + 4).some(x => x.k === "v")) verb("dưi");
    if (it.f === "jaa" && i === 0 && n) verb("dŏ");
    if (it.f === "nain" && n && (n.k === "n" || n.k === "a" || n.f in PRON)) { verb("ƀuh"); it.p = { ...it.p, guessed: true }; }
  });
  items.slice(0, -1).forEach(it => { it.t = it.t.replace(/( lĕ| hă| mơ̆)?[?!]$/, ""); }); // kysymyksen merkki vain loppuun
  // poikani (kun en puhuttele häntä) → ană đah rơkơi kâo
  items.forEach(it => { const m = low(it.raw).match(/^poika(ni|si|nsa|mme|nne)$/); if (m && items.length > 1) { it.t = "ană đah rơkơi " + { ni: "kâo", si: "ih", nsa: "ñu", mme: "ƀing gơmơi", nne: "ƀing gih" }[m[1]]; it.k = "x"; it.miss = false; } });
  // isoisäni on vanha → tha
  if (items.some(x => /^(aiti|isa|iso|ukki|mummo|mies|miehe|vaimo|nainen|ihminen|veli|velje|sisko)/.test(x.f))) items.forEach(it => { if (it.f === "vanha") it.t = "tha"; });
  // loi (luoda) ja löi (lyödä) näyttävät samalta ilman pisteitä
  items.forEach(it => { if (/^(loi|loit|loivat)$/.test(low(it.raw))) { it.t = "hrih pơjing"; it.k = "v"; it.miss = false; } });
  // paljonko kala maksaa → hiư̆m lu akan kla lĕ
  if (items[0]?.f === "paljonko") { items[0].t = "hiư̆m lu"; items[0].k = "x"; items[0].miss = false; }
  // olen vihainen sinulle → kâo hil kơ ih
  for (let i = 0; i + 1 < items.length; i++) if (/^(olen|olet|on|olemme|olette|ovat|oli|olin)$/.test(items[i].f)) { const j = [i + 1, i + 2].find(k => items[k]?.f === "vihainen" || items[k]?.f === "vihaisia"); if (j && items.some(x => /^(minulle|sinulle|hanelle|meille|teille|heille)$/.test(x.f))) { items[i] = { ...items[i], t: "hil", k: "v" }; items.splice(j, 1); } }
  // minulla on kolme lasta → hơmâo klâo čô ană
  if (items.some(it => HAVE[it.f] || /^(minulla|sinulla|hanella|meilla|teilla|heilla) /.test(it.f))) items.forEach((it, i) => { if (it.t === "čơđai") it.t = /^(kaksi|kolme|nelja|viisi|kuusi|seitseman|kahdeksan)$/.test(items[i - 1]?.f) ? "čô ană" : "ană"; });
  // haluan kotiin → kiăng nao pơ sang
  for (let i = 1; i < items.length; i++) if (/^kotiin$/.test(items[i].f) && /^halua/.test(items[i - 1].f)) { items[i] = { ...items[i], t: "nao pơ sang", k: "x" }; }
  // vanhempi kuin minä → tha hloh kơ kâo, paras → hiam hloh
  const MORE = { vanhempi: "tha hloh", isompi: "prŏng hloh", suurempi: "prŏng hloh", pienempi: "anet hloh", kovempaa: "kơtang hloh", parempi: "hiam hloh", paras: "hiam hloh", suurin: "prŏng hloh", vahvempi: "kơtang hloh" };
  items.forEach((it, i) => { const w = MORE[it.f]; if (w && !(it.f === "vanhempi" && i === items.length - 1 && i === 0)) { it.t = w; it.k = "x"; it.miss = false; const n = items[i + 1]; if (n?.f === "kuin") { n.t = "kơ"; n.k = "x"; n.miss = false; } } });
  // kuinka monta ihmistä → hơdôm čô mơnuih
  if (/^kuinka( monta| paljon)?$/.test(items[0]?.f)) { const k = items.findIndex(x => /(^| )ihmis/.test(x.f)); if (k > 0 && k <= 2) { items[k].t = "mơnuih"; items[k].k = "n"; items[k].miss = false; items[0].t = "hơdôm čô"; items[0].miss = false; items.splice(1, k - 1); } }
  // lainaa minulle rahaa → brơi kâo čan prăk, kysyn sinulta → tơña kơ ih
  if (items[0] && /^lainaa$/.test(items[0].f) && items[1]?.f === "minulle") { items[0].t = "brơi kâo čan"; items.splice(1, 1); }
  for (let i = 1; i < items.length; i++) { const w = { minulta: "kâo", sinulta: "ih", hanelta: "ñu", meilta: "ƀing gơmơi", teilta: "ƀing gih", heilta: "ƀing gơñu" }[items[i].f]; if (w && /^(kysy|pyyd|pyys|pyyt)/.test(items[i - 1].f)) { items[i].t = "kơ " + w; items[i].p = { ...items[i].p, guessed: false }; items[i].k = "x"; } }
  // juo vettä → mơñum ia bĕ
  const last_ = items.length - 1; if (last_ > 0 && (items[1].k === "n" || last_ === 1) && / bĕ$/.test(items[0].t)) { items[0].t = items[0].t.replace(/ bĕ$/, ""); items.bee = true; }
  // kenen kanssa puhut → ih pơhiăp hăng hlơi lĕ, mistä olet kotoisin → mơ̆ng pă ih rai lĕ
  if (items[0]?.f === "kenen" && items[1]?.f === "kanssa") { items.splice(0, 2); items.withWho = true; }
  if (items[0]?.f === "kenelle" && items.length > 1) { items.splice(0, 1); items.withWho = "kơ hlơi"; }
  if (items[0]?.f === "mista" && items[1]?.k === "n" && /sta$/.test(items[1].f)) { const q = items.splice(0, 2); items.withWho = "mơ̆ng " + q[1].t + " pă"; }
  if (items[0]?.f === "mista" && items.at(-1).f === "kotoisin") { items.pop(); const v = items.find(x => /^(olet|olette|on|ovat)$/.test(x.f)); if (v) { v.t = "rai"; v.k = "v"; v.f = v.f === "olet" ? "tulet" : v.f === "olette" ? "tulette" : "tulee"; v.raw = v.f; } }
  // tuletteko te → ƀing gih rai hă
  for (let i = 0; i + 1 < items.length; i++) if (items[i].k === "v" && /(ko|kö)$/.test(low(items[i].raw)) && SUBJ.has(items[i + 1].f) && !(i > 0 && SUBJ.has(items[i - 1].f)) && !/^(onko|oliko|ovatko)$/.test(items[i].f)) { const [w] = items.splice(i + 1, 1); items.splice(i, 0, w); i++; }
  const mk = (it, t, k) => { it.t = t; it.k = k; it.miss = false; it.p = { ...it.p, guessed: true }; };
  items.forEach((it, i) => {
    const n = items[i + 1];
    if (it.f === "tuuli puhaltaa" && items[i - 1]?.k === "a") { it.t = "angĭn " + items[i - 1].t + " thut"; it.k = "x"; items[i - 1].t = ""; }
    if (it.f === "tuuli" && i <= 1) { it.k = "n"; it.t = "angĭn"; it.miss = false; }
    if (/^miehe(ni|si|nsa)$/.test(it.f)) { it.t = "rơkơi"; it.k = "n"; it.miss = false; it.p = { ...it.p, guessed: true }; if (!it.p.words.length) it.p = { ...it.p, words: [{ fi: "aviomies", jra: "rơkơi" }] }; }
    if (/^turvaan$|^turvaudun$/.test(it.f)) mk(it, "kơnang", "v");
    if (it.f === "uudelleen" && i > 0) { it.t = "dơ̆ng"; it.k = "x"; it.miss = false; }
    if (it.f === "mukaan" && i === 1 && items.length === 2 && /^tul/.test(items[0].f)) { it.t = "hrŏm"; it.k = "x"; it.miss = false; }
    if (it.f === "katso" && n && /^(tata|sita|tuota)$/.test(n.f)) { mk(it, "lăng", "v"); n.t = n.f === "tata" ? "anai" : "anŭn"; n.k = "x"; n.miss = false; }
    if (/^(meilla|heilla|teilla)$/.test(it.f) && items[i - 1] && /^(asu|ol[ie])/.test(items[i - 1].f)) { it.t = "hăng " + { meilla: "ƀing gơmơi", heilla: "ƀing gơñu", teilla: "ƀing gih" }[it.f]; it.k = "x"; it.f = ""; }
    if (/^(tunnen|tunnet|tunnetko|tuntee|tunnemme|tunne)$/.test(it.f) && n && /^(hanet|hanta|sinut|minut|heidat|teidat|meidat|sinua|minua|heita)$/.test(n.f)) { it.t = "thâo krăn"; }
    const put = (t, k = "x") => { it.t = t; it.k = k; it.miss = false; };
    // talossamme ei ole vettä → amăng sang ƀing gơmơi ƀu hơmâo ia ôh
    if (it.f === "ole" && items[i - 1]?.f === "ei" && i > 1 && n && n.k !== "a" && n.k !== "v" && /(ssa|ssä|lla|llä)(ni|si|mme|nne|nsa|nsä)?$/.test(low(items[0].raw)) && !(items[0].f in HAVE)) { it.t = "hơmâo"; if (/^(lapse|isa|aiti|aidi|velje|ihmise|miehe|naise|pojal|tyto)/.test(items[0].f)) items[0].p = { ...items[0].p, guessed: false }; }
    if (/^(alkaa|alkavat|alkoi)$/.test(low(it.raw)) && i > 0) { it.f = it.f + "_"; mk(it, "čơdơ̆ng", "v"); }
    if (it.f === "kastettiin" || (it.f === "kasteelle" && i > 0)) { if (it.f === "kasteelle" && /^(men|mene|menna)/.test(items[i - 1].f)) items[i - 1].t = ""; mk(it, "tŭ baptem", "v"); it.p = { ...it.p, guessed: false }; }
    if (it.f === "sairaiden") { put("ƀing ruă", "n"); it.p = { ...it.p, guessed: false }; }
    if (it.f === "taivaan" && i > 0 && /^(lo|tek)/.test(items[i - 1].f)) put("adai");
    if (it.f === "ylos" && /^nouss/.test(items[i - 1]?.f || "")) put("");
    if (/^armahta|^armahd/.test(it.f) && i > 0) mk(it, "pap", "v");
    if (it.f === "keita" && i === 0 && n) mk(it, "hơtŭk", "v");
    if (/^(halaa|halaan)$/.test(it.f)) mk(it, "kuar", "v");
    if (it.f === "toivon" && i > 0 && /^(anta|anto|minu|sinu|hane|meil|heil)/.test(items[i - 1].f) && items.some(x => /^(anta|anto)/.test(x.f))) put("tơlơi čang rơmang", "x");
    // tuli köyhäksi → jing hĭ ƀun rin
    if (/^(tulla|tulen|tulee|tuli|tulin|tulivat|tulevat)$/.test(it.f) && n && /ksi$/.test(n.f)) mk(it, "jing hĭ", "v");
    if (/^(luo|luokse)$/.test(it.f) && i > 0 && items[i - 1].k === "n") { items[i - 1].t = "pơ " + items[i - 1].t; put(""); }
    if (it.f === "vastaan" && i > 1 && /^(juoks|men|tul)/.test(items[i - 2].f) && /^(hanta|minua|sinua|meita|heita)$/.test(items[i - 1].f)) { items[i - 2].t = (/^juoks/.test(items[i - 2].f) ? "đuaĭ nao" : "nao") + " bưp"; put(""); }
    if (/^(vanhempi|nuorempi)$/.test(it.f) && n && /^(vel|sisar|sisko)/.test(n.f)) { n.t = /^vel/.test(n.f) ? (it.f === "vanhempi" ? "ayŏng" : "adơi") : it.f === "vanhempi" ? "amai" : "adơi"; put(""); }
    if (/^kadonnu(t|tta)$/.test(it.f) && n?.k === "n") put("rơngiă", "a");
    if (/^johannes$/.test(it.f)) put("Yôhan", "n");
    if (/^(veivat|vei|vein)$/.test(it.f)) mk(it, "ba", "v");
    if (/^haudalle$/.test(it.f)) { put("pơ pơsat"); }
    if (/^opetuslapsille(en)?$/.test(it.f)) put("kơ ƀing ding kơna" + (/en$/.test(it.f) ? " ñu" : ""));
    if (it.f === "monta" && it.t === "khul") put("lu");
    if (i === 0 && /^Ơ /.test(it.t) && n?.k === "v") it.t = it.t.slice(2);
    if (/^kateen(sa|i)$|^kateesi$/.test(it.f) && items.slice(0, i).some(x => /^tart/.test(x.f))) { const g = GEN.has(items[i - 1]?.f) && items[i - 1]; if (g) { put(PRON[g.f]); g.t = ""; } else put("ñu"); }
    if (/^elaimet$|^elaimia$/.test(it.f)) put("hlô mơnơ̆ng", "n");
    if (it.f === "aaressa" && i > 0) { const q = items[i - 1]; q.t = "jĕ ƀơi " + (q.f === "tulen" ? "apui" : q.t); q.k = "x"; q.miss = false; put(""); }
    if (it.f === "jo" && items.slice(i).concat(items.slice(0, i)).some(x => /(nut|nyt|neet)$/.test(x.f))) put("");
    if (/^viivy(n|t|mme|tte)$|^viipy/.test(it.f)) mk(it, "dŏ", "v");
    if (it.f === "olkoon" && i > 0) put("dŏ", "v");
    if (it.f === "joka" && n && /^paika(sta|ssa|lla)$/.test(n.f)) { put("djŏp anih"); n.t = ""; n.miss = false; n.k = "x"; n.p = { ...n.p, guessed: false }; }
    if (it.f === "metsasta") put("mơ̆ng glai");
    if (it.f === "onnelliseksi") put("mơyŭn mơak");
    if (it.f === "kuin" && items.some(x => x.f in MORE)) put("kơ");
    if (/^halas|^halaam|^halaat/.test(it.f)) mk(it, "kuar", "v");
    if (it.f === "vaan") put("samơ̆");
    if (/^(luota|luotan|luotat|luotamme|luottakaa)$/.test(it.f) && n && /^(rahaan|ihmisiin|haneen|sinuun|herraan|jumalaan)$/.test(n.f)) { it.t = "kơnang kơ"; n.p = { ...n.p, guessed: false }; n.t = n.t.replace(/^(pơ|kơ) /, ""); if (/^(haneen|sinuun)$/.test(n.f)) n.t = n.f === "haneen" ? "ñu" : "ih"; }
    if (it.f === "ensi" && n?.f === "kuussa") { put("amăng blan pơanăp"); n.t = ""; n.miss = false; n.k = "x"; n.p = { ...n.p, guessed: false }; }
    if (/^tanssi(mme|n|t|vat)$/.test(it.f)) mk(it, "suang", "v");
    if (it.f === "lahjaksi") put("gơnam brơi");
    if (/^(laita|pida)$/.test(it.f) && i === 0) items.bee = true;
    if (/^(sinuun|minuun|haneen)$/.test(it.f) && n && /^sattu/.test(n.f)) put({ sinuun: "ih", minuun: "kâo", haneen: "ñu" }[it.f]);
    if (it.f === "puhtaalla" && n?.f === "vedella") { put("hăng ia rơgoh"); n.t = ""; n.miss = false; n.k = "x"; n.p = { ...n.p, guessed: false }; }
    if (/^(toi|toin|toivat|toimme)$/.test(it.f)) mk(it, "ba rai", "v");
    if (/^(kadestani|kadestasi)$/.test(it.f)) put("tơngan " + (it.f === "kadestani" ? "kâo" : "ih"));
    if (it.f === "paasta" && n?.f === "irti") { mk(it, "lui", "v"); n.t = ""; n.miss = false; n.k = "x"; }
    if (it.f === "katso" && n && /^(ylos|alas|tuonne|tanne)$/.test(n.f)) mk(it, "lăng", "v");
    if (/^Mơta/.test(it.t)) it.t = "m" + it.t.slice(1);
    if (it.f === "on" && i === 1 && n?.f === "paljon" && items.length === 3 && items[0].k === "n") { const o = items[0].t; items[0].t = "hơmâo lu"; items[0].k = "x"; items[0].p = { ...items[0].p, guessed: false }; put(o); n.t = ""; }
    if (it.f === "rikki") put("răm", "a");
    if (/^(kenka|kengat|kenkani|kenkasi|kenkansa|kenkia)$/.test(it.f)) { put("tơkhŏ", "n"); it.p = { ...it.p, guessed: true, words: it.p.words.length ? it.p.words : [{ fi: "kenkä", jra: "tơkhŏ" }] }; }
    if (/^matka(ni|mme)?$/.test(it.f)) put("jơlan", "n");
    if (/^(toisiaan|toisiamme|toisianne|toisiansa|toisensa)$/.test(it.f)) put("tơdruă");
    if (/^lapsiaan$/.test(it.f)) put("ană bă");
    if (it.f === "koyhille") put("kơ ƀing ƀun rin");
    if (it.f === "maata" && /^(hallits|omist|ostan|myyn|vilje|siun)/.test(items[i - 1]?.f || "")) put("lŏn tơnah");
    if (it.f === "tuo" && i === 1 && n && items[0].k !== "v" && n.k === "n" && !/^(on|oli)$/.test(n.f)) mk(it, "ba rai", "v");
    if (it.f === "paasta" && i > 1 && i === items.length - 1) put("tơdơi kơ anŭn");
    if (/^osannut$/.test(it.f)) mk(it, "thâo", "v");
    if (it.f === "tulvii") mk(it, "blai", "v");
    if (/^(teemme|teen|tee|tekee|teki|tekivat)$/.test(it.f) && n?.f === "tulen") { n.t = "apui"; n.k = "n"; n.miss = false; }
    if (it.f === "suoraan") { it.t = "tơpă"; it.k = "x"; it.miss = false; }
    if (/^(vasen|oikea)$/.test(it.f) && n && /^(kasi|jalka|silma|korva|puoli)/.test(n.f)) { it.t = it.f === "vasen" ? "ieo" : "hơnuă"; it.k = "a"; n.k = "n"; }
    if (/^(hinta|hinnat)$/.test(items[0].f) && /^korkea/.test(it.f)) { it.t = "yom"; it.miss = false; }
    if (/^(hae|haen|haemme|hakee|haki|hain)$/.test(it.f)) mk(it, "nao mă", "v");
    if (/^(heraan|heraat|heraatko|heraamme)$/.test(it.f)) mk(it, "mơdưh", "v");
    // pidän sinusta → khăp kơ ih
    if (/^(pidan|pidat|pidatko|pidamme|pidatte|pitaa|pitavat|pida)$/.test(it.f) && n && /(sta|stä)$/.test(low(n.raw))) { mk(it, "khăp kơ", "v"); const pr = { minusta: "kâo", sinusta: "ih", hanesta: "ñu", meista: "ƀing gơmơi", teista: "ƀing gih", heista: "ƀing gơñu", siita: "anŭn" }[n.f]; if (pr) { n.t = pr; n.k = "x"; n.miss = false; } n.p = { ...n.p, guessed: false }; if (n.f === "kalasta") { n.t = "akan"; n.k = "n"; } }
    if (/^(pidan|en|et|emme|ei)$/.test(it.f) && n && /^pida$/.test(n.f) && items[i + 2]?.f === "siita") mk(n, "khăp kơ", "v");
    if (it.f === "jotain" && i === items.length - 1) { it.t = "hơget"; it.k = "x"; it.miss = false; }
    if (it.f === "ristilla") { it.t = "ƀơi kơyâo bơrơkal"; it.k = "x"; }
    if (it.f === "ole" && items[i - 1]?.f === "ei" && i === 1 && n && i + 2 === items.length && !/^(taalla|siella|kotona)$/.test(n.f) && n.k !== "a") it.t = "hơmâo";
    if (/^(nousi|nousen|nousee|nousivat|nousimme)$/.test(it.f) && n && /(vuorelle|veneeseen|laivaan|katolle|puuhun)$/.test(n.f)) it.t = "đĭ";
  });
  // talo palaa → apui ƀơ̆ng sang
  if (items.length === 2 && items[1].f === "palaa" && /^(talo|metsa|puu|kirkko|kyla|pelto)$/.test(items[0].f)) return [{ t: "apui ƀơ̆ng" }, { t: items[0].t }];
  if (items[0]?.f === "joka" && items[1]?.k === "v") { items[0].t = "hlơi pô"; }
  const pair = (a, b, t, k = "v") => { for (let i = 0; i + 1 < items.length; i++) if (a.test(items[i].f) && b.test(items[i + 1].f)) { items[i] = { ...items[i], t, k, miss: false }; items.splice(i + 1, 1); } };
  // kello kymmenen → pluh mông, kello on viisi → rơma mông
  { const k = items.findIndex(x => x.f === "kello"); if (k >= 0) { const q = /^on$/.test(items[k + 1]?.f) ? k + 2 : k + 1, nu = items[q]; if (nu && !nu.miss && /^(yksi|kaksi|kolme|nelja|viisi|kuusi|seitseman|kahdeksan|yhdeksan|kymmenen|yksitoista|kaksitoista)$/.test(nu.f)) { nu.t += " mông"; nu.k = "x"; items.splice(k, q - k); } } }
  pair(/^(olen|olemme|olet|olette|on|ovat)$/, /^perilla$/, "truh laih"); pair(/^myohaan$/, /^illalla$/, "amăng klăm", "x"); pair(/^(tulen|tulet|tulee|tulemme|tulevat|tule|tuli|tulivat|tulin)$/, /^takaisin$/, "wơ̆t glaĭ"); pair(/^(kavi|kay|kavivat|kayn|kavin)$/, /^luonani$/, "čuă kâo"); pair(/^maistu/, /^hyvalta$/, "jing jơma̱n"); pair(/^mihin$/, /^aikaan/, "hơbĭn", "x"); pair(/^(olen|olet|on|olemme|olette|ovat)$/, /^naimisissa$/, "hơmâo sang anŏ laih"); pair(/^jotain$/, /^syotavaa$/, "gơnam ƀơ̆ng", "n");
  if (/^(mina )?olen pahoillani$/.test(items.map(x => x.f).join(" "))) return [{ t: "rơkâo pap mơñai" }];
  if (items.length === 2 && items[0].f === "minua" && /^pelottaa$/.test(items[1].f)) return [{ t: "kâo huĭ" }];
  if (items[0]?.f === "tuo" && /^(minulle|hanelle|meille|heille)$/.test(items[1]?.f)) items[0] = { ...items[0], t: "ba rai", k: "v", miss: false, p: { ...items[0].p, guessed: true } };
  items.forEach((it, i) => {
    if (it.f === "herata" && items[i + 1] && /^(minut|hanet|meidat|heidat|lapset|lapsi)$/.test(items[i + 1].f)) { it.t = "pơmơdưh"; it.k = "v"; it.miss = false; it.p = { ...it.p, guessed: true }; }
    if (/^paluu(taan|ta)$/.test(it.f)) { it.t = "wơ̆t glaĭ"; it.k = "x"; it.miss = false; }
    if (it.f === "muille") { it.t = "kơ mơnuih pơkŏn"; it.k = "x"; it.miss = false; }
  });
  items.slice(0, -1).forEach((it, i) => { if (/^(minua|sinua|hanta|meita|teita|heita)$/.test(items[i + 1].f)) it.t = it.t.replace(/( hĭ)? ôh$/, ""); }); // ôh vasta lauseen loppuun
  items.forEach((it, i) => {
    const pr = items[i - 1], n = items[i + 1], set_ = (t, k = "x") => { it.t = t; it.k = k; it.miss = false; };
    if (it.f === "hanta") { it.t = "ñu"; it.k = "x"; it.miss = false; }
    // että: tiedän että = kâo thâo …, haluan että = kiăng kơ …, rukoilen että = iâu laĭ kiăng kơ …
    if (it.f === "etta" && pr) { set_(/^(halua|tahdo)/.test(pr.f) ? "kơ" : /^(rukoil|toivo|pyyd|pyys)/.test(pr.f) ? "kiăng kơ" : ""); if (/^usko/.test(pr.f)) pr.t = "đaŏ"; }
    if (/^hơmâo wăn$/.test(it.t) && items.some(x => HAVE[x.f] || / on$/.test(x.f))) it.t = "wăn";
    if (it.f === "pitaa" && pr && GEN.has(pr.f)) set_("khŏm", "v");
    if (/^sisaan$/.test(it.f) && pr && /^(tul|men)/.test(pr.f)) { pr.t = /^tul/.test(pr.f) ? "mŭt rai" : "mŭt nao"; set_(""); }
    if (it.f === "kauniisti") set_("hiam");
    const tens = { kymmenen: "pluh", kaksikymmenta: "duapluh", kolmekymmenta: "klâopluh", neljakymmenta: "pă̱pluh", viisikymmenta: "rơmapluh", kuusikymmenta: "nămpluh", seitsemankymmenta: "tơjuhpluh", kahdeksankymmenta: "sapănpluh", yhdeksankymmenta: "duapănpluh" }[it.f];
    if (tens && !/ mông$/.test(it.t)) set_(tens);
  });
  // olen kolmekymmentä vuotta vanha, hän täyttää kymmenen vuotta → hơmâo … thŭn laih
  const yr = items.findIndex(x => x.f === "vuotta");
  if (yr > 1) { const v = items.findIndex(x => /^(olen|olet|on|olemme|olette|ovat|tayttaa|taytan|taytat)$/.test(x.f)), old = items[yr + 1]?.f === "vanha"; if (v >= 0 && v < yr && (old || /^tayt/.test(items[v].f))) { items[v].t = "hơmâo"; items[v].k = "v"; if (/^(olen|olet|on|olemme|olette|ovat)$/.test(items[v].f)) items[v].f = items[v].f + "_"; if (old) items.splice(yr + 1, 1); items.splice(yr + 1, 0, { ...items[yr], t: "laih", k: "x", f: "", raw: "", p: { src: "", words: [] } }); } }
  for (let i = items.length - 1; i >= 0; i--) if (!items[i].t && !items[i].miss) items.splice(i, 1);
  if (question) items.forEach(it => { it.t = it.t.replace(/ bĕ$/, ""); });
  // oma lapsi = ană, lapsi yleensä = čơđai
  items.forEach((it, i) => { if (it.t === "čơđai" && (/^(laps|last).+(ni|si|nsa|mme|nne)$|^lastaan$/.test(low(it.raw)) || GEN.has(items[i - 1]?.f))) it.t = "ană"; });
  // mene kotiisi → pơ sang ih
  items.forEach(it => { const m = low(it.raw).match(/^kotii(ni|si|nsa|mme|nne)$/); if (m) { it.t = "pơ sang " + { ni: "kâo", si: "ih", nsa: "ñu", mme: "ƀing gơmơi", nne: "ƀing gih" }[m[1]]; it.k = "x"; it.miss = false; } });
  if (items.some(it => HAVE[it.f] || /^(minulla|sinulla|hanella|meilla|teilla|heilla) /.test(it.f))) items.forEach(it => { if (/^aika(a)?$/.test(it.f)) { it.t = "wăn"; it.miss = false; } }); // minulla on aikaa = hơmâo wăn
  // en ole vielä syönyt → kâo aka ƀu ƀơ̆ng ôh
  items.forEach((it, i) => { if (it.f in NEG && /^(ole viela|viela ole)$/.test(items.slice(i + 1, i + 3).map(x => x.f).join(" ")) && items[i + 3]?.k === "v") { it.aka = true; items.splice(i + 1, 2); } });
  // Verbissä on jo sama sana: leipoa leipää = ŏm ƀañ tơpŭng, salata asia = pơdŏp tơlơi
  for (let i = items.length - 1; i > 0; i--) if (items[i].k === "n" && items[i - 1].k === "v" && !items[i].miss && items[i - 1].t.endsWith(" " + items[i].t)) items.splice(i, 1);
  // Kiinteät parit: teen työtä = mă bruă, sataa vettä = hơjan, anna meille anteeksi = pap brơi kơ ƀing gơmơi
  const has = (it, b) => it.p.words[0] && bases(it).includes(b);
  // mitä (sinulle) kuuluu? = ih hiam drơi jan mơ̆? (voitko hyvin), voin hyvin = kâo dŏ hiam drơi jan
  const ask = items.map(x => x.f).join(" ").match(/^mita( sinulle| teille)? kuuluu$/);
  if (/^miten menee$/.test(items.map(x => x.f).join(" "))) return [{ t: "ih hiam drơi jan mơ̆" }];
  if (ask) return [{ t: (ask[1] === " teille" ? "ƀing gih" : "ih") + " hiam drơi jan mơ̆" }];
  if (items[0]?.f === "minulla on" && items.length === 2 && items[1].k === "a") items[0].t = "kâo";
  for (let i = 0; i < items.length; i++) {
    const it = items[i], n = items[i + 1];
    if (/^(voin|voit|voitko|voi|voimme|voitte|voiko)$/.test(it.f) && n?.f === "hyvin") { it.t = "dŏ hiam drơi jan"; it.k = "v"; it.miss = false; it.p = { ...it.p, guessed: true }; items.splice(i + 1, 1); continue; }
    if (it.t !== "pơmơdưh" && has(it, "herata") && n && /^(aikaisin|varhain)/.test(n.f)) it.t = "mơdưh";
    // siunatkoon Jumala sinua → rơkâo Ơi Adai bơni hiam kơ ih
    if (i === 0 && /(koon|koot)$/.test(it.f) && n && (n.k === "n" || /^(jumala|herra|jeesus)$/.test(n.f))) { it.k = "x"; if (/^bơni hiam$/.test(it.t)) it.t = "bơni hiam kơ"; items.splice(0, 2, { ...n, k: "x", t: "rơkâo " + n.t }, it); }
    // tämä on sinun → anai jing anŏ ih
    if (GEN.has(it.f) && !n && i > 0) { it.t = "anŏ " + PRON[it.f]; }
    const go = (t, n = 1) => { it.t = t; it.miss = false; it.k = "v"; items.splice(i + 1, n); };
    if (it.f === "tuli" && i > 0 && ["x", "n"].includes(items[i - 1].k) && !(items[i - 1].f in THIS)) { it.t = "rai"; it.k = "v"; }
    if (n && has(it, "nousta ylos") && n.f === "kuolleista") go("hơdip glaĭ mơ̆ng mơnuih djai");
    if (n && it.k === "v" && has(it, "menna") && n.f === "naimisiin") go("pơdŏ rơkơi bơnai");
    if (n && has(it, "aurinko") && n.f === "paistaa") { n.t = "pơčrang"; n.k = "v"; }
    // ovi on auki → bah amăng pŏk hĭ, ovi on kiinni → krư̆ hĭ
    if (/^(auki|lukossa|kiinni)$/.test(it.f) && /^(on|oli|ovat)$/.test(items[i - 1]?.f)) { items[i - 1].t = it.f === "auki" ? "pŏk hĭ" : it.f === "lukossa" ? "krư̆ kăl hĭ" : "krư̆ hĭ"; items[i - 1].k = "x"; items.splice(i, 1); i--; continue; }
    if (it.f === "ennen" && n && ["n", "a"].includes(n.k)) it.t = "hlâo kơ";
    if (it.k === "v" && has(it, "saada") && n?.k === "v" && /[aä]$/.test(low(n.raw))) it.t = "dưi";
    // vanha ihminen = tha, vanha tavara = hơđăp
    if (it.k === "a" && has(it, "vanha") && (n?.k === "n" && /^(mies|mieh|nai|ihmi|aiti|isa|iso)/.test(n.f) || items.some(x => SUBJ.has(x.f)) || /^(olen|olet|olemme|olette)$/.test(items[i - 1]?.f))) it.t = "tha";
    if (it.k === "v" && has(it, "tehda") && n && /^(tyota|toita)$/.test(n.f)) { it.t = "mă bruă"; items.splice(i + 1, 1); }
    if (/^(sataa|satoi|satanut)$/.test(it.f) && n?.f === "vetta") items.splice(i + 1, 1);
    const sorry = it.k === "v" && has(it, "antaa") ? items.findIndex((x, j) => j > i && j < i + 4 && x.f === "anteeksi") : -1;
    if (sorry > 0) { it.t = "pap brơi"; items.splice(sorry, 1); }
    // liian kallis → yom đơi, hyvin iso → prŏng biă mă; nuku hyvin → pĭt hiam
    if (/^(liian|hyvin|erittain|todella|tosi)$/.test(it.f) && n?.k === "a") { items[i] = n; items[i + 1] = { ...it, k: "x", miss: false, t: it.f === "liian" ? "đơi" : "biă mă" }; i++; }
    else if (/^(hyvin|liian)$/.test(it.f) && n && /^(on|ovat|olen|olet|oli|olivat|olemme|olette)$/.test(items[i - 1]?.f)) { items[i] = n; items[i + 1] = { ...it, k: "x", miss: false, t: it.f === "liian" ? "đơi" : "biă mă" }; i++; }
    else if (it.f === "hyvin" && items[i - 1]?.k === "v") { it.t = "hiam"; it.miss = false; }
  }
  const out = [];
  let clause = [];
  const flush = last => { out.push(...oneClause(clause, last)); clause = []; };
  for (const it of items) {
    if (BREAK.has(it.f) && clause.some(x => x.k === "v")) { flush(false); out.push(it); } else clause.push(it);
  }
  flush(question && !items.withWho);
  if (items.withWho) out.push({ t: items.withWho === true ? "hăng hlơi" : items.withWho }, { t: "lĕ" });
  // lepää ja juo vettä → yksi bĕ lopussa
  if (items[0]?.f === "lepaa" && out.filter(x => /(^| )bĕ$/.test(x.t)).length > 1) { out.forEach((x, i) => { out[i] = { ...x, t: x.t.replace(/(^| )bĕ$/, "") }; }); for (let i = out.length - 1; i >= 0; i--) if (!out[i].t && !out[i].miss) out.splice(i, 1); items.bee = true; }
  if (items.bee && !out.some(x => /(^| )bĕ$/.test(x.t))) out.push({ t: "bĕ" });
  // uskoa ilman kohdetta: đaŏ kơnang kơ → đaŏ
  for (let i = 0; i < out.length; i++) if (/^đaŏ kơnang kơ$/.test(out[i].t) && (!out[i + 1] || /^(ôh|hă|bĕ|laih)$/.test(out[i + 1].t))) out[i] = { ...out[i], t: "đaŏ" };
  if (items.length <= 4 && items.some(x => /^ƀu \S|^anăm /.test(x.t)) && !out.some(x => /(^| )ôh$/.test(x.t))) out.push({ t: "ôh" });
  return out;
}
function oneClause(c, question) {
  let tail = [], hasSubj = false, neg = false, lastWho = null;
  let res = [];
  const ask = c.length > 1 && ASK.has(c[0].f.split(" ")[0]);
  // minulla on / onko sinulla / minulla ei ole → kâo hơmâo / ih hơmâo … hă / kâo ƀu hơmâo … ôh
  const own = c.findIndex(x => HAVE[x.f]), near = own < 0 ? "" : [c[own - 1]?.f, c[own + 1]?.f, c[own + 2]?.f].join(" ");
  const have = own >= 0 && near.match(/\b(onko|eiko|ei ole|ei|on|oli)\b/);
  if (have) {
    const no = /^ei/.test(have[1]), feel = !no && c.length - own === 3 && c.at(-1).k === "a"; // minulla on kylmä → kâo rơŏt
    c = c.filter((x, i) => i < own - 1 || i > own + 2 || !/^(onko|eiko|ei|ole|on|oli|ollut)$/.test(x.f)).flatMap(x => (HAVE[x.f] ? [{ t: HAVE[x.f], k: "x", f: "", raw: "" }, { t: feel ? "" : no ? "ƀu hơmâo" : "hơmâo", k: "x", f: "", raw: "" }] : [x]));
    hasSubj = true; neg = no; if (no) tail = ["ôh"]; if (/ko$/.test(have[1])) tail.push("hă");
  }
  for (let i = 0; i < c.length; i++) {
    const it = c[i], next = c[i + 1];
    if (SUBJ.has(it.f) || (it.k === "n" && !local(it) && !res.some(x => x.k === "v"))) hasSubj = true;
    // kieltosana: en tule → kâo ƀu rai ôh
    if (it.f in NEG && c.length > 1) {
      if (NEG[it.f] && !res.some(x => x.t === NEG[it.f] || PRON[x.f] === NEG[it.f])) res.push({ t: NEG[it.f] });
      if (!res.some(x => /^ƀu /.test(x.t))) res.push({ t: it.aka ? "aka ƀu" : "ƀu" });
      neg = hasSubj = true; tail = ["ôh"];
      continue;
    }
    if (it.f === "ala" || it.f === "alkaa") { if (c.length > 1) { res.push({ t: "anăm" }); tail = ["ôh"]; neg = hasSubj = true; continue; } }
    // meidän syntiemme tähden → yuakơ tơlơi soh ta
    if (GEN.has(it.f) && next?.k === "n" && c[i + 2] && POST.test(low(c[i + 2].raw)) && !c[i + 2].miss) { res.push(c[i + 2], next, { t: PRON[it.f] }); i += 2; continue; }
    // kenen talo → sang hlơi
    if (it.f === "kenen" && next?.k === "n") { res.push(next, { t: "hlơi" }); i++; continue; }
    // talossa on kolme huonetta → amăng sang hơmâo klâo adŭ
    if (/^(on|oli)$/.test(it.f) && i === 1 && c[0].k === "n" && local(c[0]) && next) { if (next.k === "a" && i + 2 === c.length) continue; res.push({ ...it, k: "v", t: "hơmâo" }); continue; }
    // talon edessä on puu → … hơmâo kơyâo
    if (/^(on|oli)$/.test(it.f) && i > 0 && c[i - 1] && /^(edessa|vieressa|alla|paalla|luona|takana)$/.test(c[i - 1].f) && next?.k === "n") { res.push({ ...it, k: "v", t: "hơmâo" }); continue; }
    const post = next && POST.test(low(next.raw)) && !next.miss;
    if (post && (GEN.has(it.f) || (it.k === "n" && !/(ni|si|mme|nne)$/.test(low(next.raw))))) { res.push(next, ...(GEN.has(it.f) ? [{ t: PRON[it.f] }] : noun(it, false))); i++; continue; }
    if (POST.test(low(it.raw)) && !it.miss && /(ni|si|mme|nne)$/.test(low(it.raw))) { res.push(it, { t: { ni: "kâo", si: "ih", mme: "ƀing gơmơi", nne: "ƀing gih" }[low(it.raw).match(/(ni|si|mme|nne)$/)[1]] }); continue; }
    // minun taloni → sang kâo
    if (GEN.has(it.f) && next && next.k === "n") { res.push(...lead(next), next, ...(next.t.endsWith(" " + PRON[it.f]) ? [] : [{ t: PRON[it.f] }])); hasSubj ||= !local(next); i++; continue; }
    // tämä talo → sang anai
    if (it.f in THIS && next && (next.k === "n" || (next.k === "a" && c[i + 2]?.k === "n"))) {
      if (next.k === "a") { res.push(...lead(c[i + 2]), c[i + 2], next, { t: THIS[it.f] }); hasSubj ||= !local(c[i + 2]); i += 2; } else { res.push(...lead(next), next, { t: THIS[it.f] }); hasSubj ||= !local(next); i++; }
      continue;
    }
    // iso talo → sang prŏng
    if (it.k === "a" && next?.k === "n") { res.push(...lead(next), next, it, ...noun(next, false).slice(1)); hasSubj ||= !local(next); i++; continue; }
    // Jumalan poika → ană Ơi Adai
    if (it.k === "n" && next?.k === "n" && it.p.guessed && /n$/.test(it.f) && !local(it) && !local(next)) { res.push(next, ...noun(it, false)); hasSubj = true; i++; continue; }
    if (it.k === "n") { res.push(...noun(it)); continue; }
    if (it.k === "v") {
      const first = !res.some(x => x.k === "v");
      const again = !first && !neg && it.p.guessed && person(it.raw);
      if (again && again !== lastWho && res.at(-1)?.t !== again) res.push({ t: again });
      lastWho = again || lastWho;
      if (first && !hasSubj && !neg) {
        // lähdetään, rukoilkaamme → ƀing ta … bĕ
        if (i === 0 && /(kaamme|käämme|[dtlrn]aan|[dtlrn]ään)$/.test(low(it.raw)) && it.p.guessed && !(/(aan|ään)$/.test(low(it.raw)) && bases(it).some(b => /[aou]ta$/.test(b)))) { res.push({ t: "ƀing ta" }, it); tail = ["bĕ"]; hasSubj = true; continue; }
        // avaan, leikkaan, pelkään: minä-muoto, vaikka lopussa on pitkä vokaali
        if (i === 0 && it.p.guessed && /[a-zäö](kaa|kää)$/.test(low(it.raw)) && !bases(it).some(b => /(kaa|kata)$/.test(b))) { res.push(it); tail = ["bĕ"]; continue; }
        const who = /(aan|ään)(ko|kö)?$/.test(low(it.raw)) && bases(it).some(b => /[aou]ta$/.test(b)) ? "kâo" : person(it.raw), isBase = it.p.words.length && !it.p.guessed;
        if (who && !isBase) { res.push({ t: who }); hasSubj = true; lastWho = who; }
        else if (i === 0 && !isBase && (/^(lepää|laita|halaa|herää|avaa|vastaa|leikkaa|lainaa|korjaa)$/.test(low(it.raw)) || !/(ko|kö|i|nut|nyt|vat|vät|ella|ellä|illa|illä|oida|öidä|[^v]aa|ää|ea|eä|ia|iä|ua|yä|oa)$/.test(low(it.raw))) && !/^(on|oli)$/.test(it.f)) { if (!/^kiitos/.test(it.f)) tail = ["bĕ"]; }
      }
      if (first && /(ko|kö)$/.test(low(it.raw)) && !ask && !neg) tail.push("hă");
      const done = /^(olenko|oletko|onko|olemmeko|oletteko|ovatko|olen|olet|on|olemme|olette|ovat|ole|oli|olivat)$/.test(it.f) && c.slice(i + 1, i + 4).some(x => x.k === "v" && /(nut|nyt|neet|lut|lyt|leet|ssut|ssyt|sseet|rrut)$/.test(low(x.raw)));
      if (done) { if (!neg) { if (next && SUBJ.has(next.f) && !hasSubj) { res.push(next); hasSubj = true; c.splice(i + 1, 1); } res.push({ ...it, k: "x", t: "hơmâo" }); tail.splice(tail.includes("hă") ? tail.indexOf("hă") : tail.length, 0, "laih"); } continue; }
      // olla + paikka → dŏ
      if (/^(olen|olet|on|olemme|olette|ovat|oli|olin|olit|olimme|olitte|olivat|ole|olenko|oletko|onko|ovatko)$/.test(it.f) && (c.slice(0, i).some(x => x.f === "missa") || (next && ((next.k !== "a" && local(next) && !/(sta|stä)$/.test(low(next.raw))) || c.slice(i + 1).some(x => /^kanssa/.test(x.f)) || /^(täällä|siellä|tässä|missä)/.test(low(next.raw)))))) { res.push({ ...it, t: "dŏ" }); continue; }
    }
    // kiitän Jumalaa → kâo bơni kơ Ơi Adai
    res.push(/^(bơni( hơơč)?|khăp kiăng)$/.test(it.t) && next && (next.k === "n" || next.f in PRON) ? { ...it, t: it.t + " kơ" } : it);
  }
  if (ask && !tail.includes("lĕ")) tail.push("lĕ");
  else if (question && !tail.includes("hă") && res.some(x => x.k === "v")) tail.push("hă");
  res = res.filter(x => x.t);
  for (let i = 1; i < res.length; i++) if (/ kơ$/.test(res[i - 1].t) && /^kơ( |$)/.test(res[i].t)) res[i] = { ...res[i], t: res[i].t.replace(/^kơ ?/, "") };
  res = res.filter(x => x.t);
  return [...res, ...tail.filter(t => !res.length || res.at(-1).t.split(" ").at(-1) !== t).map(t => ({ t }))];
}
// äitini → amĭ kâo (omistusliite)
const lead = it => { const t = it.p && prep(it); return t ? [{ t }] : []; };
function noun(it, withPrep = true) {
  const m = low(it.raw).match(/(ni|si|mme|nne|nsa|nsä)$/), base = it.p.words[0] && fold(it.p.words[0].fi);
  const own = m && it.t !== "tơdruă" && it.p.guessed && base !== it.f ? { ni: "kâo", si: "ih", mme: "ƀing gơmơi", nne: "ƀing gih", nsa: "ñu", "nsä": "ñu" }[m[1]] : null;
  return [...(withPrep ? lead(it) : []), it, ...(own ? [{ t: own }] : [])];
}
