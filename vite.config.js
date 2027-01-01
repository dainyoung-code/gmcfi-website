import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Tekee sanasto-sovellukselle service workerin, joka tallentaa puhelimeen
// juuri ne tiedostot, joita sovellus tarvitsee toimiakseen ilman nettiä.
const PUBLIC = ['sanasto.webmanifest', 'sanasto/icon-192.png', 'sanasto/icon-512.png', 'sanasto/apple-touch-icon.png'];
function glossaryServiceWorker() {
  return {
    name: 'glossary-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = new Set();
      const add = name => {
        const c = bundle[name];
        if (!c || files.has(name)) return;
        files.add(name);
        (c.imports || []).forEach(add);
        (c.viteMetadata?.importedCss || []).forEach(add);
      };
      Object.values(bundle).filter(c => c.type === 'chunk' && c.isEntry && c.name === 'sanasto').forEach(c => add(c.fileName));
      Object.keys(bundle).filter(f => f.endsWith('.woff2')).forEach(add);
      const hash = createHash('sha256').update([...files].join());
      ['sanasto.html', ...PUBLIC.map(f => 'public/' + f)].forEach(f => hash.update(readFileSync(new URL(f, import.meta.url))));
      const urls = ['/sanasto', ...[...files, ...PUBLIC].map(f => '/' + f)];
      const source = readFileSync(new URL('src/sanasto-sw.js', import.meta.url), 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(urls));
      this.emitFile({ type: 'asset', fileName: 'sanasto-sw.js', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), glossaryServiceWorker()],
  build: { rollupOptions: { input: { main: 'index.html', sanasto: 'sanasto.html' } } },
});
