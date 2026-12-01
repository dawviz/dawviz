// T-34a: hiệu ứng lớp — giá trị theo thời gian, chuỗi bộ lọc, đọc preset, animate qua binding, và đường vẽ trong renderFrame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { effectsAt, cssFilter, hasFilter, isNeutralEffects, NEUTRAL_EFFECTS, defaultScene, createWidget, layoutFrame, renderFrame, sanitizeScene, animatablePaths, SCENE_SCHEMA_VERSION, type SceneDocument, type WidgetEffects } from '../src/index.ts';
import { synthAst, derivedOf, recCtx } from './helpers.ts';

const ast = synthAst({ duration: 20 }), tempo = ast.tempoMap;
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≉ ${b}`);
const fx = (o: Partial<WidgetEffects>): WidgetEffects => ({ ...NEUTRAL_EFFECTS, ...o });

test('effectsAt: trung tính thì null; Flash cộng vào độ sáng ở đầu vòng rồi tắt dần; cssFilter chỉ liệt kê phần khác trung tính', () => {
  assert.equal(effectsAt(undefined, 1, tempo), null); assert.equal(effectsAt(NEUTRAL_EFFECTS, 1, tempo), null); assert.ok(isNeutralEffects(fx({ flash: { amount: 0, every: 1, unit: 'BEATS' } })));
  const f = fx({ flash: { amount: 0.5, every: 1, unit: 'BEATS' } }); // 120 BPM: 1 phách = 0,5 s
  near(effectsAt(f, 0, tempo)!.brightness, 2); // 1 + 2·0,5
  near(effectsAt(f, 0.4999, tempo)!.brightness, 1, 1e-2); assert.ok(effectsAt(f, 0.25, tempo)!.brightness < effectsAt(f, 0.05, tempo)!.brightness);
  assert.deepEqual(effectsAt(f, 0.1, tempo), effectsAt(f, 0.1, tempo));
  const v = effectsAt(fx({ blur: 4, brightness: 1.5, hue: 30 }), 0, tempo)!;
  assert.ok(hasFilter(v)); assert.equal(cssFilter(v, 2), 'brightness(1.5) hue-rotate(30deg) blur(8px)');
  assert.equal(hasFilter(effectsAt(fx({ vignette: 0.5 }), 0, tempo)!), false, 'tối góc không cần ctx.filter');
});

test('effects: đọc preset — kẹp giới hạn, trung tính thì bỏ, lạ thì cảnh báo, vòng lưu → đọc lại không đổi; preset cũ vẽ như cũ', () => {
  const sc = (effects: unknown) => ({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'w', type: 'TEXT', layout: { x: 0, y: 0, width: 100, height: 50 }, properties: {}, effects }] });
  const ok = sanitizeScene(sc({ blur: 6, brightness: 1.2, contrast: 1.1, saturate: 0.5, hue: -40, vignette: 0.3, flash: { amount: 0.4, every: 2, unit: 'SECONDS' } }));
  assert.deepEqual(ok.warnings, []); assert.equal(ok.scene.widgets[0].effects?.blur, 6); assert.equal(ok.scene.widgets[0].effects?.flash?.unit, 'SECONDS');
  assert.deepEqual(sanitizeScene(JSON.parse(JSON.stringify(ok.scene))).scene.widgets[0].effects, ok.scene.widgets[0].effects);
  const bad = sanitizeScene(sc({ blur: 999, brightness: -3, hue: 999, flash: { unit: 'X' } })); const e = bad.scene.widgets[0].effects!;
  assert.equal(e.blur, 100); assert.equal(e.brightness, 0); assert.equal(e.hue, 180); assert.equal(e.flash?.unit, 'BEATS'); assert.ok(bad.warnings.length >= 3);
  assert.equal(sanitizeScene(sc({ blur: 0, brightness: 1 })).scene.widgets[0].effects, undefined, 'trung tính: bỏ'); assert.equal(sanitizeScene(sc('x')).scene.widgets[0].effects, undefined);
  assert.equal(sanitizeScene({ schemaVersion: '0.12.0', canvas: {}, widgets: [] }).scene.widgets.length, 0);
});

test('effects: animate được (đường dẫn effects.*) qua binding, kẹp theo giới hạn; đường dẫn lạ bị bỏ', () => {
  assert.equal(animatablePaths('TEXT').get('effects.brightness'), 'number'); assert.equal(animatablePaths('PIANO_ROLL').get('effects.blur'), 'number'); assert.equal(animatablePaths('TEXT').has('effects.flash'), false);
  const w = { id: 'w', type: 'TEXT', layout: { x: 0, y: 0, width: 400, height: 100 }, properties: {}, animate: { 'effects.brightness': { bind: 'progress', from: [0, 1], to: [0, 9] }, 'effects.blur': { bind: 'progress', from: [0, 1], to: [0, 40] }, 'effects.nope': { bind: 'progress', from: [0, 1], to: [0, 1] } } };
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [w] });
  assert.ok(r.warnings.length >= 1 && !('effects.nope' in (r.scene.widgets[0].animate ?? {})));
  const at = (t: number) => layoutFrame(r.scene, derivedOf(ast), ast, t)[0];
  const mid = at(10).efx!; near(mid.blur, 20, 1e-6); near(mid.brightness, 3); // progress 0,5 → 40·0,5 và 9·0,5 = 4,5 → kẹp 3
  assert.equal(at(10).widget.effects?.brightness, 3);
  near(at(0).efx?.blur ?? 0, 0);
});

test('effects trong renderFrame: không hiệu ứng thì chuỗi lệnh y như cũ; bộ lọc áp một lần khi ghép từ canvas phụ; thiếu canvas phụ thì vẽ thường; tối góc vẽ trong khung', () => {
  const base = defaultScene('1:1'), w = createWidget(base, 'TIME_BAR');
  const target = (scratch?: unknown) => { const { ctx, log } = recCtx(); return { ctx, log, t: { ctx, width: 1000, height: 1000, ...(scratch ? { scratch } : {}) } as never }; };
  const run = (scene: SceneDocument, t: number, scratch?: unknown) => { const o = target(scratch); renderFrame(scene, derivedOf(ast), ast, t, o.t, 1); return o.log; };
  const plain = run({ ...base, widgets: [w] }, 1);
  const withFx = (effects: WidgetEffects) => ({ ...base, widgets: [{ ...w, effects }] });
  const made: Record<number, ReturnType<typeof recCtx> & { canvas: unknown }> = {};
  const scratch = (slot: 0 | 1) => (made[slot] ??= Object.assign(recCtx(), { canvas: { toString: () => 'scratch' + slot } }));
  const blurred = run(withFx(fx({ blur: 5, brightness: 1.5 })), 1, scratch);
  assert.ok(blurred.includes('filter=brightness(1.5) blur(5px)'), 'ghép với bộ lọc: ' + blurred.slice(-8).join(' | '));
  assert.ok(blurred.some((l) => l.startsWith('drawImage(scratch0,0,0,1000,1000')));
  assert.ok(made[0].log.some((l) => l.startsWith('fillText') || l.startsWith('fillRect')), 'lớp được vẽ vào canvas phụ');
  assert.deepEqual(run(withFx(fx({ blur: 5 })), 1), run(withFx(fx({ blur: 5 })), 1)); // tất định
  const noScratch = run(withFx(fx({ blur: 5 })), 1); assert.deepEqual(noScratch, plain, 'không có canvas phụ: bộ lọc bỏ qua, chuỗi lệnh như không có hiệu ứng');
  const vig = run(withFx(fx({ vignette: 0.6 })), 1);
  assert.ok(vig.some((l) => l.startsWith('createRadialGradient(')) && vig.some((l) => l.includes('addColorStop(1,rgba(0,0,0,0.6))')), 'tối góc: ' + vig.filter((l) => l.includes('grad')).join(' | '));
  assert.deepEqual(run({ ...base, widgets: [{ ...w, effects: undefined }] }, 1), plain);
});
