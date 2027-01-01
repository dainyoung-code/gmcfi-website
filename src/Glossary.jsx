import { useEffect, useMemo, useState } from "react";
import { WORDS, TOPIC_LIST, search } from "./glossary.js";

const RED = "#6B2737";
const FONT = "'Be Vietnam Pro', 'Noto Sans', system-ui, sans-serif";

function Row({ w }) {
  return (
    <li className="g-row">
      <span className="g-fi">{w.fi}</span>
      <span className="g-jra" lang="jra">{w.jra}</span>
      <span className="g-ref">{w.ref}</span>
    </li>
  );
}

export default function Glossary() {
  const params = new URLSearchParams(window.location.search);
  const [q, setQ] = useState(params.get("q") || "");
  const [topic, setTopic] = useState(TOPIC_LIST.includes(params.get("aihe")) ? params.get("aihe") : "");

  useEffect(() => { document.title = "Jarain sanasto – GMCFI"; }, []);
  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (topic) p.set("aihe", topic);
    const s = p.toString();
    window.history.replaceState(null, "", "/sanasto" + (s ? "?" + s : ""));
  }, [q, topic]);

  const hits = useMemo(() => search(q, topic), [q, topic]);
  const groups = useMemo(() => {
    if (q.trim()) return [["", hits]];
    const m = new Map();
    hits.forEach(w => m.set(w.topic, [...(m.get(w.topic) || []), w]));
    return [...m];
  }, [hits, q]);

  return (
    <div style={{ fontFamily: FONT, color: "#222", background: "#fff", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        .g-wrap{max-width:820px;margin:0 auto;padding:0 20px}
        .g-row{display:grid;grid-template-columns:1fr 1.2fr 150px;gap:4px 20px;padding:13px 0;border-bottom:1px solid #eee;list-style:none;align-items:baseline}
        .g-fi{font-size:16px}.g-jra{font-size:18px;font-weight:600;color:${RED};overflow-wrap:anywhere}.g-ref{font-size:13px;color:#6b6b6b}
        .g-field{width:100%;height:48px;font:inherit;font-size:16px;padding:0 14px;border:1px solid #b9b0a8;border-radius:4px;background:#fff;color:#222}
        .g-field:focus-visible,.g-link:focus-visible{outline:3px solid ${RED};outline-offset:2px}
        .g-tools{display:grid;grid-template-columns:1.6fr 1fr;gap:12px}
        .g-link{color:${RED};font-weight:600;font-size:14px;text-decoration:none;display:inline-block;padding:12px 0}
        @media(max-width:600px){.g-row{grid-template-columns:1fr;gap:2px}.g-tools{grid-template-columns:1.2fr 1fr;gap:10px}}
      `}</style>

      <header style={{ borderBottom: "1px solid #eee" }}>
        <div className="g-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 68 }}>
          <a href="/" className="g-link" style={{ padding: 0 }}><img src="/logo.png" alt="GMCFI, etusivu" style={{ height: 50, display: "block" }} /></a>
          <a href="/" className="g-link">Etusivu</a>
        </div>
      </header>

      <section style={{ background: "#f9f6f2", padding: "36px 0 20px" }}>
        <div className="g-wrap">
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(30px, 6vw, 44px)", color: "#1a1a2e", lineHeight: 1.15, marginBottom: 10 }}>Jarain sanasto</h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "#444", maxWidth: 600 }}>
            Hae sanaa suomeksi tai jaraiksi. Erikoismerkkejä ei tarvitse kirjoittaa: <strong>hroi tojuh</strong> löytää sanan <strong lang="jra">Hrơi Tơjuh</strong>.
          </p>
        </div>
      </section>

      <div style={{ background: "#f9f6f2", borderBottom: "1px solid #e6ddd3", position: "sticky", top: 0, zIndex: 5, padding: "12px 0 16px" }}>
        <div className="g-wrap g-tools">
          <input className="g-field" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Hae sanaa" aria-label="Hae sanaa suomeksi tai jaraiksi" autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <select className="g-field" value={topic} onChange={e => setTopic(e.target.value)} aria-label="Valitse aihe">
            <option value="">Kaikki aiheet</option>
            {TOPIC_LIST.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <main className="g-wrap" style={{ padding: "20px 20px 60px" }}>
        <p role="status" style={{ fontSize: 14, color: "#555" }}>{hits.length === WORDS.length ? `${WORDS.length} sanaa ja lausetta` : (hits.length === 1 ? "1 osuma" : `${hits.length} osumaa`)}</p>
        {hits.length === 0 && (
          <div style={{ padding: "28px 0", fontSize: 16, lineHeight: 1.6 }}>
            Sanaa ei löytynyt. Kokeile lyhyempää hakua{topic && " tai valitse Kaikki aiheet"}.
          </div>
        )}
        {groups.map(([name, list]) => (
          <section key={name || "haku"} style={{ marginTop: name ? 32 : 8 }}>
            {name && <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 6 }}>{name}</h2>}
            <ul>{list.map(w => <Row key={w.fi + w.jra} w={w} />)}</ul>
          </section>
        ))}
        <p style={{ marginTop: 40, fontSize: 14, lineHeight: 1.7, color: "#555" }}>
          Useimmat sanat on poimittu jarainkielisestä Raamatusta (JBSV14, © 2014 Jơrai Bible Association). Nykyajan sanoja on VOV:n jarainkielisistä uutisista ja Glosbe-sanakirjasta. Sanaston tarkistus on vielä kesken, joten siinä voi olla virheitä.
        </p>
      </main>
    </div>
  );
}
