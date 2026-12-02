/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { CSP } from './src/lib/csp.ts';

// NFR-SEC-03/06: CSP bằng thẻ meta, chỉ khi build (dev server của Vite cần script/style nội tuyến cho HMR).
const csp = { name: 'dawviz-csp', apply: 'build' as const, transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' as const }] };

export default defineConfig({
  // GitHub Pages phục vụ ở thư mục con (vd. /dawviz/app/): workflow đặt DAWVIZ_BASE. Cũng là BASE_URL cho phông và dự án mẫu (kể cả trong Worker).
  base: process.env.DAWVIZ_BASE || '/',
  plugins: [react(), csp],
  // D-83/T-161: bản 1.0 dựng cố định ở /app/1.0/ dùng cơ sở dữ liệu phiên riêng để hai bản cùng origin không đè phiên của nhau.
  define: { __DAWVIZ_DB__: JSON.stringify(process.env.DAWVIZ_DB_NAME || 'dawviz') },
  worker: { format: 'es' },
  server: { fs: { allow: ['../..'] } }, // cho phép đọc locales/ và packages/ ở gốc monorepo
  test: { environment: 'jsdom', globals: true, setupFiles: ['./test/setup.ts'], include: ['test/**/*.test.tsx'] },
});
