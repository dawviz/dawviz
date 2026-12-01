// Piano Roll: nảy nhẹ khi nốt bắt đầu (bounceAmount/bounceMs) và nốt sắp tới đậm dần (revealFade), 0.15.0.
// Nốt synthAst tính bằng phách: 120 BPM → 0,5 s/phách; nốt C4 bắt đầu ở 1 s, dài 2 s.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutPianoRoll, buildIndex, resolveNoteStyle, defaultStyleConfig } from '../src/index.ts';
import { synthAst } from './helpers.ts';

const index = buildIndex(synthAst({ tracks: [{ name: 'a', color: '#f00', notes: [[60, 2, 4, 90], [62, 10, 2, 90]] }], duration: 8 }).tracks, 8);
const tm = [{ tick: 0, bpm: 120 } as never];
const o = { width: 800, height: 120, windowSeconds: 8, playheadRatio: 0, pitchMin: 60, pitchMax: 65 };
const styleWith = (p: object) => ({ ...defaultStyleConfig(), base: { ...defaultStyleConfig().base, ...p } });
const yAt = (t: number, st?: object, extra: object = {}) => layoutPianoRoll(index, tm, t, { ...o, style: st ? styleWith(st) : undefined, ...extra }).find((r) => r.pitch === 60)!.y;

test('bounce: amount = 0 (mặc định) không đổi toạ độ; chuẩn hoá về miền 0–40, 50–2000 ms', () => {
  const base = layoutPianoRoll(index, tm, 1.1, o), off = layoutPianoRoll(index, tm, 1.1, { ...o, style: styleWith({ bounceAmount: 0, bounceMs: 900 }) });
  assert.deepEqual(off, base);
  const st = resolveNoteStyle(styleWith({ bounceAmount: 99, bounceMs: 1 }), 'x');
  assert.equal(st.bounceAmount, 40); assert.equal(st.bounceMs, 50);
  assert.equal(resolveNoteStyle(undefined, 'x').bounceAmount, 0); assert.equal(resolveNoteStyle(undefined, 'x').bounceMs, 450);
});

test('bounce: tụt nhanh ở ~25% đầu rồi hồi chậm về 0; chỉ trong cửa sổ ms; chỉ đổi y', () => {
  const st = { bounceAmount: 6, bounceMs: 400 }, y0 = yAt(0.5);
  assert.equal(yAt(0.99, st), y0, 'trước khi nốt bắt đầu');
  assert.ok(Math.abs(yAt(1, st) - y0) < 1e-9, 'tại start chưa dời');
  assert.ok(Math.abs(yAt(1.1, st) - (y0 + 6)) < 1e-9, 'đáy tại 25% của 400 ms');
  const mid = yAt(1.25, st) - y0; assert.ok(mid > 0 && mid < 6, 'đang hồi');
  assert.ok(yAt(1.05, st) - y0 > 0 && yAt(1.4, st) - y0 < mid, 'hồi đơn điệu');
  assert.equal(yAt(1.4, st), y0, 'hết cửa sổ ms'); assert.equal(yAt(2, st), y0);
  const a = layoutPianoRoll(index, tm, 1.1, o).find((r) => r.pitch === 60)!, b = layoutPianoRoll(index, tm, 1.1, { ...o, style: styleWith(st) }).find((r) => r.pitch === 60)!;
  assert.deepEqual({ ...b, y: 0 }, { ...a, y: 0 });
  assert.deepEqual(layoutPianoRoll(index, tm, 1.1, { ...o, style: styleWith(st) }), layoutPianoRoll(index, tm, 1.1, { ...o, style: styleWith(st) }), 'tất định');
});

test('revealFade: nốt sắp tới đậm dần theo khoảng cách tới vạch phát; tắt thì giữ màu sắp tới', () => {
  const style = styleWith({ playedColor: '#383838', activeColor: '#383838', upcomingColor: '#C4C4C4' }), pg = { pageStart: 0, revealAhead: 1 };
  const col = (t: number, fade?: boolean) => layoutPianoRoll(index, tm, t, { ...o, style, ...pg, revealFade: fade }).find((r) => r.pitch === 60)!.color;
  assert.equal(col(0.5), '#C4C4C4'); assert.equal(col(0.5, false), '#C4C4C4');
  const far = parseInt(col(0.01, true).slice(1, 3), 16), near = parseInt(col(0.99, true).slice(1, 3), 16), mid = parseInt(col(0.5, true).slice(1, 3), 16);
  assert.ok(far > mid && mid > near && near >= 0x38 && far <= 0xc4, `${far} ${mid} ${near}`);
});
