import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileTrack, keyTimeSec, type KeyAnimation } from '@dawviz/render-core';
import { keyVelocity, setVelocity as sv } from './graphEditor.ts';
import {
  alignKeys, bakePath, bakeSpan, flattenKeys, followHandle, fromNorm, interpOfKeys, isAligned, keysInRect, normRange, retime, sampleAccel, scaleFactor,
  scaleKeys, setInterp, spreadLabels, toNorm, trackAccel,
} from './graphOps.ts';

const TM = [{ tick: 0, bpm: 120, num: 4, den: 4, timeSeconds: 0 }] as never;
const near = (a: number, b: number, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} ≈ ${b}`);
// 0 → 100 → 50: hai đoạn đều, vận tốc vào 50/s, ra −25/s
const A: KeyAnimation = { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 100 }, { at: { sec: 4 }, value: 50 }] };

test('chuẩn hoá: mỗi đường về 0–1 theo tầm riêng; đường phẳng nằm giữa; đổi ngược ra giá trị thật', () => {
  const r = normRange([[0, 10], [1, 30]], [20]);
  assert.deepEqual(r, [10, 30]);
  assert.equal(toNorm(20, r), 0.5);
  assert.equal(fromNorm(0.25, r), 15);
  const flat = normRange([[0, 5], [1, 5]]);
  assert.equal(toNorm(5, flat), 0.5);
  assert.deepEqual(normRange([]), [0, 1]);
});

test('nhãn mép phải: không chồng nhau, giữ thứ tự, nằm trong vùng vẽ', () => {
  const y = spreadLabels([50, 52, 51, 200], 12, 20, 120);
  assert.equal(y[0], 50); assert.equal(y[2], 62); assert.equal(y[1], 74); assert.equal(y[3], 120);
  const packed = spreadLabels([118, 119, 120], 12, 20, 120);
  assert.deepEqual(packed, [96, 108, 120]);
});

test('khung kéo chọn: lấy keyframe trong khung, kéo theo chiều nào cũng được', () => {
  const pts = [{ ref: 'a#0', x: 10, y: 10 }, { ref: 'a#1', x: 50, y: 40 }, { ref: 'b#0', x: 90, y: 10 }];
  assert.deepEqual(keysInRect(pts, 60, 50, 0, 0), ['a#0', 'a#1']);
});

test('Flatten: vận tốc vào/ra = 0, giữ ảnh hưởng; Align: vào = ra = trung bình; keyframe một phía giữ nguyên', () => {
  const f = flattenKeys(A, TM, [1]);
  const kv = keyVelocity(f, TM, 1);
  assert.equal(kv.inVel, 0); assert.equal(kv.outVel, 0);
  near(kv.inInf!, 0.33, 0.01); near(kv.outInf!, 0.33, 0.01);
  const al = alignKeys(A, TM, [1]);
  const kv2 = keyVelocity(al, TM, 1);
  near(kv2.inVel!, 12.5, 0.05); near(kv2.outVel!, 12.5, 0.05);
  assert.ok(isAligned(kv2));
  assert.ok(!isAligned(keyVelocity(A, TM, 1)));
  assert.deepEqual(alignKeys(A, TM, [0]), A);
  // một phía phẳng (dv = 0): cả hai về 0
  const B: KeyAnimation = { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 1 }, value: 10 }, { at: { sec: 2 }, value: 10 }] };
  const kb = keyVelocity(alignKeys(B, TM, [1]), TM, 1);
  assert.equal(kb.inVel, 0); assert.equal(kb.outVel, 0);
});

test('tay cầm liên kết: keyframe thẳng hàng thì tay bên kia đi theo; tách rời (broken) thì không', () => {
  const aligned = alignKeys(A, TM, [1]);
  const before = keyVelocity(aligned, TM, 1);
  // kéo tay vào: đặt vận tốc vào 30
  const after = sv(aligned, TM, 1, 'in', 30, null);
  const linked = keyVelocity(followHandle(aligned, after, TM, 1, 'in'), TM, 1);
  near(linked.inVel!, 30, 0.05); near(linked.outVel!, 30, 0.05);
  near(linked.outInf!, before.outInf!, 1e-3);
  const broken = keyVelocity(followHandle(aligned, after, TM, 1, 'in', true), TM, 1);
  near(broken.outVel!, before.outVel!, 0.05);
  // không thẳng hàng từ trước: không đi theo
  const notAl = keyVelocity(followHandle(A, sv(A, TM, 1, 'in', 30, null), TM, 1, 'in'), TM, 1);
  near(notAl.outVel!, -25, 0.05);
});

test('đổi cách đi hàng loạt: linear bỏ trường interp; đọc chung hoặc "mixed"', () => {
  const h = setInterp(A, [0, 1], 'hold');
  assert.equal(h.keys[0].interp, 'hold'); assert.equal(h.keys[1].interp, 'hold'); assert.equal(h.keys[2].interp, undefined);
  assert.equal(interpOfKeys(h, [0, 1]), 'hold');
  assert.equal(interpOfKeys(h, [1, 2]), 'mixed');
  assert.equal(interpOfKeys(h, []), undefined);
  const l = setInterp(h, [0], 'linear');
  assert.ok(!('interp' in l.keys[0]));
});

test('retime giữ loại mốc: giây, phách, tick, ô nhịp.phách', () => {
  const ctx = { tempoMap: TM };
  assert.deepEqual(retime({ sec: 1 }, 1.2345, TM), { sec: 1.235 });
  assert.deepEqual(retime({ beat: 0 }, 1.5, TM), { beat: 3 }); // 120 bpm: phách 0,5 s
  assert.deepEqual(retime({ tick: 0 }, 1, TM), { tick: 1920 });
  const bb = retime({ bar: 1, beat: 1 }, 2.75, TM) as { bar: number; beat: number }; // ô nhịp 2 s: 2,75 s = ô 2, phách 2,5
  assert.equal(bb.bar, 2); near(bb.beat, 2.5, 1e-3);
  near(keyTimeSec(bb, ctx), 2.75, 1e-3);
});

test('co giãn vùng chọn: quanh mép đối diện, giữ mốc nhạc, chỉ số mới theo thứ tự thời gian', () => {
  const M: KeyAnimation = { keys: [{ at: { sec: 1 }, value: 0 }, { at: { beat: 4 }, value: 1 }, { at: { sec: 3 }, value: 2 }, { at: { sec: 5 }, value: 3 }] };
  const r = scaleKeys(M, [0, 1, 2], 1, 2, 10, TM); // 1 s, 2 s, 3 s → 1 s, 3 s, 5 s
  assert.deepEqual(r.anim.keys.map((k) => k.at), [{ sec: 1 }, { beat: 6 }, { sec: 5 }, { sec: 5 }]);
  assert.deepEqual(r.idx, [0, 1, 2]);
  const shrink = scaleKeys(M, [2, 3], 3, 0.5, 10, TM); // 5 s → 4 s
  assert.deepEqual(shrink.anim.keys[3].at, { sec: 4 });
  near(scaleFactor(1, 3, 5), 2, 1e-9);
  assert.ok(scaleFactor(1, 3, 0) > 0); // không lật chiều
  near(scaleFactor(1, 3, 1) * 2, 1 / 30, 1e-9);
});

test('gia tốc: đoạn đều = 0 (không gai ở keyframe), easeInQuad = hằng 2·dv/h²; tất định', () => {
  const lin = sampleAccel(A, TM, 0, 4, 40);
  for (const [, y] of lin) near(y, 0, 1e-2);
  const Q: KeyAnimation = { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 100, ease: 'easeInQuad' }] };
  const ct = compileTrack(Q, { tempoMap: TM });
  near(trackAccel(ct, 1), 50, 0.5); // 100·u², u = t/2 → 25 t² → 50
  near(trackAccel(ct, 0.001), 50, 0.5);
  assert.equal(trackAccel(ct, 3), 0);
  assert.deepEqual(sampleAccel(Q, TM, 0, 2, 10), sampleAccel(Q, TM, 0, 2, 10));
});

test('Bake: theo khoảng hiển thị của lớp; mốc giây mỗi khung; rút gọn; quá 256 thì nới ngưỡng', () => {
  assert.deepEqual(bakeSpan([], 10), [0, 10]);
  assert.deepEqual(bakeSpan([{ from: 2, to: 4 }, { from: 6, to: 20 }], 10), [2, 10]);
  const r = bakePath('number', (t) => 3 * t, [2, 4], TM)!;
  assert.equal(r.keys, 2);
  assert.deepEqual(r.anim.keys.map((k) => k.at), [{ sec: 2 }, { sec: 4 }]);
  const noisy = bakePath('number', (t) => Math.sin(t * 40) * 10 + ((t * 30) % 2), [0, 60], TM, 0)!;
  assert.ok(noisy.keys <= 256); assert.ok(noisy.raised);
  assert.equal(bakePath('number', () => undefined, [0, 1], TM), null);
});
