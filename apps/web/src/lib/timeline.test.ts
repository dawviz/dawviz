import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBarGrid } from '@dawviz/render-core';
import type { KeyAnimation, TempoPoint } from '@dawviz/render-core';
import {
  MAX_PPS, beatTimes, clampPps, clampShift, fitPps, groupRefs, keyAt, keyRef, keySecs, keysInBox, moveKeys, nextKey, parseKeyRef, prevKey,
  barTicks, laneWheel, removeKeys, rulerLabel, rulerStep, rulerTicks, snapTime, timeToX, valueAt, xToTime, zoomAround,
} from './timeline.ts';

const TEMPO: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120, timeSigNumerator: 4, timeSigDenominator: 4 }]; // 1 phách = 0,5 s
const anim = (...secs: number[]): KeyAnimation => ({ keys: secs.map((s, i) => ({ at: { sec: s }, value: i * 10 })) });

test('toạ độ ↔ thời gian: đi lại khớp, kẹp trong [0, thời lượng]', () => {
  assert.equal(timeToX(2.5, 100), 250);
  assert.equal(xToTime(250, 100, 10), 2.5);
  assert.equal(xToTime(-40, 100, 10), 0);
  assert.equal(xToTime(5000, 100, 10), 10);
  for (const t of [0, 0.123, 7.5, 10]) assert.ok(Math.abs(xToTime(timeToX(t, 37.3), 37.3, 10) - t) < 1e-9);
});

test('thu phóng: vừa khung, kẹp, giữ thời điểm dưới con trỏ', () => {
  assert.equal(fitPps(1000, 100), 10);
  assert.equal(fitPps(1000, 0), 100);
  assert.equal(clampPps(1, 10), 10, 'không nhỏ hơn vừa khung');
  assert.equal(clampPps(1e9, 10), MAX_PPS);
  const z = zoomAround(10, 2, 300, 200, 10); // t dưới con trỏ = (200 + 300) / 10 = 50 s
  assert.equal(z.pps, 20);
  assert.ok(Math.abs((z.scrollLeft + 300) / z.pps - 50) < 1e-9);
  assert.equal(zoomAround(10, 0.1, 100, 0, 10).scrollLeft, 0, 'không cuộn âm');
});

test('thước: bước theo thu phóng, mốc và nhãn', () => {
  assert.equal(rulerStep(10), 10); // 10 px/s → 10 s = 100 px ≥ 72
  assert.equal(rulerStep(1000), 0.1);
  assert.deepEqual(rulerTicks(0, 2, 0.5), [0, 0.5, 1, 1.5, 2]);
  assert.deepEqual(rulerTicks(3.2, 5, 1), [3, 4, 5]);
  assert.equal(rulerLabel(75, 5), '1:15');
  assert.equal(rulerLabel(1.5, 0.5), '0:01.5');
  assert.equal(rulerLabel(0.25, 0.05), '0:00.25');
});

test('mốc keyframe theo nhạc đổi ra giây; giá trị tại t đúng như Render Core', () => {
  const a: KeyAnimation = { keys: [{ at: { sec: 0 }, value: 0 }, { at: { beat: 4 }, value: 100 }] };
  assert.deepEqual(keySecs(a, TEMPO), [0, 2]);
  assert.equal(valueAt(a, 1, TEMPO), 50);
  assert.deepEqual(beatTimes(TEMPO, 2), [0, 0.5, 1, 1.5, 2]);
});

test('bắt dính: đích gần nhất trong 6 px, xa hơn thì giữ', () => {
  assert.deepEqual(snapTime(1.04, [1, 2], 100), { t: 1, snapped: true }); // 4 px
  assert.deepEqual(snapTime(1.1, [1, 2], 100), { t: 1.1, snapped: false }); // 10 px
  assert.equal(snapTime(1.02, [1, 1.03], 100).t, 1.03, 'chọn đích gần nhất');
});

test('moveKeys: dời nhiều keyframe, sắp lại, trả đúng chỉ số mới; kẹp biên', () => {
  const a = anim(0, 1, 2, 3);
  const m = moveKeys(a, [0], 2.5, 10, TEMPO); // keyframe 0 (giá trị 0) nhảy qua 1 và 2
  assert.deepEqual(m.anim.keys.map((k) => (k.at as { sec: number }).sec), [1, 2, 2.5, 3]);
  assert.deepEqual(m.idx, [2]);
  assert.equal(m.anim.keys[2].value, 0, 'đúng keyframe đã dời');
  const two = moveKeys(a, [1, 2], -0.5, 10, TEMPO);
  assert.deepEqual(two.anim.keys.map((k) => (k.at as { sec: number }).sec), [0, 0.5, 1.5, 3]);
  assert.deepEqual(two.idx, [1, 2]);
  assert.equal((moveKeys(a, [3], 50, 10, TEMPO).anim.keys[3].at as { sec: number }).sec, 10);
  const music = moveKeys({ keys: [{ at: { beat: 2 }, value: 1 }] }, [0], 0.25, 10, TEMPO);
  assert.deepEqual(music.anim.keys[0].at, { beat: 2.5 }, 'mốc theo nhạc giữ loại mốc khi dời (120 bpm: 0,25 s = 0,5 phách)');
  const mix: KeyAnimation = { keys: [{ at: { sec: 0 }, value: 0 }, { at: { beat: 2 }, value: 1 }, { at: { tick: 960 }, value: 2 }, { at: { bar: 2, beat: 1 }, value: 3 }] };
  const mv = moveKeys(mix, [1, 2, 3], 0.5, 10, TEMPO); // dời cả ba mốc nhạc thêm 0,5 s = 1 phách
  assert.deepEqual(mv.anim.keys.map((k) => k.at), [{ sec: 0 }, { tick: 1920 }, { beat: 3 }, { bar: 2, beat: 2 }]);
  assert.deepEqual(mv.idx, [1, 2, 3]);
  assert.deepEqual(moveKeys(mix, [0], 0.4, 10, TEMPO).anim.keys[0].at, { sec: 0.4 }, 'mốc giây giữ giây');
  assert.equal(clampShift([1, 3], -5, 10), -1);
  assert.equal(clampShift([1, 3], 20, 10), 7);
  assert.equal(clampShift([1, 3], 0.5, 10), 0.5);
});

test('removeKeys: bỏ nhiều; hết thì null', () => {
  assert.deepEqual(removeKeys(anim(0, 1, 2), [0, 2])!.keys.map((k) => k.value), [10]);
  assert.equal(removeKeys(anim(0, 1), [0, 1]), null);
});

test('vùng chọn: khoá, nhóm theo thuộc tính, chọn bằng hộp', () => {
  assert.equal(keyRef('lines.played.x', 3), 'lines.played.x#3');
  assert.deepEqual(parseKeyRef('lines.played.x#3'), { path: 'lines.played.x', i: 3 });
  assert.equal(parseKeyRef('rác'), null);
  assert.deepEqual([...groupRefs(['a#2', 'b#0', 'a#0'])], [['a', [0, 2]], ['b', [0]]]);
  const rows = [{ path: 'a', times: [0, 1, 2] }, { path: 'b', times: [0.5, 1.5] }, { path: 'c', times: [1] }];
  assert.deepEqual(keysInBox(rows, 1, 0, 2.2, 0.9), ['a#1', 'a#2', 'b#1'], 'hộp kéo ngược chiều vẫn đúng');
});

test('đi tới keyframe trước/sau, keyframe tại vạch phát', () => {
  const ts = [0, 1, 2];
  assert.equal(prevKey(ts, 1), 0);
  assert.equal(nextKey(ts, 1), 2);
  assert.equal(prevKey(ts, 0), null);
  assert.equal(nextKey(ts, 2), null);
  assert.equal(keyAt(ts, 1.001), 1);
  assert.equal(keyAt(ts, 1.5), -1);
});

test('sao chép/dán keyframe: dán tại vạch phát giữ khoảng cách; trùng mốc thì thay; ngoài bài hoặc đường dẫn không nhận thì bỏ', async () => {
  const { copyKeys, pasteKeys } = await import('./timeline.ts');
  const TM: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120 }];
  const anim = {
    'layout.x': { keys: [{ at: { sec: 1 }, value: 10 }, { at: { sec: 2 }, value: 20, ease: 'easeInQuad' as const }, { at: { sec: 5 }, value: 50 }] },
    opacity: { keys: [{ at: { beat: 4 }, value: 0.5 }] }, // beat 4 ở 120 BPM = 2 s
  };
  const clip = copyKeys(anim, ['layout.x#1', 'layout.x#0', 'opacity#0'], TM)!;
  assert.deepEqual(clip.keys.map((k) => [k.path, k.dt]).sort(), [['layout.x', 0], ['layout.x', 1], ['opacity', 1]]);
  assert.equal(copyKeys(anim, [], TM), null);
  const r = pasteKeys(anim, clip, 4.5, 6, () => true, 256, { tempoMap: TM });
  assert.deepEqual(r.changes['layout.x'].keys.map((k) => [(k.at as { sec: number }).sec, k.value]), [[1, 10], [2, 20], [4.5, 10], [5, 50], [5.5, 20]]);
  assert.equal(r.changes['layout.x'].keys[4].ease, 'easeInQuad'); // đường cong đi theo
  assert.deepEqual(r.changes.opacity.keys.map((k) => JSON.stringify(k.at)).sort(), ['{"beat":11}', '{"beat":4}']); // thứ tự trong mảng không quan trọng (Render Core sắp theo thời gian)
  assert.equal(r.refs.length, 3);
  // trùng mốc: thay giá trị; vượt cuối bài: bỏ; đường dẫn không nhận: bỏ
  const r2 = pasteKeys(anim, clip, 1, 1.5, (p) => p !== 'opacity');
  assert.deepEqual(r2.changes['layout.x'].keys.map((k) => k.value), [10, 20, 50]);
  assert.equal(r2.skipped, 2);
  // đường dẫn chưa animate: tạo mới, giữ kiểu
  const r3 = pasteKeys({}, copyKeys({ showBars: { kind: 'discrete', keys: [{ at: { sec: 0 }, value: true }] } }, ['showBars#0'], TM)!, 3, 10, () => true);
  assert.deepEqual(r3.changes.showBars, { kind: 'discrete', keys: [{ at: { sec: 3 }, value: true }] });
});

test('dán vào widget: bỏ đường dẫn loại widget không nhận, không đè binding, giữ trần số hoạt hình', async () => {
  const { copyKeys, pasteIntoWidget } = await import('./timeline.ts');
  const TM: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120 }];
  const clip = copyKeys({ 'layout.x': { keys: [{ at: { sec: 0 }, value: 1 }] }, opacity: { keys: [{ at: { sec: 0 }, value: 0.5 }] }, barLength: { keys: [{ at: { sec: 0 }, value: 30 }] } },
    ['layout.x#0', 'opacity#0', 'barLength#0'], TM)!;
  const r = pasteIntoWidget({ type: 'TEXT', animate: { opacity: { bind: 'progress', from: [0, 1], to: [0, 1] } } }, clip, 2, 10);
  assert.deepEqual(Object.keys(r.changes), ['layout.x']); // TEXT không có barLength; opacity đang gắn theo nhạc
  assert.equal(r.skipped, 2);
  const full = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`k${i}`, { keys: [] }])) as never;
  assert.equal(Object.keys(pasteIntoWidget({ type: 'TEXT', animate: full }, clip, 2, 10).changes).length, 0);
});

test('cuộn trong timeline: đã phóng to thì làn cuộn ngang, Shift cuộn dọc, cột tên cuộn dọc', () => {
  const w = (dy: number, o: Partial<{ deltaX: number; deltaMode: number; shiftKey: boolean }> = {}) => ({ deltaX: 0, deltaY: dy, deltaMode: 0, shiftKey: false, ...o });
  assert.equal(laneWheel(w(100), true, false, 500), null, 'không cuộn ngang được: để trình duyệt cuộn dọc');
  assert.deepEqual(laneWheel(w(100), true, true, 500), { dx: 100, dy: 0 });
  assert.deepEqual(laneWheel(w(-3, { deltaMode: 1 }), true, true, 500), { dx: -48, dy: 0 }, 'đơn vị dòng = 16 px');
  assert.deepEqual(laneWheel(w(1, { deltaMode: 2 }), true, true, 500), { dx: 500, dy: 0 }, 'đơn vị trang = bề rộng làn');
  assert.deepEqual(laneWheel(w(0, { deltaX: 40 }), true, true, 500), { dx: 40, dy: 0 }, 'touchpad vuốt ngang');
  assert.deepEqual(laneWheel(w(0, { deltaX: 100, shiftKey: true }), true, true, 500), { dx: 0, dy: 100 }, 'Shift: trình duyệt đã đổi sang deltaX, lấy lại làm dọc');
  assert.deepEqual(laneWheel(w(100), false, true, 500), { dx: 0, dy: 100 }, 'cột tên: dọc');
});

test('dán keyframe giữ loại mốc: beat/tick/ô nhịp.phách vẫn là mốc nhạc, giây vẫn giây, đúng cả khi tempo đổi giữa bài', async () => {
  const { pasteKeys } = await import('./timeline.ts');
  const { keyTimeSec, buildBarGrid } = await import('@dawviz/render-core');
  // 120 BPM tới 4 s (tick 3840), sau đó 60 BPM
  const TM: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120 }, { tick: 3840, timeSeconds: 4, bpm: 60 }];
  const grid = buildBarGrid(TM);
  const ctx = { tempoMap: TM, grid };
  const clip = { kind: {}, keys: [
    { path: 'a', dt: 0, key: { at: { beat: 1 }, value: 1 } },
    { path: 'b', dt: 0, key: { at: { tick: 960 }, value: 1 } },
    { path: 'c', dt: 0, key: { at: { bar: 1, beat: 2 }, value: 1 } },
    { path: 'd', dt: 0, key: { at: { sec: 1 }, value: 1 } },
  ] };
  // dán tại 6 s (đã qua đổi tempo): beat = 4 + 2 s * 1 beat/s = 8 beat... 3840 tick = 4 beat, +2 s ở 60 BPM = 2 beat
  const r = pasteKeys({}, clip as never, 6, 20, () => true, 256, { tempoMap: TM });
  assert.deepEqual(r.changes.a.keys[0].at, { beat: 6 });
  assert.deepEqual(r.changes.b.keys[0].at, { tick: 5760 });
  const c = r.changes.c.keys[0].at as { bar: number; beat: number };
  assert.ok('bar' in c);
  assert.deepEqual(r.changes.d.keys[0].at, { sec: 6 });
  for (const p of ['a', 'b', 'c', 'd']) assert.ok(Math.abs(keyTimeSec(r.changes[p].keys[0].at, ctx) - 6) < 0.001, p);
  assert.equal(r.refs.length, 4);
  // dán đè keyframe mốc nhạc cùng thời điểm: thay chứ không thêm
  const cur = { a: { keys: [{ at: { beat: 6 }, value: 9 }, { at: { beat: 20 }, value: 3 }] } };
  const r2 = pasteKeys(cur, { kind: {}, keys: [{ path: 'a', dt: 0, key: { at: { sec: 0 }, value: 1 } }] } as never, 6, 20, () => true, 256, { tempoMap: TM });
  assert.equal(r2.changes.a.keys.length, 2);
  assert.deepEqual(r2.changes.a.keys[0], { at: { sec: 6 }, value: 1 });
  assert.deepEqual(r2.refs, ['a#0']);
  // sắp theo thời điểm thật khi lẫn beat và giây
  const r3 = pasteKeys({ a: { keys: [{ at: { sec: 7 }, value: 0 }] } }, { kind: {}, keys: [{ path: 'a', dt: 0, key: { at: { beat: 0 }, value: 1 } }] } as never, 6, 20, () => true, 256, { tempoMap: TM });
  assert.deepEqual(r3.changes.a.keys.map((k) => k.value), [1, 0]);
  assert.deepEqual(r3.refs, ['a#0']);
});

test('barTicks: thu nhỏ → bước ô nhịp không chồng; phóng to → bar.beat; theo tempo', () => {
  const g = buildBarGrid(TEMPO); // 120 bpm 4/4: 1 ô = 2 s
  const far = barTicks(g, 0, 100, 5); // 10 px/ô → bước 8 ô (80 px)
  assert.deepEqual(far.slice(0, 3).map((x) => x.label), ['1', '9', '17']);
  assert.ok(far.every((x, i) => i === 0 || (x.t - far[i - 1].t) * 5 >= 56));
  const near = barTicks(g, 0, 4, 100); // phách 0,5 s = 50 px
  assert.deepEqual(near.slice(0, 5).map((x) => x.label), ['1', '1.2', '1.3', '1.4', '2']);
  assert.equal(near[4].t, 2);
  const fast: TempoPoint[] = [{ ...TEMPO[0] }, { tick: 3840, timeSeconds: 2, bpm: 240, timeSigNumerator: 4, timeSigDenominator: 4 }]; // ô 2 dài 1 s
  const gf = buildBarGrid(fast);
  assert.deepEqual(barTicks(gf, 0, 3, 100).filter((x) => x.beat === 1).map((x) => [x.label, x.t]), [['1', 0], ['2', 2], ['3', 3]]);
  assert.deepEqual(barTicks(g, 5, 1, 10), []);
});
