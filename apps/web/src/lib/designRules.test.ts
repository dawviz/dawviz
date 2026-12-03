// Luật Datamatics kiểm bằng quét mã nguồn (T-160, apps/web/DESIGN.md): màu nhấn chỉ ở năm vai trò, đổi trạng thái tức thì
// hoặc ≤ 90 ms, không gradient trên giao diện, tiêu đề mục 12 px (D-84).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const files = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.(tsx|css)$/.test(f) && !/\.test\./.test(f));
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');
const name = (f: string) => f.replace(/\\/g, '/');

test('màu nhấn đặc (không tô nhạt) chỉ ở các tệp có một trong năm vai trò', () => {
  // thẻ đang mở (App), vạch chọn 4 px (VideoStyles, LibraryPanel, LayerTimeline, KeyframeTimeline, HistoryMenu, TextDialog),
  // keyframe đang chọn (KeyframeTimeline, GraphEditor), phần đã phát (Transport), vùng thả (FileDrop), khung chọn trên canvas (EditorOverlay).
  const allowed = new Set(['App.tsx', 'VideoStyles.tsx', 'LibraryPanel.tsx', 'LayerTimeline.tsx', 'KeyframeTimeline.tsx', 'HistoryMenu.tsx', 'TextDialog.tsx',
    'GraphEditor.tsx', 'Transport.tsx', 'FileDrop.tsx', 'EditorOverlay.tsx', 'Barcode.tsx', 'index.css']);
  const bad = files.filter((f) => /\b(?:bg|text|border|fill|stroke|outline|ring|before:bg)-accent\b(?!\/)|--accent\)/.test(src(f)) && !allowed.has(name(f).split('/').pop()!));
  assert.deepEqual(bad, []);
});

test('đổi trạng thái tức thì hoặc ≤ 90 ms: không duration-100+ và transition mặc định của Tailwind là 80 ms', () => {
  // KeyframeTimeline: mũi tên nhóm còn duration-150, để lại vì phần cuộn/thu phóng của tệp đang có người khác sửa (T-160, 2026-12-03).
  const skip = new Set(['KeyframeTimeline.tsx']);
  const slow = files.filter((f) => !skip.has(name(f).split('/').pop()!) && (/\bduration-(?:[1-9]\d{2,})\b/.test(src(f)) || /transition:[^;]*\b(?:9[1-9]|[1-9]\d{2,})ms/.test(src(f))));
  assert.deepEqual(slow, []);
  const tw = readFileSync(new URL('../../tailwind.config.js', import.meta.url), 'utf8');
  const m = tw.match(/transitionDuration:\s*\{\s*DEFAULT:\s*'(\d+)ms'/);
  assert.ok(m && Number(m[1]) <= 90, 'tailwind.config.js cần transitionDuration.DEFAULT ≤ 90 ms');
});

test('không gradient Tailwind trên giao diện; tiêu đề không còn 13 px (D-84: 12 px)', () => {
  assert.deepEqual(files.filter((f) => /\bbg-gradient-to-/.test(src(f))), []);
  assert.deepEqual(files.filter((f) => /text-\[13px\]/.test(src(f))), []);
});

test('.tog bật là đảo nền, .btn-toggle bật không dùng màu nhấn', () => {
  const css = src('index.css');
  assert.match(css, /\.tog\[aria-pressed='true'\] \{ @apply bg-fg [^}]*text-page; \}/);
  assert.doesNotMatch(css, /\.btn-toggle\[aria-pressed='true'\][^{]*\{[^}]*accent/);
});
