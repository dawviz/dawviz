// T-30: tắt riêng biểu thức lỗi trong phiên. Preview và Export dùng cùng scene đã gỡ biểu thức, nên cùng giá trị tĩnh (tất định).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeScene, SCENE_SCHEMA_VERSION, layoutFrame, type ExprIssue, type SceneDocument } from '@dawviz/render-core';
import { derivedOf, synthAst } from '../../../../packages/render-core/test/helpers.ts';
import { NO_DISABLED, exprKey, liveDisabled, recordExprIssues, withoutDisabledExprs } from './exprGuard.ts';

const ast = synthAst({ duration: 20 });
const box = (id: string, animate: Record<string, unknown>) => ({ id, type: 'TEXT', layout: { x: 100, y: 100, width: 200, height: 100 }, properties: {}, animate });
const sceneOf = (widgets: object[]): SceneDocument => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets }).scene;
const bad = () => sceneOf([box('a', { 'layout.x': { expr: '0 / 0' }, opacity: { expr: '0.5' } }), box('b', { 'layout.y': { expr: '200 + t * 10' } })]);
const issuesAt = (sc: SceneDocument, t: number) => { const out: ExprIssue[] = []; layoutFrame(sc, derivedOf(ast, { onExprIssue: (i) => out.push(i) }), ast, t); return out; };

test('báo lỗi → ghi đúng biểu thức hỏng, biểu thức tốt giữ; gỡ khỏi scene vẽ, các thuộc tính animate khác còn nguyên', () => {
  const sc = bad(), issues = issuesAt(sc, 1);
  assert.deepEqual(issues.map((i) => `${i.widgetId}:${i.path}`), ['a:layout.x']);
  const off = recordExprIssues(NO_DISABLED, issues, sc);
  assert.equal(off.size, 1);
  assert.equal(recordExprIssues(off, issues, sc), off, 'báo lại cùng lỗi không tạo danh sách mới');
  const live = withoutDisabledExprs(sc, off);
  const a = live.widgets.find((w) => w.id === 'a')!, b = live.widgets.find((w) => w.id === 'b')!;
  assert.deepEqual(Object.keys(a.animate ?? {}), ['opacity']);
  assert.ok(b.animate?.['layout.y']);
  assert.equal(sc.widgets.find((w) => w.id === 'a')!.animate?.['layout.x'] !== undefined, true, 'tài liệu không bị sửa');
  assert.deepEqual(issuesAt(live, 1), [], 'hết lỗi sau khi tắt: không vòng lặp');
});

test('Preview = Export: scene đã tắt cho cùng khung ở mọi thời điểm, kể cả khi lỗi chỉ xảy ra ở một lúc', () => {
  // Lỗi chỉ xuất hiện khi t >= 3 (chia cho 0): Preview thấy ở t = 3, Export chạy từ t = 0 nhưng dùng cùng danh sách đã tắt.
  const sc = sceneOf([box('a', { 'layout.x': { expr: 't >= 3 ? 1 / 0 : 150 + t' } })]);
  assert.deepEqual(issuesAt(sc, 1), []);
  const off = recordExprIssues(NO_DISABLED, issuesAt(sc, 3), sc);
  const draw = withoutDisabledExprs(sc, off);
  const frames = (s: SceneDocument) => [0, 1, 2.5, 3, 4, 9].map((t) => layoutFrame(s, derivedOf(ast), ast, t).map((e) => e.widget.layout));
  const preview = frames(draw), exported = frames(withoutDisabledExprs(sc, off));
  assert.deepEqual(preview, exported);
  for (const f of preview) assert.equal(f[0].x, 100, 'giá trị tĩnh ở mọi khung');
});

test('sửa chính biểu thức đó thì tự bật lại; xoá widget thì bỏ khỏi danh sách', () => {
  const sc = bad(), off = recordExprIssues(NO_DISABLED, issuesAt(sc, 1), sc);
  assert.equal(liveDisabled(off, sc), off);
  const fixed = { ...sc, widgets: sc.widgets.map((w) => (w.id === 'a' ? { ...w, animate: { ...w.animate, 'layout.x': { expr: '100 + t' } } } : w)) };
  assert.equal(liveDisabled(off, fixed).size, 0);
  assert.equal(withoutDisabledExprs(fixed, off), fixed, 'không còn gì để gỡ: trả đúng scene');
  assert.equal(liveDisabled(off, { ...sc, widgets: [sc.widgets[1]] }).size, 0);
});

test('báo lỗi về biểu thức không có trong scene bị bỏ qua; danh sách rỗng trả đúng scene', () => {
  const sc = bad();
  assert.equal(recordExprIssues(NO_DISABLED, [{ widgetId: 'zzz', path: 'layout.x', code: 'ERR_EXPR_VALUE' }], sc), NO_DISABLED);
  assert.equal(recordExprIssues(NO_DISABLED, [{ widgetId: 'b', path: 'opacity', code: 'ERR_EXPR_VALUE' }], sc), NO_DISABLED);
  assert.equal(withoutDisabledExprs(sc, NO_DISABLED), sc);
});

test('prefix của Editor: id trong khung nhìn precomp khớp khoá đã trải phẳng của gốc', () => {
  const sc = bad(), off = new Map([[exprKey('cmp/a', 'layout.x'), { widgetId: 'cmp/a', path: 'layout.x', code: 'ERR_EXPR_VALUE', expr: '0 / 0' }]]);
  assert.equal(withoutDisabledExprs(sc, off), sc, 'không tiền tố: không khớp');
  assert.equal(withoutDisabledExprs(sc, off, 'cmp/').widgets.find((w) => w.id === 'a')!.animate?.['layout.x'], undefined);
});
