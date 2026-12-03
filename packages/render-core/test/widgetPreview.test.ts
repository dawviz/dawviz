import test from 'node:test';
import assert from 'node:assert/strict';
import { ADDABLE_WIDGETS, LIGHT_PREVIEW_TYPES, PREVIEW_LAYOUT, PREVIEW_BACKGROUND, previewSampleAudio, widgetPreviewScene, widgetPreviewSize, renderWidgetPreview, previewSampleAst, WIDGET_PREVIEW_TIME, averageHash, hashDistance, widgetPreviewKey, type WidgetType } from '../src/index.ts';
import { recCtx } from './helpers.ts';

test('widgetPreviewScene: mỗi loại thêm được cho đúng một widget nằm trọn trong khung 16:9 có lề', () => {
  for (const t of ADDABLE_WIDGETS) {
    const sc = widgetPreviewScene(t as WidgetType), { designWidth: W, designHeight: H } = sc.canvas;
    assert.equal(sc.widgets.length, 1, t);
    assert.equal(sc.widgets[0].type, t);
    assert.ok(Math.abs(W / H - 16 / 9) < 0.02, `${t}: tỉ lệ ${W}/${H}`);
    const l = sc.widgets[0].layout;
    assert.ok(l.x > 0 && l.y > 0 && l.x + l.width < W && l.y + l.height < H, `${t}: widget có lề`);
    assert.equal(JSON.stringify(sc), JSON.stringify(widgetPreviewScene(t as WidgetType)), `${t}: tất định`);
  }
});

test('widgetPreviewScene: Bản nhạc dùng khung xem trước riêng (PREVIEW_LAYOUT) để khuông đủ lớn trong ảnh 160 px', () => {
  const sc = widgetPreviewScene('NOTATION'), l = sc.widgets[0].layout;
  assert.deepEqual([l.width, l.height], [...PREVIEW_LAYOUT.NOTATION!]);
  // widget chiếm phần lớn chiều cao ảnh (trước đây ~0,4 khung 1843 px → khuông chỉ vài điểm ảnh)
  assert.ok(l.height / sc.canvas.designHeight > 0.75, `${l.height}/${sc.canvas.designHeight}`);
  // loại khác giữ cỡ mặc định khi thêm
  assert.ok(!('PIANO_ROLL' in PREVIEW_LAYOUT));
});

test('renderWidgetPreview: tất định và vẽ được cho MỌI loại widget thêm được', () => {
  const ast = previewSampleAst();
  for (const t of ADDABLE_WIDGETS) {
    const a = recCtx(), b = recCtx();
    const sa = renderWidgetPreview(t as WidgetType, { ctx: a.ctx }, 160, ast), sb = renderWidgetPreview(t as WidgetType, { ctx: b.ctx }, 160, ast);
    assert.deepEqual(sa, { width: 160, height: 90 });
    assert.deepEqual(sa, sb);
    assert.ok(a.log.length > 3, `${t}: có lệnh vẽ`);
    assert.deepEqual(a.log, b.log, `${t}: cùng lệnh vẽ`);
  }
});

test('nền theo loại: widget mực tối vẽ trên nền sáng, còn lại nền tối; mọi loại trong danh sách đều thêm được', () => {
  for (const t of LIGHT_PREVIEW_TYPES) assert.ok((ADDABLE_WIDGETS as readonly string[]).includes(t), t);
  assert.equal(widgetPreviewScene('TRACK_INFO').canvas.backgroundColor, PREVIEW_BACKGROUND.light);
  assert.equal(widgetPreviewScene('PIANO_ROLL').canvas.backgroundColor, PREVIEW_BACKGROUND.dark);
  assert.equal(widgetPreviewScene('PIANO_ROLL', 'light').canvas.backgroundColor, PREVIEW_BACKGROUND.light);
});

test('dữ liệu mẫu: tick khớp giây (120 BPM), có marker, lời, automation, hợp âm và âm thanh giả đủ khung', () => {
  const a = previewSampleAst(), n = a.tracks[0].notes[0];
  assert.equal(n.startTick, Math.round(n.startTimeSeconds * 1920));
  assert.ok(a.meta.markers!.length >= 3 && a.meta.lyrics!.length >= 3);
  assert.ok(a.tracks.every((t) => t.notes.length > 0 && t.automation?.volume?.points.length));
  const au = previewSampleAudio().features;
  assert.equal(au.spectrum.length, au.frames * au.bands);
  assert.ok(au.frames * au.hop >= 16 && au.scope!.length === au.scopeL!.length);
  assert.deepEqual(JSON.stringify(previewSampleAst()), JSON.stringify(previewSampleAst()));
});

test('widgetPreviewSize và khoá bộ đệm', () => {
  assert.deepEqual(widgetPreviewSize(160), { width: 160, height: 90 });
  assert.deepEqual(widgetPreviewSize(0), { width: 1, height: 1 });
  assert.equal(widgetPreviewKey('PIANO_ROLL', 159.6), 'PIANO_ROLL@160');
  assert.equal(WIDGET_PREVIEW_TIME, 6.4);
});

test('averageHash: tất định, ảnh phẳng và đối nhau', () => {
  const w = 32, h = 18, img = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = x < w / 2 ? 255 : 0; img[i] = img[i + 1] = img[i + 2] = v; img[i + 3] = 255; }
  const hh = averageHash(img, w, h);
  assert.match(hh, /^[0-9a-f]{16}$/);
  assert.equal(hh, averageHash(img, w, h));
  assert.equal(averageHash(new Uint8Array(w * h * 4).fill(40), w, h), '0'.repeat(16));
  const inv = img.slice(); for (let i = 0; i < inv.length; i += 4) { inv[i] = inv[i + 1] = inv[i + 2] = 255 - inv[i]; }
  assert.equal(hashDistance(hh, averageHash(inv, w, h)), 64);
  assert.equal(hashDistance(hh, hh), 0);
  assert.equal(hashDistance(hh, 'xyz'), 64);
  assert.equal(averageHash(new Uint8Array(3), 8, 8), '0'.repeat(16));
});

test('averageHash chịu nhiễu nhỏ: thêm nhiễu ±3 vẫn gần (≤ 4 bit)', () => {
  const w = 64, h = 36, img = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = ((x >> 3) + (y >> 3)) % 2 ? 220 : 30; img[i] = img[i + 1] = img[i + 2] = v; img[i + 3] = 255; }
  const noisy = img.slice(); for (let i = 0; i < noisy.length; i += 4) { const d = (i / 4) % 7 - 3; noisy[i] += d; noisy[i + 1] += d; noisy[i + 2] += d; }
  assert.ok(hashDistance(averageHash(img, w, h), averageHash(noisy, w, h)) <= 4);
});
