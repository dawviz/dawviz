// Phép tính cỡ khung xem trước: vừa chiều ngang lẫn chiều dọc; khung hẹp thì thanh phát hai hàng nên chừa thêm chiều cao.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fitStageWidth, STAGE_MIN_WIDTH, TRANSPORT_WRAP } from './useStageWidth.ts';

test('khung rộng (≥ ngưỡng): không chừa thêm cho hàng thứ hai của thanh phát', () => {
  const o = { availW: 2000, availH: 900, aspect: 1, chrome: 100, extra: 0 };
  assert.equal(fitStageWidth(o), 800); // giới hạn bởi chiều cao: (900 − 100) × 1
});

test('khung hẹp (9:16): thanh phát hai hàng, chừa thêm TRANSPORT_WRAP.extra theo chiều cao', () => {
  const o = { availW: 2000, availH: 900, aspect: 9 / 16, chrome: 100, extra: 0 };
  const plain = Math.floor((900 - 100) * (9 / 16));            // 450 < ngưỡng → hẹp
  assert.ok(plain < TRANSPORT_WRAP.below);
  assert.equal(fitStageWidth(o), Math.floor((900 - 100 - TRANSPORT_WRAP.extra) * (9 / 16)));
});

test('chỉ thu nhỏ, không phóng to; không nhỏ hơn mức tối thiểu', () => {
  assert.ok(fitStageWidth({ availW: 300, availH: 900, aspect: 1, chrome: 100, extra: 0 }) <= 300 || fitStageWidth({ availW: 300, availH: 900, aspect: 1, chrome: 100, extra: 0 }) === STAGE_MIN_WIDTH);
  assert.equal(fitStageWidth({ availW: 100, availH: 100, aspect: 1, chrome: 100, extra: 0 }), STAGE_MIN_WIDTH);
});

test('thẻ Chỉnh sửa (wrap: false): thanh phát không theo bề rộng khung nên khung hẹp không bị chừa hàng thêm', () => {
  const o = { availW: 2000, availH: 900, aspect: 9 / 16, chrome: 100, extra: 0 };
  assert.equal(fitStageWidth({ ...o, wrap: false }), Math.floor((900 - 100) * (9 / 16)));
});

test('ngưỡng px khớp container query của thanh phát trong index.css (rem × 16 + 2 px)', () => {
  const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
  const q = [...css.matchAll(/@container \(max-width: ([\d.]+)rem\)\s*\{([^@]*)/g)].map(([, r, body]) => ({ px: Number(r) * 16 + 2, body }));
  assert.equal(q.find((x) => x.body.includes('.tp-row'))?.px, TRANSPORT_WRAP.below);
});

test('fitStageWidth: cộng thêm chiều cao giữ lại (availH) làm khung giữ cỡ khi Timeline kéo cao', () => {
  const base = { availW: 2000, availH: 700, aspect: 1, chrome: 100, extra: 0 };
  assert.equal(fitStageWidth(base), 600);
  assert.equal(fitStageWidth({ ...base, availH: 700 + 200 }), 800); // reserveH = 200 bù đúng phần Timeline lấn
});

test('sàn khung 200 px (1.0): khung dọc 9:16 thu xuống được dưới 280 px khi chỗ còn lại hẹp', () => {
  assert.equal(STAGE_MIN_WIDTH, 200);
  // Chỗ còn lại cao 450 px: khung rộng khoảng (450 − 100 − 32 − 14) × 9/16 ≈ 171, kẹp ở sàn 200 (trước đây bị nâng lên 280).
  assert.equal(fitStageWidth({ availW: 2000, availH: 450, aspect: 9 / 16, chrome: 100, extra: 0 }), 200);
  // Chỗ còn lại rộng 230 px thì khung đúng 230 px.
  assert.equal(fitStageWidth({ availW: 230, availH: 2000, aspect: 9 / 16, chrome: 100, extra: 0 }), 230);
});
