// Hàng Cảnh và Cắt mỗi N (D-86 mục 3, 6; T-167): phép thuần trong lib/layerTimeline.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENE_SCHEMA_VERSION, sanitizeScene, type SceneDocument, type WidgetSpec } from '@dawviz/render-core';
import { gridTimes, previewAtTime, sceneGroup, splitAtTimes } from './layerTimeline.ts';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as never;
const base = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene;
const text = (id: string): WidgetSpec => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0];
const sc = (widgets: WidgetSpec[]): SceneDocument => ({ ...base, widgets });
const compLayer = (id: string, ranges: { from: number; to: number | null }[]): WidgetSpec =>
  ({ ...text(id), type: 'COMP', comp: { ref: 'c1', start: 0, speed: 1 }, visibility: { ranges, fadeIn: 0, fadeOut: 0 } } as unknown as WidgetSpec);

test('sceneGroup: precomp không chồng nhau được gộp; lớp chồng thanh bị loại; precomp gần cả bài bị loại; dưới 2 thì rỗng', () => {
  const a = compLayer('a', [{ from: 0, to: 10 }]), b = compLayer('b', [{ from: 10, to: 20 }]), c = compLayer('c', [{ from: 15, to: 25 }]);
  assert.deepEqual(sceneGroup([c, b, a], 100), ['a', 'b']); // sắp theo đầu thanh; c chồng b nên bị loại
  const full = compLayer('f', [{ from: 0, to: 95 }]);
  assert.deepEqual(sceneGroup([a, b, full], 100), ['a', 'b']);
  assert.deepEqual(sceneGroup([a, full], 100), []);
  assert.deepEqual(sceneGroup([a, text('t')], 100), []);
  assert.deepEqual(sceneGroup([], 100), []);
});

test('splitAtTimes: cắt tại mọi mốc nằm hẳn trong thanh; lớp COMP giữ cùng comp; mốc ngoài hoặc trùng mép bỏ qua', () => {
  const a = compLayer('a', [{ from: 2, to: 10 }]);
  const r = splitAtTimes(sc([a]), ['a'], [0, 2, 4, 6, 6, 10, 12], 30);
  assert.equal(r.copies.length, 2);
  assert.deepEqual(r.copies.map((c) => r.origin[c]), ['a', 'a']); // mọi bản sao truy về lớp gốc (chép layoutRef/propsRef)
  assert.deepEqual(r.widgets.map((w) => w.visibility!.ranges[0]).sort((x, y) => x.from - y.from), [{ from: 2, to: 4 }, { from: 4, to: 6 }, { from: 6, to: 10 }]);
  assert.ok(r.widgets.every((w) => (w as unknown as { comp: { ref: string } }).comp.ref === 'c1'));
  assert.equal(splitAtTimes(sc([a]), ['a'], [0, 2, 10], 30).copies.length, 0);
});

test('gridTimes: mỗi phách, hai phách, ô nhịp ở 120 bpm 4/4', () => {
  assert.deepEqual(gridTimes(tm, 4, { unit: 'beat', n: 1 }), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]);
  assert.deepEqual(gridTimes(tm, 4, { unit: 'beat', n: 2 }), [0, 1, 2, 3, 4]);
  assert.deepEqual(gridTimes(tm, 8, { unit: 'bar', n: 1 }), [0, 2, 4, 6, 8]);
  assert.deepEqual(gridTimes(tm, 16, { unit: 'bar', n: 4 }), [0, 8, 16]);
});

test('previewAtTime: cảnh đích ngoài vạch phát thì giữa cảnh; trong cảnh hoặc không có đích thì undefined', () => {
  const span = { from: 24, to: 36 };
  assert.equal(previewAtTime(span, 0), 30);
  assert.equal(previewAtTime(span, 36), 30);
  assert.equal(previewAtTime(span, 24), undefined);
  assert.equal(previewAtTime(span, 30), undefined);
  assert.equal(previewAtTime(null, 0), undefined);
});
