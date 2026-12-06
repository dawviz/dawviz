import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EASING_NAMES, parseEase } from '@dawviz/render-core';
import { DEFAULT_BEZIER, EASE_BEZIER, LINEAR, bezierOf, clampBezier, common, easeName, easeSamples, graphRange, sameEase, LINEAR_HANDLES, displayBezier, fitBezier } from './easeCurve.ts';

test('bezierOf: chưa đặt = đều; tên trong bảng; cubicBezier; không biểu diễn được → null', () => {
  assert.deepEqual(bezierOf(undefined), LINEAR);
  assert.deepEqual(bezierOf('easeOutCubic'), [0.33, 1, 0.68, 1]);
  assert.deepEqual(bezierOf({ cubicBezier: [2, 5, -1, 0.5] }), [1, 2, 0, 0.5], 'kẹp x [0,1], y [-1,2]');
  assert.equal(bezierOf('easeOutBounce'), null);
  assert.equal(bezierOf('hold'), null);
  assert.equal(bezierOf({ steps: 4 }), null);
  for (const k of Object.keys(EASE_BEZIER)) assert.ok(EASING_NAMES.includes(k), `${k} là easing có tên của Render Core`);
});

test('bezier tương đương bám sát hàm thật (sai lệch ≤ 0,08)', () => {
  for (const [name, b] of Object.entries(EASE_BEZIER)) {
    const real = parseEase(name).fn, approx = parseEase({ cubicBezier: b }).fn;
    let worst = 0; for (let i = 0; i <= 50; i++) worst = Math.max(worst, Math.abs(real(i / 50) - approx(i / 50)));
    assert.ok(worst <= 0.08, `${name}: ${worst}`);
  }
});

test('clampBezier làm tròn 3 chữ số; easeName; sameEase', () => {
  assert.deepEqual(clampBezier([0.12345, 0.5, 0.98765, 1]), [0.123, 0.5, 0.988, 1]);
  assert.equal(easeName(undefined), 'linear');
  assert.equal(easeName('hold'), 'hold');
  assert.equal(easeName({ cubicBezier: DEFAULT_BEZIER }), 'custom');
  assert.ok(sameEase(undefined, 'linear'));
  assert.ok(sameEase({ cubicBezier: [0, 0, 1, 1] }, { cubicBezier: [0, 0, 1, 1] }));
  assert.ok(!sameEase('easeInQuad', 'easeOutQuad'));
});

test('lấy mẫu và miền trục y: chứa [0,1], nới theo vượt đà và tay nắm', () => {
  const s = easeSamples('linear', 4);
  assert.deepEqual(s.map(([x]) => x), [0, 0.25, 0.5, 0.75, 1]);
  const [lo, hi] = graphRange(s, LINEAR);
  assert.ok(lo < 0 && hi > 1 && lo > -0.1 && hi < 1.1);
  const back = graphRange(easeSamples('easeOutBack'), EASE_BEZIER.easeOutBack);
  assert.ok(back[1] >= 1.56, 'tay nắm y = 1,56 nằm trong miền');
});

test('common: giống hết → giá trị; khác → mixed; rỗng → undefined', () => {
  assert.equal(common([1, 1]), 1);
  assert.equal(common([1, 2]), 'mixed');
  assert.equal(common([]), undefined);
  assert.equal(common<unknown>([{ a: 1 }, { a: 1 }], (a, b) => JSON.stringify(a) === JSON.stringify(b)) !== 'mixed', true);
});

test('displayBezier: đều → tay cầm ở 1/3 và 2/3 (cùng đường); bảng/cubicBezier đúng; hold không có; còn lại xấp xỉ', () => {
  assert.deepEqual(displayBezier(undefined), { bezier: LINEAR_HANDLES, approx: false });
  assert.deepEqual(displayBezier('linear'), { bezier: LINEAR_HANDLES, approx: false });
  const f = parseEase({ cubicBezier: LINEAR_HANDLES }).fn;
  for (let i = 0; i <= 10; i++) assert.ok(Math.abs(f(i / 10) - i / 10) < 2e-3, 'cùng đường với linear');
  assert.deepEqual(displayBezier('easeOutCubic'), { bezier: [0.33, 1, 0.68, 1], approx: false });
  assert.deepEqual(displayBezier({ cubicBezier: [0.1, 0.2, 0.3, 0.4] }), { bezier: [0.1, 0.2, 0.3, 0.4], approx: false });
  assert.equal(displayBezier('hold'), null);
  for (const e of ['easeOutBounce', 'easeOutElasticQuarter', { steps: 4 }] as const) {
    const d = displayBezier(e)!;
    assert.equal(d.approx, true);
    assert.ok(d.bezier[0] >= 0 && d.bezier[0] <= 1 && d.bezier[2] >= 0 && d.bezier[2] <= 1);
  }
  assert.notEqual(displayBezier('easeOutBounce')!.bezier, displayBezier('easeOutBounce')!.bezier, 'bản sao, không dùng chung mảng');
});

test('fitBezier: tất định; ease đã là bezier thì fit lại gần đúng; không tệ hơn đường đều', () => {
  assert.deepEqual(fitBezier('easeOutBounce'), fitBezier('easeOutBounce'));
  const target = parseEase('easeInOutCubic').fn, rms = (b: readonly number[]) => {
    const g = parseEase({ cubicBezier: [b[0], b[1], b[2], b[3]] }).fn; let s = 0;
    for (let i = 1; i < 32; i++) { const d = g(i / 32) - target(i / 32); s += d * d; }
    return Math.sqrt(s / 31);
  };
  assert.ok(rms(fitBezier('easeInOutCubic')) < 0.01, 'fit easeInOutCubic');
  for (const e of ['easeOutBounce', 'easeOutElastic', 'easeInOutBack'] as const) {
    const fn = parseEase(e).fn, err = (b: readonly number[]) => { const g = parseEase({ cubicBezier: [b[0], b[1], b[2], b[3]] }).fn; let s = 0; for (let i = 1; i < 32; i++) { const d = g(i / 32) - fn(i / 32); s += d * d; } return s; };
    assert.ok(err(fitBezier(e)) <= err(LINEAR_HANDLES) + 1e-9, e);
  }
});
