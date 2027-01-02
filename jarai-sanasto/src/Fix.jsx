import { useEffect, useState } from "react";

const KEY = "jarai-korjaukset";
const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(x) ? x : []; } catch { return []; } };
const asText = list => list.map(x => (x.dir === "j" ? `jarai: ${x.q}\nsuomi: ${x.right}` : `suomi: ${x.q}\njarai: ${x.right}`) + (x.draft ? `\n(kääntäjä: ${x.draft})` : "")).join("\n\n");

// Oikea käännös talteen. Korjaukset pysyvät tässä laitteessa, kunnes käyttäjä itse lähettää ne.
export default function Fix({ q, dir, draft }) {
  const [list, setList] = useState(load);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const key = q.trim(), old = list.find(x => x.q === key && x.dir === dir);
  useEffect(() => { setOpen(false); setText(""); setMsg(""); }, [key, dir]);
  const keep = next => { try { localStorage.setItem(KEY, JSON.stringify(next)); setList(next); return true; } catch { setMsg("Tallennus ei onnistunut tässä selaimessa."); return false; } };
  const save = e => {
    e.preventDefault();
    const right = text.trim().normalize("NFC");
    if (!right) return;
    if (keep([...list.filter(x => x !== old), { dir, q: key, right, draft }])) { setOpen(false); setMsg("Kiitos! Korjaus on tallessa."); }
  };
  const send = async () => {
    const all = asText(list);
    if (navigator.share) { try { await navigator.share({ text: all }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(all); setMsg("Korjaukset on kopioitu. Liitä ne viestiin."); } catch { setMsg("Kopiointi ei onnistunut."); }
  };
  const label = dir === "j" ? "Oikea käännös suomeksi" : "Oikea käännös jaraiksi";
  return (
    <section className="fix">
      {old && !open && <p className="own">Sinun korjauksesi: <strong lang={dir === "j" ? undefined : "jra"}>{old.right}</strong></p>}
      {open ? (
        <form onSubmit={save}>
          <label>{label}<textarea rows={2} value={text} onChange={e => setText(e.target.value)} lang={dir === "j" ? "fi" : "jra"} maxLength={400} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoFocus /></label>
          <div className="acts"><button className="btn" disabled={!text.trim()}>Tallenna korjaus</button><button type="button" className="btn line" onClick={() => setOpen(false)}>Peruuta</button></div>
        </form>
      ) : (
        <div className="acts">
          <button className="btn line" onClick={() => { setText(old?.right || ""); setMsg(""); setOpen(true); }}>{old ? "Muuta korjausta" : "Korjaa käännös"}</button>
          {old && <button className="btn line" onClick={() => { keep(list.filter(x => x !== old)); setMsg("Korjaus on poistettu."); }}>Poista korjaus</button>}
          {list.length > 0 && <button className="btn line" onClick={send}>Lähetä korjaukset ({list.length})</button>}
        </div>
      )}
      <p className="msg" role="status">{msg}</p>
    </section>
  );
}
