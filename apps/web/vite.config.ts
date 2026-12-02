/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CSP } from './src/lib/csp.ts';

// NFR-SEC-03/06: CSP bằng thẻ meta, chỉ khi build (dev server của Vite cần script/style nội tuyến cho HMR).
const csp = { name: 'dawviz-csp', apply: 'build' as const, transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' as const }] };

// T-25: dev server phục vụ /community/ cùng origin như bản demo (docs.yml chạy stage-catalog.mjs cho bản build). Chọn plugin middleware thay vì tệp tĩnh sinh ra:
// không có tệp phát sinh để quên commit, sửa preset là thấy ngay, và dùng đúng buildIndex/catalogFiles của CI. Chỉ phục vụ tệp NẰM TRONG index (không đọc đĩa tuỳ ý).
// Nguồn (T-16): thư mục bản clone dawviz/dawviz-community trong biến DAWVIZ_COMMUNITY_DIR; không đặt thì dùng các preset dựng sẵn của repo này.
const community = {
  name: 'dawviz-community',
  apply: 'serve' as const,
  async configureServer(server: { middlewares: { use: (fn: (req: { url?: string }, res: any, next: () => void) => void) => void }; config: { base: string } }) {
    const root = fileURLToPath(new URL('../..', import.meta.url));
    const { catalogFiles } = await import(/* @vite-ignore */ pathToFileURL(root + 'scripts/community/stage-catalog.mjs').href);
    const prefix = server.config.base.replace(/\/?$/, '/') + 'community/';
    server.middlewares.use((req, res, next) => {
      const url = (req.url ?? '').split('?')[0];
      if (!url.startsWith(prefix)) return next();
      const rel = decodeURIComponent(url.slice(prefix.length)), cat = catalogFiles(process.env.DAWVIZ_COMMUNITY_DIR || root);
      if (rel === 'index.json') { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(cat.index, null, 2)); return; }
      const abs = cat.files.get(rel);
      if (!abs) { res.statusCode = 404; res.end('Not found'); return; }
      res.end(fs.readFileSync(abs));
    });
  },
};

export default defineConfig({
  // GitHub Pages phục vụ ở thư mục con (vd. /dawviz/app/): workflow đặt DAWVIZ_BASE. Cũng là BASE_URL cho phông và dự án mẫu (kể cả trong Worker).
  base: process.env.DAWVIZ_BASE || '/',
  plugins: [react(), csp, community],
  // D-83/T-161: bản 1.0 dựng cố định ở /app/1.0/ dùng cơ sở dữ liệu phiên riêng để hai bản cùng origin không đè phiên của nhau.
  define: { __DAWVIZ_DB__: JSON.stringify(process.env.DAWVIZ_DB_NAME || 'dawviz') },
  worker: { format: 'es' },
  server: { fs: { allow: ['../..'] } }, // cho phép đọc locales/ và packages/ ở gốc monorepo
  test: { environment: 'jsdom', globals: true, setupFiles: ['./test/setup.ts'], include: ['test/**/*.test.tsx'] },
});
