import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rangeBarcode, binNotes, songBarcode, trackBarcode, barHeight, sinePoints, barcodeKey } from './barcode.ts';

const at = (...s: number[]) => s.map((x) => ({ start: x, end: x + 0.1 }));
const sum = (a: ArrayLike<number>) => Array.from(a).reduce((x, y) => x + y, 0);

test('binNotes: nốt rơi đúng cột, đếm theo nốt bắt đầu', () => {
  const b = binNotes(at(0, 0.5, 1.5, 1.6, 1.9), 2, 4); // cột rộng 0,5 s
  assert.deepEqual(Array.from(b.counts), [1, 1, 0, 3]);
  assert.equal(b.max, 3);
});
test('binNotes: biên đầu và cuối (start = duration vào cột cuối)', () => {
  const b = binNotes(at(0, 2), 2, 4);
  assert.deepEqual(Array.from(b.counts), [1, 0, 0, 1]);
});
test('binNotes: nốt ngoài khoảng, NaN bị bỏ', () => {
  const b = binNotes([...at(-0.1, 2.01, NaN), ...at(1)], 2, 4);
  assert.equal(sum(b.counts), 1);
});
test('binNotes: duration 0, âm hoặc 0 cột cho mảng rỗng', () => {
  assert.equal(sum(binNotes(at(0), 0, 4).counts), 0);
  assert.equal(binNotes(at(0), 0, 4).counts.length, 4);
  assert.equal(binNotes(at(0), 2, 0).counts.length, 0);
  assert.equal(binNotes(at(0), -1, 3).max, 0);
});
test('binNotes: chuẩn hoá log, cột max = 1, cột trống = 0, đơn điệu', () => {
  const b = binNotes([...at(0), ...at(0.6, 0.6), ...at(1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1)], 1.5, 3);
  assert.equal(b.density[2], 1); assert.equal(b.density.length, 3);
  assert.ok(b.density[0] > 0 && b.density[0] < b.density[1] && b.density[1] < 1);
  assert.equal(binNotes([], 1, 3).density[0], 0);
  // cột dày 1000 lần không lấn át: cột đơn lẻ vẫn >= 0.1
  const many = binNotes([...at(0), ...Array.from({ length: 1000 }, () => ({ start: 1, end: 1 }))], 2, 2);
  assert.ok(many.density[0] > 0.09);
});
test('binNotes: bão hoà Uint16', () => {
  const b = binNotes(Array.from({ length: 70000 }, () => ({ start: 0, end: 0 })), 1, 1);
  assert.equal(b.counts[0], 65535);
});

const ast = {
  meta: { totalDurationSeconds: 2 },
  tracks: [
    { id: 'a', notes: [{ startTimeSeconds: 0, endTimeSeconds: 1 }, { startTimeSeconds: 1.5, endTimeSeconds: 2 }] },
    { id: 'b', notes: [{ startTimeSeconds: 0.2, endTimeSeconds: 0.4 }] },
  ],
} as never;

test('songBarcode: track ẩn không góp vào cả bài', () => {
  assert.equal(sum(songBarcode(ast, 4).counts), 3);
  assert.equal(sum(songBarcode(ast, 4, (id) => id !== 'b', 'hide:b').counts), 2);
});
test('trackBarcode: một track, dù ẩn; track lạ cho rỗng', () => {
  assert.deepEqual(Array.from(trackBarcode(ast, 'b', 4).counts), [1, 0, 0, 0]);
  assert.equal(trackBarcode(ast, 'zz', 4).max, 0);
});
test('bộ nhớ đệm: cùng khoá trả cùng đối tượng, khác khoá thì không', () => {
  assert.equal(songBarcode(ast, 8), songBarcode(ast, 8));
  assert.notEqual(songBarcode(ast, 8), songBarcode(ast, 9));
  assert.notEqual(songBarcode(ast, 8, undefined, 'x'), songBarcode(ast, 8));
  assert.equal(trackBarcode(ast, 'a', 8), trackBarcode(ast, 'a', 8));
  assert.equal(barcodeKey(null, 8.9, 'k'), '*|8|k');
});
test('barHeight: 0 khi trống, từ sàn tới 1', () => {
  assert.equal(barHeight(0), 0); assert.equal(barHeight(1), 1); assert.ok(barHeight(0.01) >= 0.3);
});
test('sinePoints: số điểm, biên độ theo mật độ, không ra ngoài khung', () => {
  const p = sinePoints([0, 1], 100, 56);
  assert.equal(p.length, 101 * 2); assert.equal(p[0], 0); assert.equal(p[200], 100);
  for (let i = 1; i < p.length; i += 2) assert.ok(p[i] >= 0 && p[i] <= 56);
  const dev = (a: Float32Array, from: number, to: number) => Math.max(...Array.from({ length: to - from }, (_, i) => Math.abs(a[2 * (from + i) + 1] - 28)));
  assert.ok(dev(p, 70, 100) > dev(p, 0, 30)); // nửa cuối mật độ cao hơn
  assert.equal(sinePoints([], 0, 56).length, 0);
  assert.ok(sinePoints([], 50, 56).length > 0); // không có mật độ vẫn có đường (sàn)
});
test('hiệu năng: binNotes 500.000 nốt (ngưỡng rộng)', () => {
  const N = 500_000, notes = Array.from({ length: N }, (_, i) => ({ start: (i * 7919 % N) / N * 300, end: 0 }));
  const t0 = performance.now(); const b = binNotes(notes, 300, 1600); const ms = performance.now() - t0;
  console.log(`binNotes 500k nốt x 1600 cột: ${ms.toFixed(2)} ms`);
  assert.equal(sum(b.counts), N); assert.ok(ms < 500);
});

test('rangeBarcode: chỉ gom nốt trong đoạn đang thấy, cột tính trong đoạn đó (Timeline phóng to không vẽ canvas cả bài)', () => {
  const ast = { meta: { totalDurationSeconds: 100 }, tracks: [{ id: 'a', notes: [1, 42, 42.5, 43.9, 80].map((s) => ({ startTimeSeconds: s, endTimeSeconds: s + 0.1 })) }] } as never;
  const b = rangeBarcode(ast, 4, 42, 44);
  assert.deepEqual([...b.counts], [1, 1, 0, 1]); // mỗi cột 0,5 s: 42 ở cột 0, 42,5 ở cột 1, 43,9 ở cột cuối; 1 và 80 ngoài đoạn
  assert.equal(rangeBarcode(ast, 4, 42, 44, (id) => id !== 'a', 'a').max, 0);
});
