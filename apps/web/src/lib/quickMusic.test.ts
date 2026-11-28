// T-137: mỗi công thức Gắn nhạc nhanh sinh hoạt hình đúng kiểu, qua được bộ kiểm của Render Core và đổi giá trị theo nhạc.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeScene, SCENE_SCHEMA_VERSION, layoutFrame, type PolyPrim } from '@dawviz/render-core';
import { derivedOf, synthAst } from '../../../../packages/render-core/test/helpers.ts';
import { animFields } from './animateFields.ts';
import { QUICK_RECIPES, quickAnimation, recipesFor } from './quickMusic.ts';

const shape = { id: 's', type: 'SHAPE', layout: { x: 0, y: 0, width: 200, height: 200 }, properties: { kind: 'ELLIPSE', stroke: { width: 4, color: '#ffffff' } } };
const scene = (animate: Record<string, unknown>) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ ...shape, animate }] });

test('công thức theo kiểu ô: số có tiến độ/phách/lắc lư, màu có đổi màu theo phách; bật/tắt không có', () => {
  const F = animFields('SHAPE'), num = F.find((f) => f.path === 'trim.end')!, col = F.find((f) => f.path === 'fill.color')!;
  assert.ok(recipesFor(num).includes('progress') && !recipesFor(num).includes('colorBeat'));
  assert.ok(recipesFor(col).includes('colorBeat') && !recipesFor(col).includes('progress'));
  assert.deepEqual(recipesFor({ kind: 'bool' }), []);
  assert.deepEqual(quickAnimation(scene({}).scene.widgets[0], num, 'progress'), { bind: 'progress', from: [0, 1], to: [0, 1] });
  assert.equal(quickAnimation(scene({}).scene.widgets[0], num, 'colorBeat'), null);
});

test('mọi công thức của mọi ô số/màu của Hình đều qua bộ kiểm preset không cảnh báo', () => {
  const w = scene({}).scene.widgets[0];
  for (const f of animFields('SHAPE')) for (const r of recipesFor(f)) {
    const a = quickAnimation(w, f, r); assert.ok(a, `${f.path} ${r}`);
    const out = scene({ [f.path]: a });
    assert.deepEqual(out.warnings, [], `${f.path} ${r}`);
    assert.ok(out.scene.widgets[0].animate?.[f.path], `${f.path} ${r} bị bỏ`);
  }
  assert.equal(QUICK_RECIPES.length, 8);
});

test('vòng tiến độ: Cắt nét · Cuối + "Chạy theo tiến độ bài" làm nét dài dần theo bài', () => {
  const F = animFields('SHAPE'), f = F.find((x) => x.path === 'trim.end')!;
  const sc = scene({ 'trim.end': quickAnimation(scene({}).scene.widgets[0], f, 'progress') }).scene;
  const ast = synthAst({ duration: 20 }), derived = derivedOf(ast);
  const len = (t: number) => { const p = layoutFrame(sc, derived, ast, t)[0]?.prims as PolyPrim[] | undefined; let s = 0; for (const q of p ?? []) for (let i = 2; i < q.pts.length; i += 2) s += Math.hypot(q.pts[i] - q.pts[i - 2], q.pts[i + 1] - q.pts[i - 1]); return s; };
  assert.ok(len(2) > 0 && len(16) > len(2) * 3, `${len(2)} ${len(8)}`);
});
