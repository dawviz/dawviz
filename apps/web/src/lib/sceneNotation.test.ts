import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, createWidget, defaultScene, previewSampleAst, type NotationLayout, type SceneDocument } from '@dawviz/render-core';
import { loadSceneNotation, notationJobs, sceneHasNotation, type NotationGetter } from './notation/sceneNotation.ts';
import { styleThumbnailWithNotation } from './thumbnails.ts';
import { packNeedsNotation, packPreviewDataUrlWithNotation } from './packPreview.ts';

const withNotation = (n = 1): SceneDocument => {
  let sc = defaultScene('16:9');
  for (let i = 0; i < n; i++) sc = { ...sc, widgets: [...sc.widgets, createWidget(sc, 'NOTATION')] };
  return sc;
};
const fakeLayout = { pages: [], glyphs: [], owners: [], warnings: [] } as unknown as NotationLayout;
const spy = (fail?: (key: string) => boolean) => {
  const keys: string[] = [];
  const get: NotationGetter = async (key) => { keys.push(key); if (fail?.(key)) throw new Error('x'); return fakeLayout; };
  return { keys, get };
};

test('sceneHasNotation: chỉ khi có widget Bản nhạc đang hiện (ảnh xem trước cần bản dựng)', () => {
  assert.equal(sceneHasNotation(defaultScene('16:9')), false);
  const sc = withNotation();
  assert.equal(sceneHasNotation(sc), true);
  assert.equal(sceneHasNotation({ ...sc, widgets: sc.widgets.map((w) => (w.type === 'NOTATION' ? { ...w, visible: false } : w)) }), false);
});

test('notationJobs: khoá giống khung xem trước (cùng dự án + thuộc tính khắc → cùng khoá), đổi dự án → khác khoá', () => {
  const ast = previewSampleAst(), index = buildIndex(ast.tracks, ast.meta.totalDurationSeconds), sc = withNotation();
  const a = notationJobs(sc, ast, index, 'p1'), b = notationJobs(sc, ast, index, 'p1'), c = notationJobs(sc, ast, index, 'p2');
  assert.equal(a.length, 1);
  assert.equal(a[0].key, b[0].key);
  assert.notEqual(a[0].key, c[0].key);
  assert.ok(a[0].req.notes.length > 0, 'có nốt của bài mẫu');
});

test('loadSceneNotation: dựng mọi widget Bản nhạc theo id; widget dựng lỗi bị bỏ qua, không ném lỗi', async () => {
  const ast = previewSampleAst(), index = buildIndex(ast.tracks, ast.meta.totalDurationSeconds), sc = withNotation(2);
  const ids = sc.widgets.filter((w) => w.type === 'NOTATION').map((w) => w.id);
  const ok = spy();
  const all = await loadSceneNotation(sc, ast, index, 'p', ok.get);
  assert.deepEqual([...all.keys()].sort(), [...ids].sort());
  let n = 0;
  const half = await loadSceneNotation(sc, ast, index, 'p', async () => { if (n++ === 0) throw new Error('x'); return fakeLayout; });
  assert.equal(half.size, 1);
});

test('styleThumbnailWithNotation: scene không có Bản nhạc thì không dựng bản nhạc; có thì xin bản dựng; không canvas (Node) → undefined, không ném lỗi', async () => {
  const ast = previewSampleAst(), none = spy(), some = spy(), bad = spy(() => true);
  assert.equal(await styleThumbnailWithNotation('a', defaultScene('16:9'), ast, 'pk', 240, none.get), undefined);
  assert.equal(none.keys.length, 0);
  assert.equal(await styleThumbnailWithNotation('b', withNotation(), ast, 'pk', 240, some.get), undefined);
  assert.equal(some.keys.length, 1);
  assert.equal(await styleThumbnailWithNotation('c', withNotation(), ast, 'pk', 240, bad.get), undefined);
});

test('packPreviewDataUrlWithNotation: chỉ gói scene có Bản nhạc mới dựng bản nhạc (trên bài mẫu)', async () => {
  const s = spy();
  assert.equal(packNeedsNotation({ kind: 'easing', bezier: [0.25, 0.1, 0.25, 1] }), false);
  assert.equal(packNeedsNotation({ kind: 'scene', scene: defaultScene('16:9') }), false);
  assert.equal(packNeedsNotation({ kind: 'scene', scene: withNotation() }), true);
  await packPreviewDataUrlWithNotation({ kind: 'easing', bezier: [0.25, 0.1, 0.25, 1] }, s.get);
  assert.equal(s.keys.length, 0);
  await packPreviewDataUrlWithNotation({ kind: 'scene', scene: withNotation() }, s.get);
  assert.equal(s.keys.length, 1);
  assert.match(s.keys[0], /pack-sample/);
});

test('loadSceneNotation: widget chọn phông USER đã nạp gửi byte phông cho Worker (T-94); chưa nạp hoặc không có phiên thì không gửi (Bravura)', async () => {
  const ast = previewSampleAst(), index = buildIndex(ast.tracks, ast.meta.totalDurationSeconds), base = withNotation();
  const FONT = 'sha256:' + 'ab'.repeat(32);
  const sc = { ...base, widgets: base.widgets.map((w) => (w.type === 'NOTATION' ? { ...w, properties: { ...w.properties, musicFont: 'USER', musicFontAsset: FONT } } : w)) } as SceneDocument;
  const sent: { key: string; font?: string; n?: number }[] = [];
  const get: NotationGetter = async (key, req) => { sent.push({ key, font: req.font?.id, n: req.font?.bytes.length }); return fakeLayout; };
  const fonts = { ids: new Set([FONT]), bytes: async () => new Uint8Array([1, 2, 3]) };
  await loadSceneNotation(sc, ast, index, 'p', get, fonts);
  await loadSceneNotation(sc, ast, index, 'p', get, { ids: new Set<string>(), bytes: fonts.bytes });
  await loadSceneNotation(sc, ast, index, 'p', get);
  assert.deepEqual(sent.map((s) => [s.font, s.n]), [[FONT, 3], [undefined, undefined], [undefined, undefined]]);
  assert.ok(sent[0].key.endsWith('|font') && sent[1].key === sent[2].key && sent[0].key !== sent[1].key, 'khoá đệm tách bản dựng có phông');
  assert.equal(notationJobs(sc, ast, index, 'p', fonts.ids)[0].req.props.musicFontAsset, FONT);
});
