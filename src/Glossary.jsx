import { useEffect, useMemo, useRef, useState } from "react";
import { WORDS, TOPIC_LIST, TOPIC_COUNT, BY_ALPHA, LETTERS, search } from "./glossary.js";
import "./sanasto.css";

const STEP = 60;
const other = d => (d === "j" ? "f" : "j");

// Puhelimen muisti voi olla estetty (esim. yksityinen selaus), joten virheet ohitetaan.
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ei tallennu */ } };

const ICONS = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  topics: <path d="M4 6h16M4 12h16M4 18h10" />,
  star: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  back: <path d="M14.5 5.5 8 12l6.5 6.5" />,
};
const Icon = ({ n }) => <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>;

// Näkymä luetaan osoitteesta, jotta linkit ja puhelimen paluupainike toimivat.
function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const topic = TOPIC_LIST.includes(p.get("aihe")) ? p.get("aihe") : "";
  const view = p.get("nakyma");
  return {
    tab: topic || view === "aiheet" ? "topics" : view === "tallennetut" ? "saved" : "search",
    topic, q: p.get("q") || "",
    dir: p.get("suunta") === "fi" ? "f" : p.get("suunta") === "jrai" ? "j" : load("sanasto-suunta", "j") === "f" ? "f" : "j",
  };
}
function toUrl({ tab, topic, q, dir }) {
  const p = new URLSearchParams();
  if (tab === "topics" && !topic) p.set("nakyma", "aiheet");
  if (tab === "saved") p.set("nakyma", "tallennetut");
  if (topic) p.set("aihe", topic);
  if (q.trim()) p.set("q", q.trim());
  p.set("suunta", dir === "f" ? "fi" : "jrai");
  return "/sanasto?" + p;
}

function Row({ w, dir, saved, onOpen, onSave }) {
  const jra = <span className={"jra " + (dir === "j" ? "a" : "b")} lang="jra">{w.jra}</span>;
  const fi = <span className={dir === "f" ? "a" : "b"}>{w.fi}</span>;
  return (
    <li className="row">
      <button className="open" onClick={() => onOpen(w)}>{dir === "j" ? <>{jra}{fi}</> : <>{fi}{jra}</>}</button>
      <button className="star" aria-pressed={saved} aria-label={`Tallenna: ${w.fi}`} onClick={() => onSave(w)}><Icon n="star" /></button>
    </li>
  );
}

// Piirtää listaa sitä mukaa kun sitä vieritetään, jotta vanhakin puhelin jaksaa.
function List({ items, ...rest }) {
  const [n, setN] = useState(STEP);
  const end = useRef(null);
  useEffect(() => { setN(STEP); }, [items]);
  useEffect(() => {
    if (!end.current) return;
    const io = new IntersectionObserver(es => es[0].isIntersecting && setN(x => x + STEP), { rootMargin: "800px" });
    io.observe(end.current);
    return () => io.disconnect();
  }, [items, n]);
  return (
    <>
      <ul>{items.slice(0, n).map(w => <Row key={w.id} w={w} saved={rest.savedIds.has(w.id)} dir={rest.dir} onOpen={rest.onOpen} onSave={rest.onSave} />)}</ul>
      {n < items.length && <div ref={end} style={{ height: 1 }} />}
    </>
  );
}

function Sheet({ w, dir, saved, onSave, onClose }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  const [voice, setVoice] = useState(null);
  useEffect(() => { ref.current.showModal(); }, []);
  useEffect(() => {
    const s = window.speechSynthesis;
    if (!s) return;
    const pick = () => setVoice(s.getVoices().find(v => /^fi/i.test(v.lang)) || null);
    pick();
    s.addEventListener?.("voiceschanged", pick);
    return () => { s.removeEventListener?.("voiceschanged", pick); s.cancel(); };
  }, []);
  const text = `${w.jra} = ${w.fi}`;
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ei lupaa */ } };
  const speak = () => { const u = new SpeechSynthesisUtterance(w.fi.replace(/\([^)]*\)/g, "")); u.voice = voice; u.lang = voice.lang; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); };
  const big = t => "big" + (t.length > 32 ? " long" : "");
  const jra = <div key="j"><p className="lang">jarai</p><p className={big(w.jra) + " jra"} lang="jra">{w.jra}</p></div>;
  const fi = <div key="f"><p className="lang">suomi</p><p className={big(w.fi)}>{w.fi}</p></div>;
  return (
    <dialog ref={ref} aria-label={text} onClose={onClose} onClick={e => e.target === ref.current && ref.current.close()}>
      <div className="sheet">
        <div className="bar"><span>{w.topic}</span><button aria-label="Sulje" onClick={() => ref.current.close()}><Icon n="close" /></button></div>
        {dir === "j" ? [jra, fi] : [fi, jra]}
        <div className="acts">
          <button className="btn" onClick={() => onSave(w)}>{saved ? "Poista tallennetuista" : "Tallenna"}</button>
          {voice && <button className="btn line" onClick={speak}>Kuuntele suomeksi</button>}
          <button className="btn line" onClick={copy} aria-live="polite">{copied ? "Kopioitu" : "Kopioi"}</button>
          {navigator.share && <button className="btn line" onClick={() => navigator.share({ text }).catch(() => {})}>Jaa</button>}
        </div>
      </div>
    </dialog>
  );
}

// Androidilla asennus napista, iPhonessa Jaa-valikosta (Apple ei salli nappia).
function Install() {
  const [prompt, setPrompt] = useState(null);
  const [hidden, setHidden] = useState(() => load("sanasto-asennus-piilo", false) || navigator.standalone || matchMedia("(display-mode: standalone)").matches);
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  useEffect(() => {
    const on = e => { e.preventDefault(); setPrompt(e); };
    const done = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", on); window.removeEventListener("appinstalled", done); };
  }, []);
  if (hidden || (!prompt && !ios)) return null;
  return (
    <div className="install">
      <p>{prompt ? "Asenna sanasto puhelimeen. Se toimii myös ilman nettiä." : <>Lisää sanasto puhelimeen: paina <strong>Jaa</strong> ja valitse <strong>Lisää Koti-valikkoon</strong>.</>}</p>
      {prompt && <button className="btn" onClick={async () => { prompt.prompt(); const r = await prompt.userChoice; setPrompt(null); if (r.outcome === "accepted") setHidden(true); }}>Asenna</button>}
      <button className="x" aria-label="Piilota ohje" onClick={() => { store("sanasto-asennus-piilo", true); setHidden(true); }}><Icon n="close" /></button>
    </div>
  );
}

export default function Glossary() {
  const [s, setS] = useState(readUrl);
  const [letter, setLetter] = useState("");
  const [saved, setSaved] = useState(() => load("sanasto-tallennetut", []));
  const [open, setOpen] = useState(null);
  const { tab, topic, q, dir } = s;
  const savedIds = useMemo(() => new Set(saved), [saved]);

  // push = uusi näkymä, johon paluupainike vie takaisin; muuten osoite vain päivittyy.
  const go = (next, push = false) => {
    const n = { ...s, ...next };
    window.history[push ? "pushState" : "replaceState"]({ push }, "", toUrl(n));
    setS(n);
    if (push) window.scrollTo(0, 0);
  };
  useEffect(() => {
    const back = () => { setS(readUrl()); setLetter(""); setOpen(null); };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => { store("sanasto-suunta", dir); }, [dir]);

  const scope = useMemo(() => topic ? WORDS.filter(w => w.topic === topic) : tab === "saved" ? saved.map(id => WORDS.find(w => w.id === id)).filter(Boolean).reverse() : null, [topic, tab, saved]);
  const { items, flipped } = useMemo(() => {
    if (!q.trim()) return { items: scope || (letter ? BY_ALPHA[dir].filter(w => w[dir].letter === letter) : BY_ALPHA[dir]), flipped: false };
    const hits = search(q, dir, scope || WORDS);
    if (hits.length) return { items: hits, flipped: false };
    const back = search(q, other(dir), scope || WORDS);
    return { items: back, flipped: back.length > 0 };
  }, [q, dir, letter, scope]);

  const setDir = d => { setLetter(""); go({ dir: d }); };
  const save = w => { const n = savedIds.has(w.id) ? saved.filter(x => x !== w.id) : [...saved, w.id]; setSaved(n); store("sanasto-tallennetut", n); };
  const tabTo = t => { setLetter(""); go({ tab: t, topic: "", q: "" }, t !== tab || !!topic); };
  const showTopics = tab === "topics" && !topic;
  const shown = flipped ? other(dir) : dir;
  const placeholder = (dir === "j" ? "Hae jaraiksi" : "Hae suomeksi") + (topic ? " tästä aiheesta" : tab === "saved" ? " tallennetuista" : "");

  return (
    <>
      <header className="top">
        <div className="wrap"><h1>Jarai–suomi sanasto</h1><a href="/">Seurakunta</a></div>
        <div className="weave" />
      </header>

      {!showTopics && (
        <div className="tools">
          <div className="wrap">
            <div className="dir" role="group" aria-label="Käännössuunta">
              <button aria-pressed={dir === "j"} onClick={() => setDir("j")}>Jarai → suomi</button>
              <button aria-pressed={dir === "f"} onClick={() => setDir("f")}>Suomi → jarai</button>
            </div>
            <div className="find">
              <input type="search" value={q} onChange={e => { setLetter(""); go({ q: e.target.value }); window.scrollTo(0, 0); }} placeholder={placeholder} aria-label={placeholder}
                enterKeyHint="search" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()} />
              {q && <button aria-label="Tyhjennä haku" onClick={e => { go({ q: "" }); e.currentTarget.parentNode.querySelector("input").focus(); }}><Icon n="close" /></button>}
            </div>
            {tab === "search" && !q.trim() && (
              <div className="letters" role="group" aria-label="Alkukirjain">
                {LETTERS[dir].map(l => <button key={l} aria-pressed={l === letter} onClick={() => { setLetter(l === letter ? "" : l); window.scrollTo(0, 0); }}>{l}</button>)}
              </div>
            )}
          </div>
        </div>
      )}

      <main className="wrap">
        {tab === "search" && !q.trim() && !letter && <Install />}

        {showTopics && <>
          <h2 className="title">Aiheet</h2>
          <ul className="topics">{TOPIC_LIST.map(t => <li key={t}><button onClick={() => go({ topic: t, q: "" }, true)}>{t}<span>{TOPIC_COUNT[t]}</span></button></li>)}</ul>
        </>}

        {!showTopics && <>
          {topic && <><button className="back" onClick={() => window.history.state?.push ? window.history.back() : go({ topic: "", q: "" })}><Icon n="back" />Kaikki aiheet</button><h2 className="title">{topic}</h2></>}
          {tab === "saved" && <h2 className="title">Tallennetut</h2>}
          {flipped && <p className="note" role="status">{dir === "j" ? "Jaraiksi ei löytynyt. Nämä löytyivät suomeksi." : "Suomeksi ei löytynyt. Nämä löytyivät jaraiksi."}</p>}
          {items.length > 0 && <p className="count" role={flipped ? undefined : "status"}>{q.trim() ? (items.length === 1 ? "1 osuma" : `${items.length} osumaa`) : items.length === 1 ? "1 sana" : `${items.length} sanaa ja lausetta`}</p>}
          {items.length > 0
            ? <List items={items} dir={shown} savedIds={savedIds} onOpen={setOpen} onSave={save} />
            : tab === "saved" && !saved.length
              ? <div className="empty"><h2>Ei vielä tallennettuja</h2><p>Paina sanan vieressä olevaa tähteä, niin sana tulee tänne.</p></div>
              : <div className="empty" role="status"><h2>Sanaa ei löytynyt</h2><p>Kokeile lyhyempää sanaa. Erikoismerkkejä ei tarvitse kirjoittaa: hroi tojuh löytää sanan <span lang="jra">Hrơi Tơjuh</span>.</p>{topic && <p style={{ marginTop: 16 }}><button className="btn" onClick={() => go({ tab: "search", topic: "" }, true)}>Hae koko sanastosta</button></p>}</div>}
        </>}

        <p className="about">Sanat on poimittu jarainkielisestä Raamatusta (JBSV14, © 2014 Jơrai Bible Association). Sanaston tarkistus on vielä kesken, joten siinä voi olla virheitä.</p>
      </main>

      <nav className="tabs" aria-label="Sovelluksen näkymät">
        <div className="wrap">
          {[["search", "Haku", "search"], ["topics", "Aiheet", "topics"], ["saved", "Tallennetut", "star"]].map(([k, l, i]) =>
            <button key={k} aria-current={tab === k ? "page" : undefined} onClick={() => tabTo(k)}><Icon n={i} />{l}</button>)}
        </div>
      </nav>

      {open && <Sheet key={open.id} w={open} dir={shown} saved={savedIds.has(open.id)} onSave={save} onClose={() => setOpen(null)} />}
    </>
  );
}
