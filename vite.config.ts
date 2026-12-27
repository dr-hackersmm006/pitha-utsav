import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Writes an offline service worker that pre-caches every file in the build. */
function serviceWorker(): Plugin {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  return {
    name: 'pitha-service-worker',
    apply: 'build',
    closeBundle() {
      const files = walk('dist')
        .filter((f) => !f.endsWith('sw.js'))
        .sort();
      const hash = createHash('sha1');
      for (const f of files) hash.update(f).update(readFileSync(f));
      const list = ['./', ...files.map((f) => `./${relative('dist', f).replaceAll('\\', '/')}`)];
      writeFileSync(
        'dist/sw.js',
        `const CACHE = 'pitha-${hash.digest('hex').slice(0, 10)}';
const FILES = ${JSON.stringify(list)};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('pitha-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(e.request)));
});
`,
      );
    },
  };
}

// Relative base so the build works on GitHub Pages, Netlify, Vercel or any sub-folder.
export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: { chunkSizeWarningLimit: 1600 },
});
