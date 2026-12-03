// T-138 phần 2: Ô chữ có kiểu chữ theo dòng và chỗ giữ chung cho đoạn/giọng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLOBAL_KEYS, globalValues, layoutFrame, lineStyleRef, sanitizeScene, SCENE_SCHEMA_VERSION, formatValue, type TextPrim } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const ast = synthAst({ duration: 20 });
const box = (props: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'tx', type: 'TEXT', layout: { x: 0, y: 0, width: 800, height: 300 }, properties: { text: 'Một\nHai\nBa', ...props } }] });
const texts = (sc: ReturnType<typeof box>['scene'], t = 1) => layoutFrame(sc, derivedOf(ast), ast, t)[0]?.prims.filter((p): p is TextPrim => p.kind === 'text') ?? [];

test('lineStyleRef: không có = kiểu cả ô; có styleId = kiểu đó; chỉ ghi đè = kiểu cả ô cộng ghi đè', () => {
  const p = { style: { styleId: 'heading', color: '#111111' }, lineStyles: [{}, { styleId: 'caption' }, { size: 50 }] };
  assert.deepEqual(lineStyleRef(p, 0), p.style); assert.deepEqual(lineStyleRef(p, 1), { styleId: 'caption' });
  assert.deepEqual(lineStyleRef(p, 2), { styleId: 'heading', color: '#111111', size: 50 }); assert.deepEqual(lineStyleRef(p, 9), p.style);
});

test('kiểu theo dòng: mỗi dòng cỡ/màu riêng, đường chân theo cỡ của dòng; không có kiểu theo dòng thì vẽ như cũ', () => {
  const plain = texts(box({}).scene), styled = texts(box({ lineStyles: [{}, { size: 60, color: '#ff0000' }] }).scene);
  assert.deepEqual(plain.map((p) => p.text), ['Một', 'Hai', 'Ba']);
  assert.equal(styled[1].size, 60); assert.equal(styled[1].color.toLowerCase(), '#ff0000'); assert.equal(styled[0].size, plain[0].size);
  assert.equal(styled[0].y, plain[0].y);
  assert.ok(styled[1].y - styled[0].y > plain[1].y - plain[0].y, 'dòng to hơn nằm thấp hơn');
  assert.ok(styled[2].y - styled[1].y > plain[2].y - plain[1].y, 'dòng sau dòng to cũng lùi xuống');
  const same = texts(box({ lineStyles: [] }).scene); assert.deepEqual(same, plain);
  const anim = texts(box({ lineStyles: [{}, { size: 60 }], animator: { enabled: true, effect: 'none', unit: 'line' } }).scene);
  assert.equal(anim[1].size, 60);
});

test('đọc preset: lineStyles tuỳ chọn, null = như cả ô, không phải mảng bỏ kèm cảnh báo, kiểu lạ về kiểu của chỗ chữ', () => {
  const a = box({ lineStyles: [null, { styleId: 'caption', size: 20 }] });
  assert.deepEqual((a.scene.widgets[0].properties as { lineStyles: unknown }).lineStyles, [{}, { styleId: 'caption', size: 20 }]);
  const b = box({ lineStyles: 'x' }); assert.equal('lineStyles' in (b.scene.widgets[0].properties as object), false); assert.ok(b.warnings.length);
  const c = box({ lineStyles: [{ styleId: 'nope' }] }); assert.ok(c.warnings.some((w) => w.details.path.includes('lineStyles')));
  const d = box({}); assert.equal('lineStyles' in (d.scene.widgets[0].properties as object), false);
});

test('chỗ giữ chung mới: {section} {next_section} {next_section_in} {section_no} {section_elapsed} {scale} {key_confidence}', () => {
  for (const k of ['section', 'next_section', 'next_section_in', 'section_no', 'section_elapsed', 'scale', 'key_confidence']) assert.ok((GLOBAL_KEYS as readonly string[]).includes(k), k);
  const a = { ...ast, meta: { ...ast.meta, markers: [{ tick: 0, timeSeconds: 0, name: 'Intro' }, { tick: 0, timeSeconds: 8, name: 'Verse' }] } };
  const d = derivedOf(a), tr = d.index.tracks;
  const G = globalValues({ ast: a, derived: d, tracks: tr }, 5);
  assert.equal(G.section, 'Intro'); assert.equal(G.next_section, 'Verse'); assert.equal(formatValue(G.next_section_in), '0:03');
  assert.equal(G.section_no, 1); assert.equal(formatValue(G.section_elapsed), '0:05');
  const end = globalValues({ ast: a, derived: d, tracks: tr }, 9); assert.equal(end.next_section, ''); assert.equal(end.section_no, 2);
  assert.ok(['major', 'minor', ''].includes(String(G.scale)));
  const sc = box({ text: '{section} → {next_section}' }); assert.deepEqual(sc.warnings, []);
});
