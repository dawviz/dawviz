import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_TRACK_RANGES, trackRangeAt, type TrackRange } from '@dawviz/render-core';
import { addTrackRange, removeTrackRange, setTrackRangeTime, toggleTrackRangeTrack, trackRangesOverlap } from './trackRanges.ts';

test('T-52: thêm đoạn đầu từ 0 s mở tới hết bài, mang tập track ban đầu (sắp, không trùng)', () => {
  assert.deepEqual(addTrackRange([], [2, 0, 2]), [{ from: 0, to: null, tracks: [0, 2] }]);
});

test('T-52: thêm đoạn kế tiếp đóng đoạn cuối đang mở đúng chỗ đoạn mới bắt đầu; không chồng nhau', () => {
  const a = addTrackRange([], [0])!;
  const b = addTrackRange(a, [1])!;
  assert.deepEqual(b, [{ from: 0, to: 10, tracks: [0] }, { from: 10, to: null, tracks: [1] }]);
  assert.equal(trackRangesOverlap(b), false);
  const c = addTrackRange([{ from: 5, to: 20, tracks: [0] }], [1])!;
  assert.deepEqual(c[1], { from: 20, to: null, tracks: [1] });
  assert.deepEqual(a, [{ from: 0, to: null, tracks: [0] }]); // không đổi đầu vào
});

test('T-52: đủ MAX_TRACK_RANGES đoạn thì không thêm nữa', () => {
  let r: TrackRange[] = [];
  for (let i = 0; i < MAX_TRACK_RANGES; i++) r = addTrackRange(r, [0])!;
  assert.equal(r.length, MAX_TRACK_RANGES);
  assert.equal(addTrackRange(r, [0]), null);
});

test('T-52: đổi mốc — từ/đến hợp lệ, sắp lại theo from, mốc sai bị từ chối', () => {
  const r: TrackRange[] = [{ from: 0, to: 10, tracks: [0] }, { from: 10, to: null, tracks: [1] }];
  assert.deepEqual(setTrackRangeTime(r, 0, 'to', 4), [{ from: 0, to: 4, tracks: [0] }, { from: 10, to: null, tracks: [1] }]);
  assert.deepEqual(setTrackRangeTime(r, 1, 'to', 30)![1].to, 30);
  assert.equal(setTrackRangeTime(r, 0, 'to', 0), null); // to ≤ from
  assert.equal(setTrackRangeTime(r, 1, 'from', null), null);
  assert.equal(setTrackRangeTime(r, 0, 'from', -1), null);
  assert.equal(setTrackRangeTime(r, 0, 'from', 12), null); // vượt to (10)
  const moved = setTrackRangeTime([{ from: 0, to: 5, tracks: [0] }, { from: 8, to: 9, tracks: [1] }], 0, 'from', 2)!;
  assert.deepEqual(moved.map((x) => x.from), [2, 8]);
  const swapped = setTrackRangeTime([{ from: 0, to: null, tracks: [0] }, { from: 8, to: null, tracks: [1] }], 0, 'from', 20)!;
  assert.deepEqual(swapped.map((x) => x.tracks[0]), [1, 0]); // đổi chỗ khi vượt đoạn kia
});

test('T-52: bật/tắt track trong đoạn, xoá đoạn, phát hiện chồng nhau; khớp trackRangeAt của Render Core', () => {
  const r: TrackRange[] = [{ from: 0, to: 10, tracks: [0] }, { from: 10, to: null, tracks: [1] }];
  assert.deepEqual(toggleTrackRangeTrack(r, 0, 3)![0].tracks, [0, 3]);
  assert.deepEqual(toggleTrackRangeTrack(r, 0, 0)![0].tracks, []);
  assert.equal(toggleTrackRangeTrack(r, 5, 0), null);
  assert.deepEqual(removeTrackRange(r, 0), [{ from: 10, to: null, tracks: [1] }]);
  assert.equal(trackRangesOverlap([{ from: 0, to: 12, tracks: [] }, { from: 10, to: 20, tracks: [] }]), true);
  assert.equal(trackRangesOverlap([{ from: 0, to: null, tracks: [] }, { from: 10, to: 20, tracks: [] }]), true);
  assert.equal(trackRangesOverlap(r), false);
  assert.deepEqual(trackRangeAt({ trackRanges: r }, 3)?.tracks, [0]);
  assert.deepEqual(trackRangeAt({ trackRanges: r }, 10)?.tracks, [1]);
});
