// Ô vị trí nhạc của thanh phát: `ô.phách.phần tư phách` ↔ giây theo tempo map và dấu nhịp của dự án.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barPosAt, buildBarGrid, type TempoPoint } from '@dawviz/render-core';
import { barStartTick, gridSecToTick, gridTickToSec, parseBarPosInput } from './barPosText.ts';

const pt = (tick: number, timeSeconds: number, bpm: number, num = 4, den = 4) => ({ tick, timeSeconds, bpm, timeSigNumerator: num, timeSigDenominator: den }) as unknown as TempoPoint;
// 120 BPM 4/4 (ô = 2 s) trong 4 ô; từ ô 5 (tick 15360, 8 s): 3/4 (ô = 1,5 s); từ ô 9 (tick 26880, 14 s) đổi tempo 60 BPM, vẫn 3/4 (ô = 3 s).
const g = buildBarGrid([pt(0, 0, 120), pt(15360, 8, 120, 3, 4), pt(26880, 14, 60, 3, 4)], 960);
const near = (a: number | null, b: number) => { assert.ok(a !== null, 'null'); assert.ok(Math.abs((a as number) - b) < 1e-9, `${a} ≠ ${b}`); };
const D = 100;

test('tuyệt đối: ô, ô.phách, ô.phách.phần tư phách, số 0 đứng đầu', () => {
  near(parseBarPosInput('1', g, 0, D), 0);
  near(parseBarPosInput('2', g, 0, D), 2);
  near(parseBarPosInput('2.3', g, 0, D), 3);
  near(parseBarPosInput('2.3.3', g, 0, D), 3.25); // phần tư phách thứ 3 = +2/4 phách = +0,25 s
  near(parseBarPosInput('012.3.3', g, 0, D), 23 + 2 + 0.5); // ô 12 = 14 + 3 × 3 s; phách 3 = +2 s; phần tư thứ 3 ở 60 BPM = +0,5 s
});

test('đổi nhịp giữa bài: ô 3/4 dài 1,5 s ở 120 BPM, đổi tempo 60 BPM từ ô 9', () => {
  near(parseBarPosInput('5', g, 0, D), 8);
  near(parseBarPosInput('6', g, 0, D), 9.5);
  near(parseBarPosInput('9', g, 0, D), 14);
  near(parseBarPosInput('10', g, 0, D), 17);
  near(parseBarPosInput('10.2', g, 0, D), 18);
  assert.equal(parseBarPosInput('6.4', g, 0, D), null, 'ô 3/4 không có phách 4');
  assert.equal(parseBarPosInput('1.1.5', g, 0, D), null, 'phần tư phách chỉ 1–4');
  assert.equal(parseBarPosInput('1.1.0', g, 0, D), null, 'phần tư phách đếm từ 1');
  // Khớp ngược với barPosAt (vị trí thanh phát hiện): phần tư phách thứ 2 = 240 tick.
  const p = barPosAt(g, parseBarPosInput('10.2.2', g, 0, D) as number);
  assert.deepEqual([p.bar, p.beat, p.sub], [10, 2, 240]);
});

test('tương đối: +=, -= theo ô nhịp và phách, giữ chỗ trong ô', () => {
  near(parseBarPosInput('+=2', g, 1, D), 5);         // ô 1 + 1 s → ô 3 + 1 s
  near(parseBarPosInput('-=1.2', g, 5, D), 2);       // ô 3 + 1 s → ô 2 + 1 s → lùi 2 phách (1 s)
  near(parseBarPosInput('+=0.1', g, 0, D), 0.5);
  near(parseBarPosInput('+=0.0.2', g, 0, D), 0.25);
  near(parseBarPosInput('+=1', g, 7, D), 8 + 1);     // ô 4 + 1 s → ô 5 (3/4) + 1 s
  near(parseBarPosInput('+=1', g, 7.9, D), 9.5); // chỗ trong ô 1,9 s > ô 3/4 dài 1,5 s → kẹp ở cuối ô đích
  near(parseBarPosInput('+=1', g, 13, D), 15);     // ô 8 (12,5 s) + 1 phách (0,5 s) → ô 9 (14 s, 60 BPM) + 1 phách (1 s)
});

test('kẹp trong [0, thời lượng]; chuỗi sai → null', () => {
  near(parseBarPosInput('-=5', g, 3, D), 0);
  near(parseBarPosInput('999', g, 0, 30), 30);
  for (const bad of ['', 'abc', '0', '1.0', '1.2.3.4', '+=', '*=2', '1..2', '-1']) assert.equal(parseBarPosInput(bad, g, 0, D), null, bad);
});

test('tick ↔ giây khớp hai chiều', () => {
  for (const s of [0, 1.234, 8, 11.9, 14, 20.5]) near(gridTickToSec(g, gridSecToTick(g, s)), s);
  assert.equal(barStartTick(g, 4), 15360);
  assert.equal(barStartTick(g, 5), 15360 + 2880);
});
