// Ảnh xem trước cho preset:check (T-31): PNG (hoặc GIF 2–3 s) vẽ bằng ĐÚNG Render Core của ứng dụng, chạy trong Chromium của Playwright (cần có sẵn; không thêm phụ thuộc).
// Cách làm giống scripts/perf: Vite gói một trang nhỏ, Chromium vẽ lên canvas, Node nhận điểm ảnh rồi tự mã hoá PNG/GIF (png.mjs, gif.mjs) nên byte ra tất định theo điểm ảnh.
// Dữ liệu mẫu: previewSampleAst() (4 track, 16 s). Mốc vẽ: WIDGET_PREVIEW_TIME (6,4 s); GIF: 2,4 s quanh mốc đó, 10 khung/giây.
// Giới hạn đã biết: phông của ứng dụng không được nạp (dùng phông hệ thống), ảnh người dùng của preset không được nạp (widget Ảnh để trống), khung trong GIF chỉ 10/giây.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { encodePng } from './png.mjs';
import { encodeGif } from './gif.mjs';
import { defaultScene, sanitizeStyle, DEFAULT_NOTE_STYLE, widgetPreviewScene, averageHash, hashDistance, PREVIEW_NEAR_DUPLICATE, WIDGET_PREVIEW_TIME } from '../../packages/render-core/src/index.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PREVIEW_DEFAULTS = Object.freeze({ width: 320, gifSeconds: 2.4, gifFps: 10 });

/** Scene dùng để vẽ ảnh xem trước của một preset đã đọc: scene → chính nó; kiểu nốt → khung mặc định với kiểu đó; hạt → widget Hạt mẫu; loại khác (easing…) → null. */
export function previewSceneOf(kind, data, sanitizeScene) {
  if (kind === 'scene') return sanitizeScene(data).scene;
  if (kind === 'note-style') {
    const sc = defaultScene('16:9'), style = sanitizeStyle({ ...DEFAULT_NOTE_STYLE, ...(data ?? {}) });
    const w = sc.widgets[0]; w.properties = { ...w.properties, noteStyle: { ...w.properties.noteStyle, base: style } };
    return sc;
  }
  if (kind === 'particle') { const sc = widgetPreviewScene('PARTICLES'); sc.widgets[0].properties = { ...sc.widgets[0].properties, ...(data ?? {}) }; return sc; }
  return null;
}

/** Nguồn vẽ xem trước của một tệp preset (.json hoặc .dawviz-preset.zip): { kind, data } để đưa vào previewSceneOf, hoặc null khi loại này không có ảnh (easing, JSON hỏng). */
export async function previewSourceOf(file, bytes) {
  if (/\.zip$/i.test(file)) {
    const { readPresetPack } = await import('../../apps/web/src/lib/presetPack.ts');
    try {
      const p = (await readPresetPack(new Uint8Array(bytes))).payload;
      return p.kind === 'scene' ? { kind: 'scene', data: p.scene } : p.kind === 'note-style' ? { kind: 'note-style', data: p.style } : p.kind === 'particle' ? { kind: 'particle', data: p.properties } : null;
    } catch { return null; }
  }
  try {
    const raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    return raw.kind === 'note-style' ? { kind: 'note-style', data: raw.style } : { kind: 'scene', data: raw };
  } catch { return null; }
}

const ENTRY = (core) => `import { renderFrame, previewDerived, previewSampleAst, widgetPreviewScene, widgetPreviewSize, renderWidgetPreview, sanitizeScene } from ${JSON.stringify(core)};
const slots = [];
const scratch = (slot, w, h) => {
  let s = slots[slot];
  if (!s) { const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); s = slots[slot] = { c, canvas: c, ctx }; }
  if (s.c.width !== w || s.c.height !== h) { s.c.width = w; s.c.height = h; }
  return s;
};
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const derivedOf = previewDerived;
window.__pv = {
  scene(raw, width, times) {
    const scene = sanitizeScene(raw).scene, ast = previewSampleAst(), d = derivedOf(scene, ast), W = scene.canvas.designWidth, H = scene.canvas.designHeight;
    const w = Math.round(width), h = Math.max(1, Math.round(width * H / W)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true }), frames = [], ms = [];
    for (const t of times) { const a = performance.now(); renderFrame(scene, d, ast, t, { ctx, width: w, height: h, scratch }, w / W); ms.push(performance.now() - a); frames.push(b64(new Uint8Array(ctx.getImageData(0, 0, w, h).data.buffer))); }
    return { width: w, height: h, frames, ms };
  },
  widgets(types, width, reps) {
    const size = widgetPreviewSize(width), ast = previewSampleAst(), out = [];
    for (const type of types) {
      const c = document.createElement('canvas'); c.width = size.width; c.height = size.height; const ctx = c.getContext('2d', { willReadFrequently: true }), ms = [];
      for (let i = 0; i < reps; i++) { const a = performance.now(); renderWidgetPreview(type, { ctx, scratch }, width, ast); ms.push(performance.now() - a); }
      out.push({ type, ms, frame: b64(new Uint8Array(ctx.getImageData(0, 0, size.width, size.height).data.buffer)) });
    }
    return { width: size.width, height: size.height, out };
  },
};
window.__ready = true;`;

/** Mở bộ vẽ: gói trang bằng Vite, mở Chromium, trả các hàm vẽ. Ném Error có `code: 'PREVIEW_NO_BROWSER'` nếu không khởi động được Chromium. */
export async function openRenderer() {
  const { build } = await import('vite');
  const { chromium } = await import('playwright-core');
  const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'dawviz-preview-'))); // Windows: tmpdir có thể ở dạng tên ngắn (RUNNER~1), Vite cần đường dẫn thật để tính tên tệp phát ra
  fs.writeFileSync(path.join(dir, 'entry.ts'), ENTRY(path.join(ROOT, 'packages/render-core/src/index.ts')));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><meta charset="utf-8"><body><script type="module" src="./entry.ts"></script>');
  await build({ configFile: false, root: dir, logLevel: 'error', build: { outDir: path.join(dir, 'dist'), emptyOutDir: true, minify: false, rollupOptions: { input: path.join(dir, 'index.html') } } });
  const types = { '.html': 'text/html', '.js': 'text/javascript' };
  const server = http.createServer((req, res) => {
    const p = path.join(dir, 'dist', decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(path.join(dir, 'dist')) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
  }).listen(0, 'localhost');
  await new Promise((ok) => server.once('listening', ok));
  let browser;
  try { browser = await chromium.launch({ headless: true }); }
  catch (e) { server.close(); fs.rmSync(dir, { recursive: true, force: true }); const err = new Error('không mở được Chromium của Playwright (npx playwright install chromium): ' + String(e.message).split('\n')[0]); err.code = 'PREVIEW_NO_BROWSER'; throw err; }
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.goto(`http://localhost:${server.address().port}/index.html`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 30000 });
  const unb64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));
  return {
    /** @returns {Promise<{width:number,height:number,frames:Uint8Array[],ms:number[]}>} khung RGBA tại các mốc `times` (giây). */
    async scene(raw, width, times) { const r = await page.evaluate(([a, b, c]) => window.__pv.scene(a, b, c), [raw, width, times]); return { ...r, frames: r.frames.map(unb64) }; },
    /** Ảnh xem trước từng loại widget + thời gian dựng (ms) mỗi lần trong `reps` lần (lần đầu là "lạnh"). */
    async widgets(typeList, width, reps = 5) { const r = await page.evaluate(([a, b, c]) => window.__pv.widgets(a, b, c), [typeList, width, reps]); return { width: r.width, height: r.height, out: r.out.map((o) => ({ type: o.type, ms: o.ms, rgba: unb64(o.frame) })) }; },
    async close() { await browser.close(); server.close(); fs.rmSync(dir, { recursive: true, force: true }); },
  };
}

const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
/**
 * Dựng tệp ảnh xem trước cho một scene. `format`: 'png' (khung tại mốc đại diện) hoặc 'gif' (2,4 s, 10 khung/giây quanh mốc đó, lặp vô hạn).
 * Trả { format, bytes, width, height, frames, sha256 (của tệp), ahash (băm trung bình 64 bit của khung đại diện), renderMs (tổng thời gian vẽ trong trình duyệt) }.
 */
export async function makePreview(renderer, raw, { format = 'png', width = PREVIEW_DEFAULTS.width } = {}) {
  const n = format === 'gif' ? Math.round(PREVIEW_DEFAULTS.gifSeconds * PREVIEW_DEFAULTS.gifFps) : 1;
  const t0 = WIDGET_PREVIEW_TIME - (format === 'gif' ? PREVIEW_DEFAULTS.gifSeconds / 2 : 0);
  const times = Array.from({ length: n }, (_, i) => Math.round((t0 + i / PREVIEW_DEFAULTS.gifFps) * 1000) / 1000);
  const r = await renderer.scene(raw, width, times);
  const mid = r.frames[Math.floor(r.frames.length / 2)];
  const bytes = format === 'gif' ? encodeGif(r.frames, r.width, r.height, Math.round(100 / PREVIEW_DEFAULTS.gifFps)) : encodePng(mid, r.width, r.height);
  return { format, bytes, width: r.width, height: r.height, frames: r.frames.length, sha256: sha256(bytes), ahash: averageHash(mid, r.width, r.height), renderMs: Math.round(r.ms.reduce((a, b) => a + b, 0) * 10) / 10 };
}

/**
 * Kiểm trùng ảnh xem trước giữa các mục `{ name, sha256, ahash }` (cùng đợt hoặc với danh mục có sẵn): băm tệp giống hệt → trùng; băm trung bình cách ≤ PREVIEW_NEAR_DUPLICATE bit → gần trùng.
 * Trả danh sách { a, b, kind: 'identical' | 'near', distance } (mỗi cặp một lần).
 */
export function findDuplicatePreviews(items) {
  const out = [];
  for (let i = 0; i < items.length; i++) for (let j = 0; j < i; j++) {
    const a = items[j], b = items[i];
    if (a.sha256 && a.sha256 === b.sha256) { out.push({ a: a.name, b: b.name, kind: 'identical', distance: 0 }); continue; }
    const d = hashDistance(a.ahash, b.ahash);
    if (d <= PREVIEW_NEAR_DUPLICATE) out.push({ a: a.name, b: b.name, kind: 'near', distance: d });
  }
  return out;
}
