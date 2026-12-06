import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyTimeSec, type KeyTime, type TempoPoint } from '@dawviz/render-core';
import { retime, sortByTime } from './keyTime.ts';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as TempoPoint[];
// tempo đổi giữa bài: 120 bpm tới tick 3840 (2 s), rồi 60 bpm và nhịp 3/4
const tm2 = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }, { tick: 3840, bpm: 60, timeSeconds: 2, timeSigNumerator: 3, timeSigDenominator: 4 }] as TempoPoint[];

test('retime: giữ loại mốc (giây, beat, tick, ô nhịp.phách)', () => {
  assert.deepEqual(retime({ sec: 1 }, 2.2345, tm), { sec: 2.235 });
  assert.deepEqual(retime({ beat: 1 }, 1.5, tm), { beat: 3 });
  assert.deepEqual(retime({ tick: 0 }, 0.5, tm), { tick: 960 });
  assert.deepEqual(retime({ tick: 0 }, 0.50001, tm), { tick: 960 }, 'tick làm tròn số nguyên');
  assert.deepEqual(retime({ bar: 1, beat: 1 }, 2.5, tm), { bar: 2, beat: 2 }, '120 BPM 4/4: 2,5 s = ô 2 phách 2');
  assert.deepEqual(retime({ beat: 5 }, -1, tm), { beat: 0 }, 'không âm');
});

test('retime: tempo và nhịp đổi giữa bài vẫn khớp thời điểm', () => {
  const ctx = { tempoMap: tm2 };
  for (const at of [{ beat: 0 }, { tick: 5 }, { bar: 1, beat: 1 }] as KeyTime[]) {
    for (const s of [0, 0.37, 1.9, 2, 2.5, 5.125, 9]) assert.ok(Math.abs(keyTimeSec(retime(at, s, tm2), ctx) - s) < 1e-3, `${JSON.stringify(at)} @ ${s}`);
  }
  // tick 3840 (2 s) = hết ô 1; từ đó 60 bpm và nhịp 3/4: 4 s = 2 phách sau = ô 2 phách 3
  assert.deepEqual(retime({ tick: 0 }, 4, tm2), { tick: 5760 });
  assert.deepEqual(retime({ bar: 1 }, 4, tm2), { bar: 2, beat: 3 });
  assert.deepEqual(retime({ bar: 1 }, 5, tm2), { bar: 3, beat: 1 }, 'hết ô 3/4 thì sang ô mới');
});

test('sortByTime: sắp theo thời điểm thật, ổn định', () => {
  const ks = [{ at: { sec: 3 }, value: 0 }, { at: { beat: 2 }, value: 1 }, { at: { sec: 1 }, value: 2 }, { at: { tick: 960 }, value: 3 }];
  assert.deepEqual(sortByTime(ks, tm).map((k) => k.value), [3, 1, 2, 0], 'beat 2 = 1 s đứng trước giây 1 vì cùng mốc thì giữ thứ tự cũ');
});
