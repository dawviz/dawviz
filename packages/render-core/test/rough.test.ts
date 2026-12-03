// Nét tay tất định cho widget ngoài Bản nhạc (T-94, REQ-GRAPHICS-20): Piano Roll, Hình, Phổ tần dạng đường, Khung ô.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutFrame, renderFrame, sanitizeScene, SCENE_SCHEMA_VERSION, roughAt, roughPoints, rectPoints, applyRough, DEFAULT_NOTATION,
  type PathPrim, type PolyPrim, type Primitive, type RectPrim, type SceneDocument } from '../src/index.ts';
import { derivedOf, recCtx, synthAst } from './helpers.ts';

const sceneWith = (type: string, properties: object, layout = { x: 0, y: 0, width: 600, height: 200 }) => {
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'w', type, layout, properties }] });
  return r;
};
const prims = (scene: SceneDocument, t: number, extra = {}) => { const ast = synthAst(); return layoutFrame(scene, derivedOf(ast, extra), ast, t)[0]?.prims ?? []; };
const polys = (p: Primitive[]) => p.filter((x): x is PolyPrim => x.kind === 'poly');

test('roughAt: 0 = tắt; tất định theo (t, seed, id); boil đổi theo bước floor(t·fps)', () => {
  assert.equal(roughAt({ rough: 0 }, 1, 'w'), undefined);
  assert.equal(roughAt({}, 1, 'w'), undefined);
  const a = roughAt({ rough: 3, boilFps: 0, roughSeed: 7 }, 0.2, 'w')!, b = roughAt({ rough: 3, boilFps: 0, roughSeed: 7 }, 9.9, 'w')!;
  assert.deepEqual(a, b, 'rung tĩnh: không đổi theo t');
  const c = roughAt({ rough: 3, boilFps: 8, roughSeed: 7 }, 0.1, 'w')!, d = roughAt({ rough: 3, boilFps: 8, roughSeed: 7 }, 0.3, 'w')!;
  assert.equal(c.step, 0); assert.equal(d.step, 2);
  assert.notEqual(roughAt({ rough: 3 }, 0, 'a')!.id, roughAt({ rough: 3 }, 0, 'b')!.id);
});

test('roughPoints: chia đoạn, lệch có giới hạn, cùng đầu vào cùng kết quả, seed khác hình khác', () => {
  const r = roughAt({ rough: 3, roughSeed: 1 }, 0, 'w')!;
  const sq = rectPoints(0, 0, 200, 100, 0), a = roughPoints(sq, true, r);
  assert.ok(a.length > sq.length * 4, 'cạnh dài được chia nhỏ');
  assert.deepEqual(a, roughPoints(sq, true, r));
  const lim = 3 * 0.8 + 1e-9;
  // mỗi điểm cách biên hộp không quá biên độ
  for (let i = 0; i < a.length; i += 2) assert.ok(a[i] >= -lim && a[i] <= 200 + lim && a[i + 1] >= -lim && a[i + 1] <= 100 + lim);
  const moved = a.some((v, i) => i % 2 === 0 ? Math.abs(v - Math.round(v)) > 1e-6 : false);
  assert.ok(moved, 'điểm bị dời');
  assert.notDeepEqual(a, roughPoints(sq, true, { ...r, seed: 2 }));
  assert.equal(rectPoints(0, 0, 100, 50, 10).length, 40, 'bo góc: 4 góc × 5 điểm');
});

test('applyRough: đa giác và đường PathPrim thẳng được rung, hộp mang rough, chữ và đường cong giữ nguyên', () => {
  const r = roughAt({ rough: 2 }, 0, 'w')!;
  const poly: PolyPrim = { kind: 'poly', pts: [0, 0, 100, 0, 100, 100], closed: false, fill: '', fillAlpha: 1, stroke: '#fff', width: 2, alpha: 1 };
  const rect: RectPrim = { kind: 'rect', x: 0, y: 0, w: 10, h: 10, fill: '#fff', alpha: 1, radius: 0, glowColor: '', glowBlur: 0, stroke: '', strokeWidth: 0 };
  const line: PathPrim = { kind: 'path', item: { o: -1, k: 1, d: [0, 0, 0, 1, 100, 0], lw: 2 }, glyphs: [], color: '#fff', alpha: 1, tx: 0, ty: 0, s: 1 };
  const curve: PathPrim = { ...line, item: { o: -1, k: 1, d: [0, 0, 0, 2, 10, 10, 20, 10, 30, 0] } };
  const out = applyRough([poly, rect, line, curve], r);
  assert.ok((out[0] as PolyPrim).pts.length > poly.pts.length);
  assert.ok((out[1] as RectPrim).rough);
  assert.ok(((out[2] as PathPrim).item.d ?? []).length > 6);
  assert.equal(out[3], curve);
  assert.deepEqual(applyRough([poly], undefined), [poly]);
});

test('Hình: rough > 0 làm rung đường bao; preset cũ không có trường → tắt, không cảnh báo', () => {
  const plain = sceneWith('SHAPE', { kind: 'RECT', radius: 0 }), wob = sceneWith('SHAPE', { kind: 'RECT', radius: 0, rough: 3, roughSeed: 4 });
  assert.equal(plain.warnings.length, 0); assert.equal(wob.warnings.length, 0);
  assert.equal(plain.scene.widgets[0].properties && (plain.scene.widgets[0].properties as { rough: number }).rough, 0);
  const a = polys(prims(plain.scene, 0))[0].pts, b = polys(prims(wob.scene, 0))[0].pts;
  assert.equal(a.length, 8); assert.ok(b.length > 8);
  assert.deepEqual(polys(prims(wob.scene, 0))[0].pts, polys(prims(wob.scene, 5))[0].pts, 'boilFps 0: đứng yên');
  const boil = sceneWith('SHAPE', { kind: 'RECT', rough: 3, boilFps: 4 }).scene;
  assert.notDeepEqual(polys(prims(boil, 0))[0].pts, polys(prims(boil, 0.5))[0].pts, 'boil: đổi theo bước');
  const bad = sceneWith('SHAPE', { rough: 99, boilFps: -1 });
  assert.equal((bad.scene.widgets[0].properties as { rough: number }).rough, 6);
  assert.ok(bad.warnings.length >= 1);
});

test('Khung ô: khung và nền rung theo cùng nhiễu; Phổ tần chỉ rung kiểu Đường; Piano Roll: hộp nốt mang rough và vẽ bằng đường', () => {
  const pn = sceneWith('PANEL', { rough: 2 }).scene;
  const pp = prims(pn, 1);
  assert.ok(polys(pp).some((p) => p.pts.length > 8), 'khung rung');
  const sp = (style: string) => prims(sceneWith('AUDIO_SPECTRUM', { style, rough: 3 }).scene, 0).filter((p): p is PathPrim => p.kind === 'path');
  const plainLine = prims(sceneWith('AUDIO_SPECTRUM', { style: 'LINE' }).scene, 0).filter((p): p is PathPrim => p.kind === 'path');
  assert.ok((sp('LINE')[0].item.d ?? []).length > (plainLine[0].item.d ?? []).length, 'đường phổ được chia và rung');
  const pr = sceneWith('PIANO_ROLL', { rough: 2.5 }, { x: 0, y: 0, width: 800, height: 400 }).scene;
  const notes = prims(pr, 1).filter((p): p is RectPrim => p.kind === 'rect' && !!p.rough);
  assert.ok(notes.length > 0, 'hộp nốt có rough');
  const ast = synthAst(), { ctx, log } = recCtx();
  renderFrame(pr, derivedOf(ast), ast, 1, { ctx, width: 800, height: 400 }, 1);
  assert.ok(log.some((l) => l.startsWith('lineTo(')), 'hộp rung vẽ bằng đường gấp khúc');
  const { ctx: c2, log: l2 } = recCtx(); renderFrame(pr, derivedOf(ast), ast, 1, { ctx: c2, width: 800, height: 400 }, 1);
  assert.deepEqual(log, l2, 'tất định');
});

test('Bản nhạc: musicFont USER + musicFontAsset là trường tuỳ chọn; giá trị lạ về mặc định kèm cảnh báo', () => {
  const id = 'sha256:' + 'a'.repeat(64);
  const ok = sceneWith('NOTATION', { musicFont: 'USER', musicFontAsset: id });
  const p = ok.scene.widgets[0].properties as typeof DEFAULT_NOTATION;
  assert.equal(p.musicFont, 'USER'); assert.equal(p.musicFontAsset, id);
  assert.equal((sceneWith('NOTATION', {}).scene.widgets[0].properties as typeof DEFAULT_NOTATION).musicFontAsset, '');
  const bad = sceneWith('NOTATION', { musicFont: 'COMIC', musicFontAsset: 'http://x' });
  assert.equal((bad.scene.widgets[0].properties as typeof DEFAULT_NOTATION).musicFont, 'BRAVURA');
  assert.equal((bad.scene.widgets[0].properties as typeof DEFAULT_NOTATION).musicFontAsset, '');
  assert.ok(bad.warnings.length >= 2);
});
