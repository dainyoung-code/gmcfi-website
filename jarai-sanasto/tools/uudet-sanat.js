// Selaimessa bible.com-luvun sivulla (esim. /bible/894/EXO.6.JBSV14): näyttää vain sanat, joita sanastossa ei vielä ole.
// KNOWN = sanaston jarainkieliset sanat (pienellä alkavat), välilyönnein erotettuna. SEEN = jo näytetyt sanat.
function uudetSanat(KNOWN, SEEN = {}) {
  const N = x => x.normalize("NFC"), K = new Set(N(KNOWN).split(" ")), V = {}, out = [];
  document.querySelectorAll("main [data-usfm]").forEach(e => {
    const u = e.dataset.usfm.split("+")[0].split(".");
    if (u.length < 3 || e.querySelector("[data-usfm]")) return;
    const c = e.cloneNode(true);
    c.querySelectorAll("[class*=label],[class*=note]").forEach(x => x.remove());
    V[u[2]] = (V[u[2]] || "") + " " + c.textContent;
  });
  for (const v in V) {
    const ws = N(V[v]).replace(/\s+/g, " ").trim().split(" ");
    ws.forEach((w, i) => (w.match(/[\p{L}\p{M}]+/gu) || []).forEach(x => {
      if (x[0] !== x[0].toLowerCase() || K.has(x) || x.length < 2) return;
      SEEN[x] = (SEEN[x] || 0) + 1;
      if (SEEN[x] <= 3) out.push(`${v}: *${x}* ${ws.slice(Math.max(0, i - 7), i + 7).join(" ")}`);
    }));
  }
  return out.join("\n");
}
