// Jarain ääntämykset: julkaistut äänet (public/aanet, luettelo aanet.json) ja tässä puhelimessa nauhoitetut (IndexedDB).
import PUBLISHED from "./aanet.json";

export const keyOf = w => w.jra.normalize("NFC").toLowerCase().trim();

const wait = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let dbOpen;
const db = () => (dbOpen ??= new Promise((ok, no) => {
  const r = indexedDB.open("jarai-aanet", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("aanet", { keyPath: "key" });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
}).catch(e => { dbOpen = null; throw e; }));
const store = async mode => (await db()).transaction("aanet", mode).objectStore("aanet");

export const ownKeys = async () => { try { return new Set(await wait((await store("readonly")).getAllKeys())); } catch { return new Set(); } };
export async function saveOwn(w, blob) {
  // Safari ei säilytä Blobia luotettavasti, joten tallennetaan tavut.
  const data = await blob.arrayBuffer();
  await wait((await store("readwrite")).put({ key: keyOf(w), jra: w.jra, fi: w.fi, type: blob.type, data }));
  navigator.storage?.persist?.().catch(() => {});
}
export const deleteOwn = async w => wait((await store("readwrite")).delete(keyOf(w)));

// Oma nauhoitus ensin, sitten julkaistu. Palauttaa osoitteen, jonka voi soittaa heti napista.
export async function soundUrl(w) {
  const key = keyOf(w);
  try {
    const own = await wait((await store("readonly")).get(key));
    if (own) return URL.createObjectURL(new Blob([own.data], { type: own.type }));
  } catch { /* muisti estetty */ }
  const file = PUBLISHED[key];
  if (!file) return null;
  try { const r = await fetch("/aanet/" + file); return r.ok ? URL.createObjectURL(await r.blob()) : null; } catch { return null; }
}

const player = typeof Audio === "undefined" ? null : new Audio();
export const play = url => { player.pause(); player.src = url; return player.play().catch(() => {}); };
export const stopPlaying = () => player?.pause();

export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
const TYPES = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
// Palauttaa { stop, done }. Mikrofoni suljetaan joka kerta, koska iPhone soittaa muuten äänet hyvin hiljaa.
export async function record(maxMs = 10000) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
  const off = () => stream.getTracks().forEach(t => t.stop());
  try {
    const mimeType = TYPES.find(t => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, { ...(mimeType && { mimeType }), audioBitsPerSecond: 96000 });
    const chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise((ok, no) => {
      rec.onstop = () => { off(); ok(new Blob(chunks, { type: (rec.mimeType || mimeType || "audio/mp4").split(";")[0] })); };
      rec.onerror = e => { off(); no(e.error || new Error("nauhoitus")); };
    });
    const started = new Promise(ok => { rec.onstart = ok; });
    rec.start();
    await started;
    const stop = () => rec.state !== "inactive" && rec.stop();
    const timer = setTimeout(stop, maxMs);
    done.finally(() => clearTimeout(timer)).catch(() => {});
    return { stop, done };
  } catch (e) { off(); throw e; }
}

// Yksinkertainen zip ilman pakkausta: äänet ja sanat.txt (tiedosto, jarai, suomi).
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(files) {
  const parts = [], dir = [];
  let at = 0;
  for (const [name, data] of files) {
    const n = new TextEncoder().encode(name), crc = crc32(data);
    const common = v => { v.u16(20); v.u16(0x800); v.u16(0); v.u16(0); v.u16(0x21); v.u32(crc); v.u32(data.length); v.u32(data.length); v.u16(n.length); v.u16(0); };
    const head = bytes(30, v => { v.u32(0x04034b50); common(v); });
    dir.push(bytes(46, v => { v.u32(0x02014b50); v.u16(20); common(v); v.u16(0); v.u16(0); v.u16(0); v.u32(0); v.u32(at); }), n);
    parts.push(head, n, data);
    at += 30 + n.length + data.length;
  }
  const size = dir.reduce((a, d) => a + d.length, 0);
  const end = bytes(22, v => { v.u32(0x06054b50); v.u16(0); v.u16(0); v.u16(files.length); v.u16(files.length); v.u32(size); v.u32(at); v.u16(0); });
  return new Blob([...parts, ...dir, end], { type: "application/zip" });
}
function bytes(size, fill) {
  const d = new DataView(new ArrayBuffer(size));
  let p = 0;
  fill({ u16: x => { d.setUint16(p, x, true); p += 2; }, u32: x => { d.setUint32(p, x, true); p += 4; } });
  return new Uint8Array(d.buffer);
}

export async function exportOwn() {
  const all = await wait((await store("readonly")).getAll());
  const ext = t => (/mp4|aac/.test(t) ? "m4a" : /ogg/.test(t) ? "ogg" : "webm");
  const named = all.map((r, i) => [`${String(i + 1).padStart(4, "0")}.${ext(r.type)}`, r]);
  const list = named.map(([n, r]) => [n, r.jra, r.fi].join("\t")).join("\n") + "\n";
  const blob = zip([["sanat.txt", new TextEncoder().encode(list)], ...named.map(([n, r]) => [n, new Uint8Array(r.data)])]);
  return new File([blob], "jarai-aanet.zip", { type: "application/zip" });
}
