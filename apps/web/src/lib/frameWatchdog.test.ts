// T-30: watchdog thời gian thật (thuần, đồng hồ tiêm vào).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FRAME_LIMITS, createStallMonitor, isFrameOverdue } from './frameWatchdog.ts';

const fakeTimers = () => {
  let now = 0, id = 0; const q = new Map<number, { at: number; fn: () => void }>();
  return {
    set: (fn: () => void, ms: number) => { q.set(++id, { at: now + ms, fn }); return id; },
    clear: (h: unknown) => { q.delete(h as number); },
    advance(ms: number) { const end = now + ms; for (;;) { const next = [...q.entries()].filter(([, v]) => v.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!next) break; now = next[1].at; q.delete(next[0]); next[1].fn(); } now = end; },
  };
};
const L = { exportStartMs: 100, exportStallMs: 10, exportFinalizeMs: 500 };

test('ngưỡng có cơ sở: cách khung chậm nhất đo được (SPIKE-5: 45,5 ms) ít nhất 40 lần', () => {
  assert.ok(FRAME_LIMITS.previewMs >= 40 * 45.5);
  assert.ok(FRAME_LIMITS.exportStallMs >= 200 * 45.5);
  assert.ok(FRAME_LIMITS.exportStartMs > FRAME_LIMITS.exportStallMs && FRAME_LIMITS.exportFinalizeMs > FRAME_LIMITS.exportStallMs);
});
test('isFrameOverdue: chỉ khi vượt ngưỡng; NaN không báo', () => {
  assert.equal(isFrameOverdue(16), false); assert.equal(isFrameOverdue(FRAME_LIMITS.previewMs), false); assert.equal(isFrameOverdue(FRAME_LIMITS.previewMs + 1), true);
  assert.equal(isFrameOverdue(NaN), false);
});
test('createStallMonitor: im lặng quá hạn → báo đúng một lần với pha; beat hẹn lại; pha start dùng hạn dài rồi chuyển sang run', () => {
  const t = fakeTimers(), seen: Array<[string, number]> = [];
  const m = createStallMonitor((p, ms) => seen.push([p, ms]), L, t);
  t.advance(99); assert.equal(seen.length, 0);       // còn trong hạn khởi động
  m.beat();                                            // khung đầu xong → pha run (10 ms)
  t.advance(9); m.beat(); t.advance(9); m.beat();      // tiến độ đều: không báo
  assert.equal(seen.length, 0);
  t.advance(11); assert.deepEqual(seen, [['run', 10]]);
  t.advance(1000); assert.equal(seen.length, 1);       // chỉ một lần
});
test('createStallMonitor: pha finalize nới hạn; stop() huỷ hẳn', () => {
  const t = fakeTimers(), seen: string[] = [];
  const m = createStallMonitor((p) => seen.push(p), L, t);
  m.beat(); m.phase('finalize');
  t.advance(400); assert.equal(seen.length, 0);
  t.advance(101); assert.deepEqual(seen, ['finalize']);
  const t2 = fakeTimers(), s2: string[] = [];
  const m2 = createStallMonitor((p) => s2.push(p), L, t2); m2.stop(); t2.advance(10_000); assert.equal(s2.length, 0);
});
