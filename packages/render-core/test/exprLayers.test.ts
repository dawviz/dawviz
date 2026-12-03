// T-29: biến `layer.*` (đọc hoạt hình hiện tại của widget khác, chống vòng phụ thuộc) và `note.sinceEnd` — tất định.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION, compileExpr, exprVarType, layerKey, layerRefs, layerCycleIds, animationSampler, animatedAt, noteSinceEnd, SINCE_END_NONE, buildIndex } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const ast = synthAst({ duration: 20 });
const box = (id: string, animate: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => ({ id, type: 'TEXT', layout: { x: 100, y: 100, width: 200, height: 100 }, properties: {}, animate, ...extra });
const sceneOf = (widgets: object[]) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets });
const xOf = (sc: ReturnType<typeof sceneOf>['scene'], t: number, issues?: string[]) => {
  const d = { ...derivedOf(ast), onExprIssue: (i: { widgetId: string; code: string }) => issues?.push(`${i.widgetId}:${i.code}`) };
  return Object.fromEntries(layoutFrame(sc, d, ast, t).map((e) => [e.widget.id, e.widget.layout.x]));
};

test('layerKey/layerRefs/exprVarType: tên lớp thành tên hợp lệ; chỉ nhận 7 thuộc tính; kiểu số', () => {
  assert.equal(layerKey('piano-roll-1'), 'piano_roll_1'); assert.equal(layerKey('Tiêu đề bài'), 'Tieu_de_bai'); assert.equal(layerKey('3 sao'), '_3_sao'); assert.equal(layerKey('!!'), '');
  assert.deepEqual(layerRefs('layer.a.x + layer.Tieu_de.opacity * layer.b.colour').map((r) => `${r.key}.${r.prop}`), ['a.x', 'Tieu_de.opacity']);
  assert.equal(exprVarType('layer.a.rotation'), 'num'); assert.equal(exprVarType('layer.a.color'), undefined); assert.equal(exprVarType('note.sinceEnd'), 'num');
  assert.doesNotThrow(() => compileExpr('layer.a.x + note.sinceEnd', 'number'));
  assert.throws(() => compileExpr('layer.a.constructor', 'number'));
  assert.throws(() => compileExpr('layer.a.x', 'bool'));
});

test('layer.*: đọc vị trí ĐÃ animate của lớp khác theo id hoặc tên, cả khi lớp kia đứng sau; lớp không có → 0; chuỗi A→B→C đúng', () => {
  const sc = sceneOf([
    box('follower', { 'layout.x': { expr: 'layer.leader.x + 10' }, 'layout.y': { expr: 'layer.Tieu_de.opacity * 100' } }),
    box('leader', { 'layout.x': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 200 }] } }),
    box('title', { opacity: { expr: '0.25' } }, { name: 'Tiêu đề' }),
    box('ghost', { 'layout.x': { expr: 'layer.nobody.x + 5' } }),
    box('c', { 'layout.x': { expr: 'layer.follower.x * 2' } }),
  ]).scene;
  const x = xOf(sc, 1);
  assert.equal(x.leader, 100); assert.equal(x.follower, 110); assert.equal(x.ghost, 5); assert.equal(x.c, 220);
  const f = layoutFrame(sc, derivedOf(ast), ast, 1).find((e) => e.widget.id === 'follower')!;
  assert.equal(f.widget.layout.y, 25);
  assert.deepEqual(xOf(sc, 1.5), xOf(sc, 1.5)); // tất định
});

test('chống vòng phụ thuộc: A↔B và tự đọc chính mình dùng giá trị tĩnh của lớp kia, báo ERR_EXPR_CYCLE; không phụ thuộc thứ tự lớp', () => {
  const a = box('a', { 'layout.x': { expr: 'layer.b.x + 1' } }, { layout: { x: 10, y: 0, width: 50, height: 50 } });
  const b = box('b', { 'layout.x': { expr: 'layer.a.x + 2' } }, { layout: { x: 20, y: 0, width: 50, height: 50 } });
  const s = box('s', { 'layout.x': { expr: 'layer.s.x + 3' } }, { layout: { x: 30, y: 0, width: 50, height: 50 } });
  const reader = box('r', { 'layout.x': { expr: 'layer.a.x' } });
  const issues: string[] = [];
  const x1 = xOf(sceneOf([a, b, s, reader]).scene, 1, issues);
  assert.deepEqual(x1, { a: 21, b: 12, s: 33, r: 21 });
  assert.deepEqual([...new Set(issues)].sort(), ['a:ERR_EXPR_CYCLE', 'b:ERR_EXPR_CYCLE', 's:ERR_EXPR_CYCLE']);
  assert.deepEqual(xOf(sceneOf([reader, s, b, a]).scene, 1), x1);
  assert.deepEqual([...layerCycleIds(sceneOf([a, b, s, reader]).scene.widgets)].sort(), ['a', 'b', 's']);
});

test('note.sinceEnd: giây kể từ nốt gần nhất tắt; chưa nốt nào tắt → SINCE_END_NONE', () => {
  const idx = buildIndex(ast.tracks, 20).tracks;
  assert.equal(noteSinceEnd(idx, 0.2), SINCE_END_NONE);
  assert.ok(Math.abs(noteSinceEnd(idx, 0.6) - 0.1) < 1e-9); // nốt Lead [0,5 s; 0,5 s] tắt lúc 0,5 s
  assert.ok(Math.abs(noteSinceEnd(idx, 4) - 1) < 1e-9); // nốt cuối tắt lúc 3 s
  const sc = sceneOf([box('a', { 'layout.x': { expr: 'note.active ? 0 : clamp(note.sinceEnd, 0, 50) * 10' } })]).scene;
  assert.equal(xOf(sc, 4).a, 10); assert.equal(xOf(sc, 0.2).a, 0);
});

test('animationSampler/animatedAt: cùng giá trị với khung hình (kể cả layer.*)', () => {
  const sc = sceneOf([
    box('f', { 'layout.x': { expr: 'layer.l.x + sin(t) * 10' }, opacity: { expr: 'max(note.hit, 0.5)' } }),
    box('l', { 'layout.x': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 4 }, value: 400 }] } }),
  ]).scene;
  const sample = animationSampler(sc, derivedOf(ast), ast);
  for (const t of [0, 0.7, 1.3, 3.9]) {
    assert.equal(sample('f', 'layout.x', t), xOf(sc, t).f);
    assert.equal(animatedAt(sc, derivedOf(ast), ast, t)('f')!.widget.layout.x, xOf(sc, t).f);
  }
  assert.equal(sample('f', 'layout.y', 1), undefined); assert.equal(sample('nope', 'layout.x', 1), undefined);
});
