import { useEffect, useMemo, useRef, useState } from "react";
import { WORDS, TOPIC_LIST } from "./words.js";
import { canRecord, deleteOwn, exportOwn, keyOf, ownKeys, play, record, saveOwn, soundUrl, stopPlaying } from "./sound.js";

const START = TOPIC_LIST.includes("Pikkusanat") ? "Pikkusanat" : TOPIC_LIST[0];
// Sama jarain sana nauhoitetaan vain kerran. Lyhyet sanat ensin.
function unique(list) {
  const seen = new Set();
  return list.filter(w => !seen.has(keyOf(w)) && seen.add(keyOf(w)));
}

// Sanat luetaan ääneen yksi kerrallaan. hits = hakutulos, jos hakukentässä on tekstiä.
export default function Recorder({ hits }) {
  const [topic, setTopic] = useState(START);
  const [own, setOwn] = useState(null);
  const [at, setAt] = useState(0);
  const [state, setState] = useState("idle"); // idle | wait | rec
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState(null);
  const session = useRef(null), alive = useRef(true);

  const list = useMemo(() => unique(hits || WORDS.filter(w => w.topic === topic).sort((a, b) => a.jra.split(" ").length - b.jra.split(" ").length)), [hits, topic]);
  const w = list[Math.min(at, list.length - 1)];
  const key = w && keyOf(w), has = !!own?.has(key);

  useEffect(() => { alive.current = true; ownKeys().then(setOwn); return () => { alive.current = false; session.current?.stop(); stopPlaying(); }; }, []);
  // Aiheen vaihtuessa jatketaan ensimmäisestä sanasta, jolla ei ole vielä ääntä.
  const ready = !!own;
  useEffect(() => { if (ready) setAt(hits ? 0 : Math.max(0, list.findIndex(x => !own.has(keyOf(x))))); }, [list, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let u, gone = false;
    setUrl(null); setError("");
    if (w) soundUrl(w).then(x => { if (gone) { x && URL.revokeObjectURL(x); return; } u = x; setUrl(x); });
    return () => { gone = true; if (u) URL.revokeObjectURL(u); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = n => { stopPlaying(); setAt(Math.min(list.length - 1, Math.max(0, Math.min(at, list.length - 1) + n))); };
  const toggle = async () => {
    if (state === "rec") return session.current?.stop();
    if (state === "wait") return;
    stopPlaying(); setError(""); setState("wait");
    try {
      const s = await record();
      session.current = s;
      if (!alive.current) return s.stop();
      setState("rec");
      const t = Date.now(), blob = await s.done;
      session.current = null;
      if (!alive.current) return;
      if (!blob.size || Date.now() - t < 350) { setError("Nauhoitus oli liian lyhyt. Paina, lue sana ja paina uudestaan."); return; }
      await saveOwn(w, blob);
      setOwn(await ownKeys()); setFile(null);
      const u = URL.createObjectURL(blob);
      setUrl(u); play(u);
    } catch (e) {
      setError(e?.name === "NotAllowedError" ? "Mikrofonia ei saa käyttää. Salli mikrofoni puhelimen asetuksista ja yritä uudestaan."
        : e?.name === "NotFoundError" ? "Mikrofonia ei löytynyt." : "Nauhoitus ei onnistunut. Yritä uudestaan.");
    } finally { if (alive.current) setState("idle"); }
  };
  const remove = async () => { stopPlaying(); await deleteOwn(w); setOwn(await ownKeys()); setFile(null); setUrl(null); };
  const save = async () => {
    try {
      const f = file || await exportOwn();
      setFile(f);
      if (navigator.canShare?.({ files: [f] })) {
        try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === "AbortError") return; }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(f); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch { setError("Tiedoston teko ei onnistunut. Yritä uudestaan."); }
  };

  if (!canRecord()) return <p className="hint">Tämä selain ei osaa nauhoittaa. Avaa sivu puhelimen Safarilla tai Chromella.</p>;
  const done = own ? list.filter(x => own.has(keyOf(x))).length : 0, busy = state !== "idle";
  return (
    <>
      <p className="hint">Paina nappia, lue jarain sana ääneen ja paina uudestaan. Äänet pysyvät tässä laitteessa, kunnes tallennat ne tiedostoksi.</p>
      {!hits && <label className="pick">Aihe<select value={topic} disabled={busy} onChange={e => setTopic(e.target.value)}>{TOPIC_LIST.map(t => <option key={t}>{t}</option>)}</select></label>}
      {!w ? <p className="hint">Sanaa ei löytynyt.</p> : <section className="rec">
        <p className="count">{Math.min(at, list.length - 1) + 1} / {list.length}, nauhoitettu {done}</p>
        <p className={"big jra" + (w.jra.length > 32 ? " long" : "")} lang="jra">{w.jra}</p>
        <p className="mean">{w.fi}</p>
        <button className={"mic" + (state === "rec" ? " on" : "")} onClick={toggle} aria-live="polite">{state === "rec" ? "Lopeta" : state === "wait" ? "Odota…" : has ? "Nauhoita uudestaan" : "Nauhoita"}</button>
        {error && <p className="note" role="alert">{error}</p>}
        <div className="acts">
          <button className="btn line" disabled={busy || at < 1} onClick={() => move(-1)}>Edellinen</button>
          <button className={has ? "btn" : "btn line"} disabled={busy || at >= list.length - 1} onClick={() => move(1)}>{has ? "Seuraava" : "Ohita"}</button>
          {url && <button className="btn line" disabled={busy} onClick={() => play(url)}>Kuuntele</button>}
          {has && <button className="btn line" disabled={busy} onClick={remove}>Poista ääni</button>}
        </div>
      </section>}
      {own?.size > 0 && <section className="send">
        <h2>{own.size === 1 ? "1 ääni" : `${own.size} ääntä`} tässä laitteessa</h2>
        <p>Tallenna ne yhdeksi tiedostoksi ja lähetä se sovelluksen tekijälle. Sen jälkeen äänet voi julkaista kaikille.</p>
        <button className="btn" disabled={busy} onClick={save}>Tallenna tiedostoksi</button>
      </section>}
    </>
  );
}
