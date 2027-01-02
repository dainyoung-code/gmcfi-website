import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Tekee service workerin, joka tallentaa koko sovelluksen puhelimeen, jotta se toimii ilman nettiä.
const at = p => new URL(p, import.meta.url);
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter(f => !f.endsWith('.html') && !f.endsWith('.map'));
      const pub = readdirSync(at('public'), { withFileTypes: true }).filter(f => f.isFile()).map(f => f.name); // äänet (public/aanet) haetaan vasta kuunneltaessa
      const hash = createHash('sha256').update(files.join()).update(readFileSync(at('index.html')));
      pub.forEach(f => hash.update(readFileSync(at('public/' + f))));
      const source = readFileSync(at('src/sw.js'), 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(['/', ...[...files, ...pub].map(f => '/' + f)]));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  server: { fs: { allow: ['..'] } },
});
