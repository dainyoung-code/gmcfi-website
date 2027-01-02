#!/usr/bin/env python3
"""Lisää nauhoitukset sovellukseen: python3 tools/lisaa-aanet.py jarai-aanet.zip
Zip tulee sovelluksen Nauhoita-näkymästä (sanat.txt + äänet). Hiljaisuus leikataan, äänenvoimakkuus tasataan, tulos on mp3."""
import hashlib, json, pathlib, subprocess, sys, tempfile, unicodedata, zipfile
root = pathlib.Path(__file__).resolve().parent.parent
out, index = root / 'public/aanet', root / 'src/aanet.json'
known = json.loads(index.read_text('utf8'))
words = {unicodedata.normalize('NFC', c).lower().strip() for l in (root.parent / 'docs/jarai-sanasto.md').read_text('utf8').split('\n') if l.startswith('| ')
         for cell in [l.split('|')[2].strip()] for c in [cell, *cell.split(' / ')]}
trim = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.08'
fx = f'highpass=f=70,{trim},areverse,{trim},areverse,loudnorm=I=-18:TP=-2,aresample=44100,apad=pad_dur=0.1'
added = bad = 0
with zipfile.ZipFile(sys.argv[1]) as z, tempfile.TemporaryDirectory() as tmp:
    for line in z.read('sanat.txt').decode('utf8').splitlines():
        name, jra, fi = line.split('\t')
        key = unicodedata.normalize('NFC', jra).lower().strip()
        if key not in words: print('EI SANASTOSSA:', jra); bad += 1; continue
        src, dst = pathlib.Path(tmp) / 'in', pathlib.Path(tmp) / 'out.mp3'
        src.write_bytes(z.read(name))
        r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-af', fx, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', str(dst)], capture_output=True, text=True)
        size = dst.stat().st_size if dst.exists() else 0
        if r.returncode or size < 2500: print('TYHJÄ TAI RIKKI:', jra, fi, r.stderr.strip()[:200]); bad += 1; continue
        file = hashlib.sha256(key.encode()).hexdigest()[:10] + '-' + hashlib.sha256(dst.read_bytes()).hexdigest()[:6] + '.mp3'
        if key in known and known[key] != file: (out / known[key]).unlink(missing_ok=True)
        out.mkdir(exist_ok=True); (out / file).write_bytes(dst.read_bytes())
        known[key] = file; added += 1; dst.unlink()
index.write_text(json.dumps(dict(sorted(known.items())), ensure_ascii=False, indent=0) + '\n', 'utf8')
print(f'lisätty {added}, ohitettu {bad}, ääniä yhteensä {len(known)}')
