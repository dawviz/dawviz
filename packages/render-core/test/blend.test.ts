// Chế độ hoà trộn lớp (VISUAL-LAYERS §1.3): đọc preset, truyền qua precomp, đặt globalCompositeOperation khi vẽ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLEND_MODES, compositeOf, sanitizeScene, flattenScene, renderFrame, defaultScene } from '../src/index.ts';
import { derivedOf, recCtx, synthAst } from './helpers.ts';

test('compositeOf: normal/vắng = source-over, add = lighter, còn lại giữ tên Canvas 2D', () => {
  assert.equal(compositeOf(undefined), 'source-over'); assert.equal(compositeOf('normal'), 'source-over');
  assert.equal(compositeOf('add'), 'lighter'); assert.equal(compositeOf('soft-light'), 'soft-light');
  assert.equal(BLEND_MODES.length, 17);
});

test('preset: blend hợp lệ giữ, normal bỏ trường, giá trị lạ cảnh báo rồi bỏ', () => {
  const s = defaultScene();
  const raw = JSON.parse(JSON.stringify(s));
  const w0 = raw.widgets[0]; raw.widgets = [0, 1, 2].map((i) => ({ ...w0, id: 'w' + i }));
  raw.widgets[0].blend = 'screen'; raw.widgets[1].blend = 'normal'; raw.widgets[2].blend = 'plasma';
  const r = sanitizeScene(raw);
  assert.equal(r.scene.widgets[0].blend, 'screen');
  assert.equal('blend' in r.scene.widgets[1], false);
  assert.equal('blend' in r.scene.widgets[2], false);
  assert.ok(r.warnings.some((w) => String(w.details?.path ?? w.message).includes('blend')));
});

test('vẽ: lớp có blend đặt globalCompositeOperation trong save/restore; lớp thường không đổi chuỗi lệnh', () => {
  const ast = synthAst(), derived = derivedOf(ast), s = defaultScene();
  const plain = recCtx(); renderFrame(s, derived, ast, 1, { ctx: plain.ctx, width: 1920, height: 1080 }, 1);
  assert.equal(plain.log.some((l) => l.startsWith('globalCompositeOperation')), false);
  const blended = { ...s, widgets: s.widgets.map((w, i) => (i === 0 ? { ...w, blend: 'add' as const } : w)) };
  const r = recCtx(); renderFrame(blended, derived, ast, 1, { ctx: r.ctx, width: 1920, height: 1080 }, 1);
  assert.equal(r.log.filter((l) => l === 'globalCompositeOperation=lighter').length, 1);
});

test('precomp: lớp con chưa đặt blend theo blend của lớp precomp; lớp con có blend riêng giữ của nó', () => {
  const s = defaultScene(), [a, b] = s.widgets;
  const comp = { ...a, id: 'c1', type: 'COMP' as const, blend: 'screen' as const, properties: { comp: 'k', speed: 1 } };
  const scene = { ...s, widgets: [comp], comps: { k: { name: 'K', widgets: [a, { ...b, blend: 'multiply' as const }] } } } as typeof s;
  const flat = flattenScene(scene).widgets;
  const kids = flat.filter((w) => w.id !== 'c1');
  assert.deepEqual(kids.map((w) => w.blend), ['screen', 'multiply']);
});
