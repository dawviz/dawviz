// T-34c: camera 2D — tư thế theo thời gian, ma trận, đọc preset, và đường vẽ trong renderFrame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cameraAt, cameraMatrix, isNeutralCamera, DEFAULT_CAMERA, defaultScene, createWidget, renderFrame, sanitizeScene, SCENE_SCHEMA_VERSION, type CameraSpec, type SceneDocument } from '../src/index.ts';
import { synthAst, derivedOf, recCtx } from './helpers.ts';

const tempo = synthAst().tempoMap;
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≉ ${b}`);
const cam = (o: Partial<CameraSpec>): CameraSpec => ({ ...DEFAULT_CAMERA, ...o });

test('camera: trung tính thì không có tư thế; tĩnh giữ nguyên; trôi đi từ đầu tới đích theo easing rồi giữ', () => {
  assert.equal(cameraAt(undefined, 1, 10, tempo), null); assert.equal(cameraAt(DEFAULT_CAMERA, 1, 10, tempo), null); assert.ok(isNeutralCamera(DEFAULT_CAMERA));
  assert.deepEqual(cameraAt(cam({ zoom: 1.5, x: 0.1 }), 3, 10, tempo), { zoom: 1.5, x: 0.1, y: 0, rotation: 0 });
  const k = cam({ drift: { to: { zoom: 2, x: 0.2, y: -0.2, rotation: 10 }, sec: 0, ease: 'linear' } });
  assert.deepEqual(cameraAt(k, 0, 10, tempo), { zoom: 1, x: 0, y: 0, rotation: 0 });
  const mid = cameraAt(k, 5, 10, tempo)!; near(mid.zoom, 1.5); near(mid.x, 0.1); near(mid.y, -0.1); near(mid.rotation, 5);
  assert.deepEqual(cameraAt(k, 10, 10, tempo), { zoom: 2, x: 0.2, y: -0.2, rotation: 10 }); assert.deepEqual(cameraAt(k, 99, 10, tempo), { zoom: 2, x: 0.2, y: -0.2, rotation: 10 });
  const s = cameraAt(cam({ drift: { to: { zoom: 3, x: 0, y: 0, rotation: 0 }, sec: 2, ease: 'linear' } }), 1, 10, tempo)!; near(s.zoom, 2); // sec > 0: trôi trong 2 s đầu
  near(cameraAt(cam({ drift: { to: { zoom: 3, x: 0, y: 0, rotation: 0 }, sec: 2, ease: 'linear' } }), 5, 10, tempo)!.zoom, 3);
});

test('camera: rung theo nhịp — tất định, tắt dần trong mỗi vòng, amount 0 không rung, luôn trong giới hạn', () => {
  const sk = cam({ shake: { amount: 1, every: 1, unit: 'BEATS' } }); // 120 BPM: 1 phách = 0,5 s
  const a = cameraAt(sk, 0.01, 10, tempo)!, b = cameraAt(sk, 0.01, 10, tempo)!; assert.deepEqual(a, b);
  const late = cameraAt(sk, 0.49, 10, tempo)!; assert.ok(Math.hypot(late.x, late.y) < Math.hypot(a.x, a.y), 'cuối vòng rung nhẹ hơn đầu vòng');
  assert.equal(cameraAt(cam({ shake: { amount: 0, every: 1, unit: 'BEATS' } }), 0.01, 10, tempo), null); // rung 0 = không rung
  for (let t = 0; t < 3; t += 0.07) { const p = cameraAt(cam({ zoom: 4, x: 1, y: 1, rotation: 45, shake: { amount: 1, every: 0.25, unit: 'SECONDS' } }), t, 10, tempo)!; assert.ok(p.zoom <= 4 && p.x <= 1 && p.y <= 1 && p.rotation <= 45); }
});

test('cameraMatrix: trung tính = scale; zoom giữ tâm; dời đẩy nội dung ngược lại; xoay quanh tâm', () => {
  const W = 200, H = 100, ap = (m: number[], x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  assert.deepEqual(cameraMatrix({ zoom: 1, x: 0, y: 0, rotation: 0 }, W, H, 2), [2, 0, 0, 2, 0, 0]);
  const z = cameraMatrix({ zoom: 2, x: 0, y: 0, rotation: 0 }, W, H, 1); const c = ap(z, 100, 50); near(c[0], 100); near(c[1], 50); const e = ap(z, 150, 50); near(e[0], 200); // tâm đứng yên, điểm cách tâm 50 → 100
  const p = cameraMatrix({ zoom: 1, x: 0.1, y: 0, rotation: 0 }, W, H, 1); near(ap(p, 100, 50)[0], 80); // nhìn sang phải 10% bề rộng: nội dung trôi trái 20
  const r = cameraMatrix({ zoom: 1, x: 0, y: 0, rotation: 90 }, W, H, 1); const q = ap(r, 150, 50); near(q[0], 100); near(q[1], 100); // (50, 0) cách tâm quay 90° → (0, 50)
});

test('camera: đọc preset — kẹp giới hạn, trung tính thì bỏ, lạ thì cảnh báo, vòng lưu → đọc lại không đổi', () => {
  const sc = (camera: unknown) => ({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: { camera }, widgets: [] });
  const ok = sanitizeScene(sc({ zoom: 1.4, x: 0.2, y: -0.1, rotation: 3, drift: { to: { zoom: 2, x: 0, y: 0, rotation: 0 }, sec: 5, ease: 'easeInOutSine' }, shake: { amount: 0.5, every: 2, unit: 'BEATS' } }));
  assert.deepEqual(ok.warnings, []); assert.equal(ok.scene.canvas.camera?.zoom, 1.4); assert.equal(ok.scene.canvas.camera?.drift?.sec, 5);
  assert.deepEqual(sanitizeScene(JSON.parse(JSON.stringify(ok.scene))).scene.canvas.camera, ok.scene.canvas.camera);
  const bad = sanitizeScene(sc({ zoom: 99, x: -9, rotation: 500, drift: { to: {}, ease: 'lạ' }, shake: { unit: 'X' } })).scene.canvas.camera!;
  assert.equal(bad.zoom, 4); assert.equal(bad.x, -1); assert.equal(bad.rotation, 45); assert.equal(bad.drift?.ease, 'easeInOutSine'); assert.equal(bad.shake?.unit, 'BEATS');
  assert.ok(sanitizeScene(sc({ zoom: 99, drift: { ease: 'lạ' } })).warnings.length >= 2);
  assert.equal(sanitizeScene(sc({ zoom: 1, x: 0, y: 0, rotation: 0 })).scene.canvas.camera, undefined, 'trung tính: bỏ');
  assert.equal(sanitizeScene(sc('x')).scene.canvas.camera, undefined);
  assert.equal(sanitizeScene({ schemaVersion: '0.11.0', canvas: {}, widgets: [] }).scene.canvas.camera, undefined); // preset cũ vẽ như cũ
});

test('camera trong renderFrame: không camera thì chuỗi lệnh y như cũ; có camera thì nền và widget theo ma trận, màu nền phủ kín; noCamera tắt', () => {
  const ast = synthAst({ duration: 20 }), base = defaultScene('1:1'), w = createWidget(base, 'TIME_BAR');
  const run = (scene: SceneDocument, t: number, noCamera = false) => { const { ctx, log } = recCtx(); renderFrame(scene, derivedOf(ast), ast, t, { ctx, width: 1000, height: 1000 } as never, 1, undefined, { noCamera }); return log; };
  const plain = run({ ...base, widgets: [w] }, 1), c = { ...base.canvas, camera: cam({ zoom: 2 }) };
  const zoomed = run({ ...base, canvas: c, widgets: [w] }, 1);
  const fillAt = zoomed.findIndex((l) => l.startsWith('fillRect(0,0,')), st = zoomed.findIndex((l) => l.startsWith('setTransform(2,0,0,2,'));
  assert.ok(fillAt >= 0 && st > fillAt, 'màu nền vẽ trước, rồi mới áp camera: ' + zoomed.slice(0, 12).join(' | '));
  assert.ok(zoomed.includes(`setTransform(2,0,-0,2,-${base.canvas.designWidth / 2},-${base.canvas.designHeight / 2})`) || zoomed.some((l) => /^setTransform\(2,0,/.test(l)));
  assert.deepEqual(run({ ...base, canvas: c, widgets: [w] }, 1, true), plain, 'noCamera: như không có camera');
  assert.deepEqual(run({ ...base, canvas: { ...base.canvas, camera: undefined }, widgets: [w] }, 1), plain);
  assert.deepEqual(zoomed, run({ ...base, canvas: c, widgets: [w] }, 1)); // tất định
});
