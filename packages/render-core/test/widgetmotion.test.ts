// Chuyển động cấp widget (mọi loại widget) và chuyển cảnh nốt bốn pha + morph.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutFrame, renderFrame, sanitizeScene, createWidget, SCENE_SCHEMA_VERSION, WIDGET_TYPES, ADDABLE_WIDGETS, widgetFxAt, activeRange, loopPhase, NEUTRAL_WFX, WIDGET_EFFECT_NAMES, LOOP_EFFECT_NAMES,
  NOTE_TRANSITIONS, NOTE_TRANSITION_NAMES, shatterShards, MAX_SHATTER_PIECES, MAX_SHATTER_SHARDS_PER_FRAME, noteFxAt, applyNoteFx, morphRoundRect, resamplePolygon, morphPolygon, layoutPianoRoll, buildIndex, defaultScene,
  type SceneDocument, type WidgetMotion, type RectPrim, type Primitive } from '../src/index.ts';
import { synthAst, derivedOf, recCtx } from './helpers.ts';

const tempo = synthAst().tempoMap;
const mo = (o: Partial<WidgetMotion>): WidgetMotion => ({ enter: null, exit: null, loop: null, ...o });
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≉ ${b}`);

test('chuyển động widget: hiệu ứng vào chạy từ đầu khoảng hiển thị, ra chạy ở cuối, loop theo nhịp', () => {
  const vis = { ranges: [{ from: 10, to: 20 }], fadeIn: 0, fadeOut: 0 };
  const m = mo({ enter: { effect: 'slide-from-left', sec: 2, ease: 'linear' }, exit: { effect: 'fade', sec: 2, ease: 'linear' } });
  const at = (t: number) => widgetFxAt(m, activeRange(vis, t, 100), t, tempo);
  near(at(10).dx, -0.6); near(at(10).alpha, 0); near(at(11).dx, -0.3); near(at(11).alpha, 0.5); assert.deepEqual(at(13), NEUTRAL_WFX); near(at(19).alpha, 0.5); near(at(19.999).alpha, 0, 1e-3);
  assert.deepEqual(widgetFxAt(m, null, 5, tempo), NEUTRAL_WFX);
  const whole = widgetFxAt(m, activeRange(undefined, 0, 30), 0, tempo); near(whole.dx, -0.6, 1e-9); // không có khoảng hiển thị: vào ở đầu bài
  const L = (effect: (typeof LOOP_EFFECT_NAMES)[number]) => mo({ loop: { effect, amount: 1, every: 1, unit: 'BEATS' } });
  near(loopPhase(L('pulse').loop!, 0.25, tempo), 0.5); // 120 BPM: 1 beat = 0,5 s
  near(widgetFxAt(L('pulse'), null, 0, tempo).sx, 2); near(widgetFxAt(L('pulse'), null, 0.4999, tempo).sx, 1, 1e-3);
  near(widgetFxAt(L('breathe'), null, 0.125, tempo).sx, 1.5); near(widgetFxAt(L('sway'), null, 0.125, tempo).rot, 30); near(widgetFxAt(L('float'), null, 0.125, tempo).dy, 0.25);
  assert.ok(widgetFxAt(L('blink'), null, 0.4, tempo).alpha < 1 && widgetFxAt(L('blink'), null, 0.1, tempo).alpha === 1);
  const slowTempo = [{ ...tempo[0], bpm: 60 }]; near(loopPhase(L('pulse').loop!, 0.25, slowTempo), 0.25); // đổi tempo thì vẫn theo nhịp
  for (const e of WIDGET_EFFECT_NAMES) for (const t of [0, 0.3, 1]) { const f = widgetFxAt(mo({ enter: { effect: e, sec: 1, ease: 'easeOutBack' } }, ), { from: 0, to: 9 }, t, tempo); for (const v of Object.values(f)) assert.ok(typeof v === 'object' || Number.isFinite(v), e); }
});

test('chuyển động widget: áp được cho MỌI loại widget qua layoutFrame; không có motion thì không thêm gì', () => {
  const ast = synthAst({ duration: 20 });
  let checked = 0;
  for (const type of ADDABLE_WIDGETS) {
    const base = defaultScene('1:1'); const w = createWidget(base, type); assert.ok(WIDGET_TYPES.includes(type));
    const scene: SceneDocument = { ...base, widgets: [{ ...w, motion: mo({ enter: { effect: 'fade', sec: 4, ease: 'linear' } }) }] };
    const plain: SceneDocument = { ...base, widgets: [w] };
    const d = derivedOf(ast);
    const a = layoutFrame(scene, d, ast, 2, undefined), b = layoutFrame(plain, d, ast, 2, undefined);
    if (!b.length || !b[0].prims.length) continue; // loại này không vẽ gì ở t này (ví dụ cần dữ liệu)
    checked++; assert.ok(a[0].fx && Math.abs(a[0].fx.alpha - 0.5) < 1e-9, type);
    assert.equal(b[0].fx, undefined, `${type}: không motion thì không có fx`);
    const alphaOf = (p: Primitive) => p.alpha; // fadePrim nhân độ đục
    assert.ok(a[0].prims.every((p, i) => Math.abs(alphaOf(p) - alphaOf(b[0].prims[i]) * 0.5) < 1e-9), `${type}: độ đục ×0,5`);
  }
  assert.ok(checked >= 12, `chỉ ${checked} loại widget được kiểm`);
});

test('chuyển động widget: renderFrame dời/co giãn quanh điểm neo; ẩn hẳn thì không vẽ; không motion thì chuỗi lệnh như cũ', () => {
  const ast = synthAst({ duration: 20 }), base = defaultScene('1:1'), w = createWidget(base, 'TIME_BAR');
  const run = (scene: SceneDocument, t: number) => { const { ctx, log } = recCtx(); renderFrame(scene, derivedOf(ast), ast, t, { ctx, width: 1000, height: 1000 } as never, 1); return log; };
  const plain = run({ ...base, widgets: [w] }, 1);
  const moved = run({ ...base, widgets: [{ ...w, motion: mo({ enter: { effect: 'pop', sec: 2, ease: 'linear' } }) }] }, 1);
  assert.ok(!plain.some((l) => l.startsWith('scale(')) && moved.some((l) => l.startsWith('scale(0.5,0.5)')));
  const gone = run({ ...base, widgets: [{ ...w, motion: mo({ enter: { effect: 'fade', sec: 2, ease: 'linear' } }) }] }, 0);
  assert.ok(!gone.some((l) => l.startsWith('fillText') || l.startsWith('clip')), 'alpha 0: widget không được vẽ');
  const after = run({ ...base, widgets: [{ ...w, motion: mo({ enter: { effect: 'pop', sec: 2, ease: 'linear' } }) }] }, 5);
  assert.deepEqual(after, run({ ...base, widgets: [w] }, 5)); assert.ok(!after.some((l) => l.startsWith('scale(')), 'hết pha vào: chuỗi lệnh y như không có motion');
});

test('chuyển động widget: đọc preset — hiệu ứng lạ về mặc định kèm cảnh báo, trống thì bỏ, vòng lưu → đọc lại không đổi', () => {
  const wd = (motion: unknown) => ({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'w', type: 'TEXT', layout: { x: 0, y: 0, width: 100, height: 50 }, properties: {}, motion }] });
  const ok = sanitizeScene(wd({ enter: { effect: 'zoom', sec: 1.5, ease: { cubicBezier: [0.2, 0, 0.2, 1] } }, loop: { effect: 'sway', amount: 0.3, every: 2, unit: 'BEATS' } }));
  assert.deepEqual(ok.warnings, []); assert.equal(ok.scene.widgets[0].motion?.enter?.effect, 'zoom'); assert.equal(ok.scene.widgets[0].motion?.exit, null);
  assert.deepEqual(sanitizeScene(JSON.parse(JSON.stringify(ok.scene))).scene.widgets[0].motion, ok.scene.widgets[0].motion);
  const bad = sanitizeScene(wd({ enter: { effect: 'khong-co', sec: 99, ease: 'lạ' }, loop: { effect: 'x', amount: 9, every: 0, unit: 'Y' } }));
  assert.ok(bad.warnings.length >= 6); assert.equal(bad.scene.widgets[0].motion?.enter?.effect, 'fade'); assert.equal(bad.scene.widgets[0].motion?.enter?.sec, 30); assert.equal(bad.scene.widgets[0].motion?.loop?.amount, 1);
  assert.equal(sanitizeScene(wd({ enter: null, exit: null, loop: null })).scene.widgets[0].motion, undefined);
  assert.equal(sanitizeScene(wd('x')).scene.widgets[0].motion, undefined); assert.equal(sanitizeScene(wd(undefined)).scene.widgets[0].motion, undefined);
});

test('chuyển cảnh nốt: bốn pha enter/hit/sustain/exit, trung tính ngoài các pha, tất định', () => {
  const pop = NOTE_TRANSITIONS['pop-in']; // lead 0,25 s, nốt từ 1 đến 2 s
  assert.equal(noteFxAt(pop, 1, 2, 0.5).fx.sx, 0, 'xa hơn `lead`: nốt còn ở điểm ẩn của pha enter'); assert.equal(noteFxAt(pop, 1, 2, 0.75).fx.sx, 0); assert.ok(noteFxAt(pop, 1, 2, 0.9).fx.sx > 0.5);
  assert.equal(noteFxAt(pop, 1, 2, 1).fx.sx, 1); assert.equal(noteFxAt(pop, 1, 2, 1.5).fx.sx, 1);
  const pulse = NOTE_TRANSITIONS.pulse; assert.equal(noteFxAt(pulse, 1, 2, 1).fx.sy, 1.6); assert.equal(noteFxAt(pulse, 1, 2, 1.25).fx.sy, 1, 'hết pha hit; thở ở beatPhase 0 → sin 0 = 0');
  near(noteFxAt(pulse, 1, 2, 1.5, 0.25).fx.sy, 1.08); // thở: sin(2π·0,25) = 1
  const shat = NOTE_TRANSITIONS.shatter; assert.equal(noteFxAt(shat, 1, 2, 2).fx.alpha, 1); assert.equal(noteFxAt(shat, 1, 2, 2.1).fx.alpha, 0, 'thân nốt tan nhanh; mảnh vỡ thay chỗ'); assert.ok(noteFxAt(shat, 1, 2, 2.04).fx.alpha > 0 && noteFxAt(shat, 1, 2, 2.04).fx.alpha < 1);
  const mor = NOTE_TRANSITIONS.morph; assert.equal(noteFxAt(mor, 1, 2, 0.5).morph, 0); assert.equal(noteFxAt(mor, 1, 2, 1).morph, 1); assert.equal(noteFxAt(mor, 1, 2, 2.35).morph, 0);
  for (const name of NOTE_TRANSITION_NAMES) for (const t of [0, 0.6, 0.9, 1, 1.4, 2, 2.2, 5]) { const r = noteFxAt(NOTE_TRANSITIONS[name], 1, 2, t, 0.3); assert.deepEqual(r, noteFxAt(NOTE_TRANSITIONS[name], 1, 2, t, 0.3)); for (const v of Object.values(r.fx)) assert.ok(Number.isFinite(v), name); }
  assert.equal(NOTE_TRANSITIONS.none.lead, 0);
});

test('chuyển cảnh nốt: applyNoteFx co giãn quanh tâm, dời theo chiều cao, morph giữ mép trái và bo hết cỡ', () => {
  const r = { x: 100, y: 50, w: 200, h: 20, radius: 3, opacity: 1, glow: 0.2 };
  assert.deepEqual(applyNoteFx(r, { dx: 0, dy: 0, sx: 1, sy: 1, alpha: 1, glow: 0 }, 1), r);
  const s = applyNoteFx(r, { dx: 0, dy: 0, sx: 0.5, sy: 2, alpha: 0.5, glow: 1 }, 1); assert.deepEqual([s.x, s.w, s.y, s.h, s.opacity, s.glow], [150, 100, 40, 40, 0.5, 1]);
  const d = applyNoteFx(r, { dx: 1, dy: -2, sx: 1, sy: 1, alpha: 1, glow: 0 }, 1); assert.deepEqual([d.x, d.y], [120, 10]);
  const m = applyNoteFx(r, { dx: 0, dy: 0, sx: 1, sy: 1, alpha: 1, glow: 0 }, 0); assert.deepEqual([m.x, m.w, m.radius], [100, 20, 10]); // viên tròn: dài = cao, bo hết cỡ
  const m2 = applyNoteFx(r, { dx: 0, dy: 0, sx: 1, sy: 1, alpha: 1, glow: 0 }, 0.5); assert.deepEqual([m2.w, m2.radius], [110, 6.5]);
  assert.deepEqual(r, { x: 100, y: 50, w: 200, h: 20, radius: 3, opacity: 1, glow: 0.2 }, 'không sửa bản vào');
});

test('morph cùng họ: chữ nhật bo góc ↔ viên thuốc ↔ tròn; đa giác lấy mẫu lại cùng số đỉnh rồi nội suy', () => {
  const rect = { w: 100, h: 40, radius: 4 }, pill = { w: 100, h: 40, radius: 20 }, circle = { w: 40, h: 40, radius: 20 };
  assert.deepEqual(morphRoundRect(rect, pill, 0), rect); assert.deepEqual(morphRoundRect(rect, pill, 1), pill); assert.equal(morphRoundRect(rect, pill, 0.5).radius, 12);
  assert.deepEqual(morphRoundRect(pill, circle, 1), circle); assert.ok(morphRoundRect({ w: 10, h: 10, radius: 0 }, { w: 10, h: 10, radius: 99 }, 1).radius <= 5, 'bán kính không vượt nửa cạnh ngắn');
  const sq: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]], tri: [number, number][] = [[0, 0], [10, 0], [5, 10]];
  const r = resamplePolygon(sq, 8); assert.equal(r.length, 8); assert.deepEqual(r[0], [0, 0]); assert.deepEqual(r[2], [10, 0]); assert.deepEqual(r[1], [5, 0]);
  const mid = morphPolygon(sq, tri, 0.5); assert.equal(mid.length, 4); assert.deepEqual(morphPolygon(sq, tri, 0), resamplePolygon(sq, 4)); assert.deepEqual(morphPolygon(sq, tri, 1), resamplePolygon(tri, 4));
  assert.equal(resamplePolygon([[1, 1]], 5).length, 5); assert.equal(resamplePolygon([], 3).length, 3);
  for (const p of morphPolygon(tri, sq, 0.3)) for (const v of p) assert.ok(Number.isFinite(v));
});

test('Piano Roll: template chuyển cảnh biến đổi hình nốt, none giữ nguyên; scene nhận tên template, tên lạ về none kèm cảnh báo', () => {
  const ast = synthAst(), index = buildIndex(ast.tracks, 10);
  const o = { width: 600, height: 200, windowSeconds: 4, playheadRatio: 0.3, pitchMin: 40, pitchMax: 90 };
  const base = layoutPianoRoll(index, ast.tempoMap, 0.3, o), none = layoutPianoRoll(index, ast.tempoMap, 0.3, { ...o, transition: { spec: NOTE_TRANSITIONS.none, beatPhase: 0 } });
  assert.deepEqual(none, base);
  const pop = layoutPianoRoll(index, ast.tempoMap, 0.3, { ...o, transition: { spec: NOTE_TRANSITIONS['pop-in'], beatPhase: 0 } });
  const first = (rs: typeof base) => rs.find((r) => r.id === 't1n1')!; // nốt Lead thứ hai bắt đầu 0,75 s, xa hơn `lead` so với t = 0,3: còn ở điểm ẩn
  assert.ok(first(pop).w < first(base).w && first(pop).h < first(base).h);
  const wd = (transition: unknown) => ({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PIANO_ROLL', layout: { x: 0, y: 0, width: 600, height: 200 }, properties: { transition } }] });
  assert.deepEqual(sanitizeScene(wd('drop-bounce')).warnings, []); assert.equal((sanitizeScene(wd('drop-bounce')).scene.widgets[0].properties as { transition: string }).transition, 'drop-bounce');
  const bad = sanitizeScene(wd('khong-co')); assert.equal((bad.scene.widgets[0].properties as { transition: string }).transition, 'none'); assert.ok(bad.warnings.length >= 1);
  assert.equal((sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PIANO_ROLL', layout: { x: 0, y: 0, width: 600, height: 200 }, properties: {} }] }).scene.widgets[0].properties as { transition: string }).transition, 'none');
});

test('shatter (T-18): mảnh vỡ tất định theo (id, t), bay ra, mờ dần, chặn số mảnh; ngoài khoảng thì rỗng', () => {
  const spec = NOTE_TRANSITIONS.shatter, box = { x: 100, y: 50, w: 80, h: 10 };
  assert.deepEqual(shatterShards(spec, 'n1', 2, 1.99, box), [], 'chưa tắt'); assert.deepEqual(shatterShards(spec, 'n1', 2, 2.7, box), [], 'hết khoảng');
  const a = shatterShards(spec, 'n1', 2, 2.3, box); assert.equal(a.length, 8); assert.deepEqual(a, shatterShards(spec, 'n1', 2, 2.3, box), 'cùng t cùng ảnh');
  assert.notDeepEqual(a, shatterShards(spec, 'n2', 2, 2.3, box), 'id khác, mảnh khác');
  const s0 = shatterShards(spec, 'n1', 2, 2, box), cx = 140; // k = 0: mảnh nằm đúng chỗ thân nốt, đục đủ
  near(s0.reduce((m, s) => m + s.w * s.h, 0), 80 * 10, 1e-9); assert.ok(s0.every((s) => s.alpha === 1 && s.rotation === 0 && s.x >= 100 - 1e-9 && s.x + s.w <= 180 + 1e-9));
  const far = (ss: typeof a) => ss.reduce((m, s) => m + Math.hypot(s.x + s.w / 2 - cx, s.y + s.h / 2 - 55), 0);
  assert.ok(far(shatterShards(spec, 'n1', 2, 2.5, box)) > far(a) && far(a) > far(s0), 'càng về sau càng xa tâm');
  assert.ok(shatterShards(spec, 'n1', 2, 2.6, box)[0].alpha < a[0].alpha, 'mờ dần');
  assert.equal(shatterShards(spec, 'n1', 2, 2.3, box, 3).length, 3, 'ngân sách'); assert.deepEqual(shatterShards(spec, 'n1', 2, 2.3, box, 0), []);
  const many = { ...spec, shatter: { pieces: 999, sec: 1, spread: 3, seed: 1 } }; assert.equal(shatterShards(many, 'n', 0, 0.5, box).length, MAX_SHATTER_PIECES);
  assert.equal(shatterShards({ ...spec, shatter: { pieces: 1, sec: 1, spread: 3, seed: 1 } }, 'n', 0, 0.5, box).length, 1);
  assert.equal(shatterShards(NOTE_TRANSITIONS.pulse, 'n1', 2, 2.3, box).length, 0, 'template khác không có mảnh');
  assert.ok(MAX_SHATTER_SHARDS_PER_FRAME >= MAX_SHATTER_PIECES);
});

test('shatter (T-18) trong Piano Roll: sau khi nốt tắt có rect xoay (mảnh vỡ), tất định, template none thì không', () => {
  const ast = synthAst({ duration: 20 });
  const scene = (transition: string) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PIANO_ROLL', layout: { x: 0, y: 0, width: 600, height: 200 }, properties: { transition, playheadPositionRatio: 0.5, keyboard: { enabled: false } } }] }).scene; // không bàn phím: vạch phát giữa làn, nốt đã tắt còn nằm bên trái vạch
  const rot = (tr: string, t: number) => layoutFrame(scene(tr), derivedOf(ast), ast, t)[0].prims.filter((p) => p.kind === 'rect' && p.rotation) as RectPrim[];
  // mọi nốt vừa tắt 0,2 s: ít nhất một lần có mảnh (nốt nằm ngoài tầm cao độ hoặc khuất sau bàn phím thì không có)
  const ends = [...new Set(ast.tracks.flatMap((tr) => tr.notes.map((n) => n.endTimeSeconds)))].map((e) => e + 0.2).filter((x) => x < 19);
  const hit = ends.find((t) => rot('shatter', t).length > 0); assert.ok(hit !== undefined, 'có khung hình có mảnh vỡ');
  const s = rot('shatter', hit!); assert.deepEqual(s, rot('shatter', hit!)); assert.equal(rot('none', hit!).length, 0);
  assert.ok(s.length <= MAX_SHATTER_SHARDS_PER_FRAME);
});

test('T-34b: chuyển động thủ tục và vật lý — hữu hạn, liền mạch ở chỗ lặp, tất định, giữ diện tích, vào/ra về trung tính', () => {
  const mk = (m: object) => ({ enter: null, exit: null, loop: null, ...m }) as never;
  const loop = (effect: string, a = 1) => mk({ loop: { effect, amount: a, every: 1, unit: 'BEATS' } });
  for (const e of ['wiggle', 'oscillate', 'shake', 'squash', 'bounce']) {
    for (const t of [0, 0.1, 0.25, 0.4999]) for (const v of Object.values(widgetFxAt(loop(e), null, t, tempo))) assert.ok(Number.isFinite(v), e);
    if (e !== 'shake') { // shake là cú giật mỗi vòng nên được phép nhảy ở đầu vòng
      const a = widgetFxAt(loop(e), null, 0.0001, tempo), b = widgetFxAt(loop(e), null, 0.4999, tempo); // đầu và cuối một vòng gần nhau (liền mạch)
      for (const k of ['dx', 'dy', 'rot', 'sx', 'sy'] as const) assert.ok(Math.abs(a[k] - b[k]) < 0.05, e + k);
    }
    assert.deepEqual(widgetFxAt(loop(e), null, 0.3, tempo), widgetFxAt(loop(e), null, 0.3, tempo)); // tất định
    assert.deepEqual(widgetFxAt(loop(e, 0), null, 0.3, tempo), { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, alpha: 1 }, e + ' amount 0 = không đổi');
  }
  for (const t of [0.05, 0.13, 0.31, 0.44]) { const f = widgetFxAt(loop('squash'), null, t, tempo); near(f.sx * f.sy, 1); }
  assert.ok(widgetFxAt(loop('bounce'), null, 0.25, tempo).dy < -0.3 && widgetFxAt(loop('bounce'), null, 0.0001, tempo).dy > -0.01); // lên cao ở giữa, chạm đất ở đầu vòng
  for (const e of ['bounce-in', 'overshoot', 'spring', 'anticipate']) {
    const m = mk({ enter: { effect: e, sec: 1, ease: 'linear' }, exit: { effect: e, sec: 1, ease: 'linear' } });
    const rg = { from: 0, to: 10 };
    for (const t of [0, 0.2, 0.5, 0.8, 1, 5, 9, 9.3, 9.7, 10]) for (const v of Object.values(widgetFxAt(m, rg, t, tempo))) assert.ok(Number.isFinite(v), e);
    for (const t of [0, 0.2, 0.5, 0.8, 1, 9, 9.5, 10]) { const f = widgetFxAt(m, rg, t, tempo); assert.ok(f.sx >= 0 && f.sy >= 0 && f.alpha >= 0 && f.alpha <= 1, e); }
    assert.deepEqual(widgetFxAt(m, rg, 1, tempo), NEUTRAL_WFX); assert.deepEqual(widgetFxAt(m, rg, 5, tempo), NEUTRAL_WFX);
    const e0 = widgetFxAt(m, rg, 0, tempo), x0 = widgetFxAt(m, rg, 9.9999, tempo); // đầu vào ở điểm ẩn; cuối ra cũng ở điểm ẩn
    assert.ok(e0.alpha < 1 || e0.sx < 1 || e0.dx !== 0 || e0.dy !== 0, e + ' điểm ẩn'); assert.ok(x0.alpha < 1 || x0.sx < 1 || x0.dx !== 0 || x0.dy !== 0, e + ' điểm ẩn khi ra');
  }
  const ov = (t: number) => widgetFxAt(mk({ enter: { effect: 'overshoot', sec: 1, ease: 'linear' } }), { from: 0, to: 10 }, t, tempo).sx;
  assert.ok(Math.max(...[0.5, 0.6, 0.7, 0.8].map(ov)) > 1, 'overshoot vọt quá 1 rồi về'); // vọt quá
  const bi = (t: number) => widgetFxAt(mk({ enter: { effect: 'bounce-in', sec: 1, ease: 'linear' } }), { from: 0, to: 10 }, t, tempo).dy;
  for (let t = 0; t <= 1; t += 0.05) assert.ok(bi(t) <= 1e-9, 'bounce-in không vượt qua vị trí đích'); // chỉ nảy từ trên xuống
});

test('T-34d: lộ bằng mặt nạ — p theo easing, bỏ trường khi lộ hết, ra chạy ngược, không đổi dời/co giãn/độ đục; renderFrame cắt thêm đúng hình', () => {
  const rg = { from: 0, to: 10 }, mk = (o: object) => ({ enter: null, exit: null, loop: null, ...o }) as never;
  const KIND: Record<string, string> = { 'wipe-right': 'wipe-right', 'wipe-left': 'wipe-left', 'wipe-down': 'wipe-down', 'wipe-up': 'wipe-up', 'clock-wipe': 'clock', iris: 'iris' };
  for (const [e, kind] of Object.entries(KIND)) {
    const m = mk({ enter: { effect: e, sec: 2, ease: 'linear' }, exit: { effect: e, sec: 2, ease: 'linear' } });
    const a = widgetFxAt(m, rg, 0, tempo), b = widgetFxAt(m, rg, 1, tempo), c = widgetFxAt(m, rg, 2, tempo), d = widgetFxAt(m, rg, 9, tempo);
    assert.deepEqual(a.reveal, { kind, p: 0 }, e); near(b.reveal!.p, 0.5); assert.equal(c.reveal, undefined); assert.deepEqual(widgetFxAt(m, rg, 5, tempo), NEUTRAL_WFX); near(d.reveal!.p, 0.5);
    for (const f of [a, b, d]) { assert.equal(f.alpha, 1); assert.equal(f.sx, 1); assert.equal(f.dx, 0); } // chỉ mặt nạ, không đổi gì khác
    near(widgetFxAt(m, rg, 9.5, tempo).reveal!.p, 0.25);
  }
  const both = widgetFxAt(mk({ enter: { effect: 'iris', sec: 1, ease: 'linear' }, loop: { effect: 'sway', amount: 1, every: 1, unit: 'BEATS' } }), rg, 0.3, tempo);
  assert.ok(both.reveal && both.rot !== 0, 'giữ phần lộ khi có thêm chuyển động lặp');
  const ast = synthAst({ duration: 20 }), base = defaultScene('1:1'), w = createWidget(base, 'TIME_BAR');
  const run = (scene: SceneDocument, t: number) => { const { ctx, log } = recCtx(); renderFrame(scene, derivedOf(ast), ast, t, { ctx, width: 1000, height: 1000 } as never, 1); return log; };
  const lay = w.layout, wipe = { ...w, motion: mk({ enter: { effect: 'wipe-right', sec: 2, ease: 'linear' } }) };
  const half = run({ ...base, widgets: [wipe] }, 1), clips = half.filter((l) => l.startsWith('rect(') );
  assert.ok(clips.includes(`rect(0,0,${Number((lay.width * 0.5).toFixed(4))},${Number(lay.height.toFixed(4))})`), 'rect cắt theo nửa bề rộng: ' + clips.join(' | '));
  assert.equal(half.filter((l) => l === 'clip()').length, 2, 'cắt khung widget rồi cắt thêm theo mặt nạ');
  assert.ok(!run({ ...base, widgets: [wipe] }, 0).some((l) => l.startsWith('fillText') || l.startsWith('clip')), 'p = 0: chưa lộ gì thì không vẽ');
  assert.deepEqual(run({ ...base, widgets: [wipe] }, 5), run({ ...base, widgets: [w] }, 5), 'hết pha vào: chuỗi lệnh y như không có motion');
  const iris = run({ ...base, widgets: [{ ...w, motion: mk({ enter: { effect: 'iris', sec: 2, ease: 'linear' } }) }] }, 1), clock = run({ ...base, widgets: [{ ...w, motion: mk({ enter: { effect: 'clock-wipe', sec: 2, ease: 'linear' } }) }] }, 1);
  assert.ok(iris.filter((l) => l.startsWith('lineTo(')).length >= 90 && clock.filter((l) => l.startsWith('lineTo(')).length >= 40); // đa giác cố định số đỉnh
  assert.deepEqual(run({ ...base, widgets: [wipe] }, 1), half); // tất định
  const ok = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'w', type: 'TEXT', layout: { x: 0, y: 0, width: 100, height: 50 }, properties: {}, motion: { enter: { effect: 'clock-wipe', sec: 1, ease: 'linear' }, exit: { effect: 'iris', sec: 1, ease: 'linear' }, loop: null } }] });
  assert.deepEqual(ok.warnings, []); assert.equal(ok.scene.widgets[0].motion?.enter?.effect, 'clock-wipe');
});

test('T-18 chuyển động nốt tự dựng: bốn pha cho đúng giá trị ở điểm cực, tất định, kênh xoay và pha kêu', async () => {
  const { customToSpec, resolveNoteTransition, DEFAULT_CUSTOM_TRANSITION, CUSTOM_NEUTRAL } = await import('../src/index.ts');
  const ph = (o: object) => ({ ms: 0, ease: 'linear', ...CUSTOM_NEUTRAL, ...o });
  const c = { name: 'x', license: 'CC0-1.0', enter: ph({ ms: 500, scaleX: 0, dy: 2, opacity: 0 }), hit: ph({ ms: 200, scaleY: 2, rotate: 90 }), sustain: ph({ scaleY: 1.5 }), exit: ph({ ms: 400, opacity: 0, dx: 3 }) };
  const sp = customToSpec(c); assert.equal(customToSpec(c), sp, 'nhớ theo đối tượng');
  const at = (t: number, bp = 0) => noteFxAt(sp, 1, 2, t, bp).fx;
  near(at(0.5).sx, 0); near(at(0.5).dy, 2); near(at(0.5).alpha, 0); near(at(0.75).sx, 0.5); near(at(0.75).dy, 1); near(at(1).sx, 1);
  near(at(1).sy, 2); near(at(1).rot, 90); near(at(1.1).sy, 1.5); near(at(1.1).rot, 45); near(at(1.2).sy, 1);
  near(at(1.5, 0.25).sy, 1.5, 1e-9); near(at(1.5, 0).sy, 1); near(at(1.5, 0.75).sy, 0.5, 1e-9);
  near(at(2).alpha, 1); near(at(2.2).alpha, 0.5); near(at(2.2).dx, 1.5); near(at(3).alpha, 0); near(at(3).dx, 3);
  assert.deepEqual(at(0.8, 0.3), at(0.8, 0.3)); assert.deepEqual(noteFxAt(sp, 1, 2, 1.3), noteFxAt(sp, 1, 2, 1.3));
  assert.equal(resolveNoteTransition('none'), undefined); assert.equal(resolveNoteTransition('lạ'), undefined);
  assert.equal(resolveNoteTransition('pop-in'), NOTE_TRANSITIONS['pop-in']); assert.equal(resolveNoteTransition('custom', c), sp);
  assert.ok(resolveNoteTransition('custom'), 'thiếu dữ liệu → dùng mặc định'); assert.ok(DEFAULT_CUSTOM_TRANSITION.enter.ms > 0);
  // xoay áp lên hộp nốt; không xoay thì không có khoá rotation
  const box = { x: 0, y: 0, w: 10, h: 4, radius: 1, opacity: 1, glow: 0 };
  assert.equal(applyNoteFx(box, at(1), 1).rotation, 90); assert.ok(!('rotation' in applyNoteFx(box, NOTE_TRANSITIONS.pulse && noteFxAt(NOTE_TRANSITIONS.pulse, 1, 2, 1).fx, 1)));
});

test('T-18 chuyển động nốt tự dựng: bộ đọc kẹp giá trị kèm cảnh báo, bỏ khoá lạ, easing sai về mặc định; scene giữ dữ liệu và tương thích bản cũ', async () => {
  const { sanitizeCustomTransition, silentSanitizer, DEFAULT_CUSTOM_TRANSITION } = await import('../src/index.ts');
  const warns: string[] = [], S = { ...silentSanitizer(), warn: (p: string) => { warns.push(p); }, num: (v: unknown, d: number, lo: number, hi: number, p: string) => { if (v === undefined) return d; if (typeof v !== 'number' || !Number.isFinite(v)) { warns.push(p); return d; } if (v < lo || v > hi) warns.push(p); return Math.min(hi, Math.max(lo, v)); } };
  const r = sanitizeCustomTransition(S, { name: 'a', evil: 1, enter: { ms: 99999, ease: 'khong-co', scaleX: -3, rotate: 1e6, junk: 1 }, hit: { ease: { cubicBezier: [0.1, 0.2, 0.3, 0.4], x: 1 } }, exit: 5 }, 'p');
  assert.equal(r.enter.ms, 3000); assert.equal(r.enter.scaleX, 0); assert.equal(r.enter.rotate, 720); assert.equal(r.enter.ease, DEFAULT_CUSTOM_TRANSITION.enter.ease);
  assert.deepEqual(r.hit.ease, { cubicBezier: [0.1, 0.2, 0.3, 0.4] }); assert.ok(!('evil' in r) && !('junk' in r.enter));
  assert.ok(warns.includes('p.enter.ms') && warns.includes('p.enter.scaleX') && warns.includes('p.enter.rotate') && warns.includes('p.exit'), warns.join());
  assert.deepEqual(sanitizeCustomTransition(S, undefined, 'p'), DEFAULT_CUSTOM_TRANSITION);
  const wd = (properties: object) => ({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PIANO_ROLL', layout: { x: 0, y: 0, width: 600, height: 200 }, properties }] });
  const props = (s: unknown) => (s as ReturnType<typeof sanitizeScene>).scene.widgets[0].properties as { transition: string; transitionCustom?: { hit: { scaleY: number } } };
  const a = sanitizeScene(wd({ transition: 'custom', transitionCustom: { hit: { ms: 100, scaleY: 9 } } }));
  assert.equal(props(a).transition, 'custom'); assert.equal(props(a).transitionCustom!.hit.scaleY, 4); assert.ok(a.warnings.some((x) => String((x.details as { path: string }).path).endsWith('transitionCustom.hit.scaleY')));
  assert.ok(props(sanitizeScene(wd({ transition: 'custom' }))).transitionCustom, 'chọn custom mà thiếu dữ liệu → mặc định');
  assert.ok(!('transitionCustom' in props(sanitizeScene(wd({ transition: 'pop-in' })))), 'bản cũ không có khoá mới');
  assert.ok(props(sanitizeScene(wd({ transition: 'pop-in', transitionCustom: {} }))).transitionCustom, 'đổi sang template khác vẫn giữ dữ liệu để chọn lại');
  // Piano Roll vẽ nốt xoay: có rotation ở hộp nốt khi pha hit đang chạy
  const ast = synthAst(), index = buildIndex(ast.tracks, 10), n = ast.tracks[0].notes[0].startTimeSeconds;
  const spec = customToSpecOf({ hit: { ms: 400, rotate: 45 } });
  const rs = layoutPianoRoll(index, ast.tempoMap, n + 0.01, { width: 600, height: 200, windowSeconds: 4, playheadRatio: 0.3, pitchMin: 40, pitchMax: 90, transition: { spec, beatPhase: 0 } });
  assert.ok(rs.some((x) => (x.rotation ?? 0) > 40));
  function customToSpecOf(o: { hit: { ms: number; rotate: number } }) { return NOTE_TRANSITIONS.none && { ...NOTE_TRANSITIONS.none, hitSec: o.hit.ms / 1000, hit: { rot: o.hit.rotate }, hitEase: 'linear' as const }; }
});

test('T-18 chuyển động nốt tự dựng: kênh glow và ripple theo pha, easing đường cong riêng, tương thích bản cũ', async () => {
  const { customToSpec, sanitizeCustomTransition, silentSanitizer, phaseRipplesAt, CUSTOM_NEUTRAL, DEFAULT_CUSTOM_TRANSITION } = await import('../src/index.ts');
  const ph = (o: object) => ({ ms: 0, ease: 'linear', ...CUSTOM_NEUTRAL, ...o });
  const c = { name: '', license: '', enter: ph({ ms: 400, ripple: 0.5 }), hit: ph({ ms: 200, glow: 0.8, ripple: 1, ease: { cubicBezier: [0, 0, 1, 1] } }), sustain: ph({ glow: 0.4, ripple: 1 }), exit: ph({ ms: 500, glow: 1, ripple: 0.2 }) };
  const sp = customToSpec(c), at = (t: number, bp = 0) => noteFxAt(sp, 1, 2, t, bp).fx;
  near(at(1).glow, 0.8); near(at(1.1).glow, 0.4); near(at(1.2).glow, 0); near(at(1.5, 0.25).glow, 0.4, 1e-9); near(at(2.25).glow, 0.5); near(at(3).glow, 1);
  near(at(1.1).alpha, 1); // easing { cubicBezier: [0,0,1,1] } ≈ tuyến tính
  // vòng gợn: enter trước nốt (từ đầu), hit từ đầu nốt, exit từ cuối nốt; sustain không có; ngoài khoảng thì không
  assert.equal(phaseRipplesAt(sp, 1, 2, 0.5, 1).length, 0); assert.equal(phaseRipplesAt(sp, 1, 2, 0.8, 1).length, 1);
  assert.equal(phaseRipplesAt(sp, 1, 2, 1.1, 1).length, 1); assert.equal(phaseRipplesAt(sp, 1, 2, 1.5, 1).length, 0);
  const ex = phaseRipplesAt(sp, 1, 2, 2.25, 1); assert.equal(ex.length, 1); assert.equal(ex[0].from, 'end'); assert.ok(ex[0].r > 0.5 && ex[0].alpha > 0);
  assert.deepEqual(phaseRipplesAt(sp, 1, 2, 1.1, 2), phaseRipplesAt(sp, 1, 2, 1.1, 2).map((x) => ({ ...x })));
  assert.ok(phaseRipplesAt(sp, 1, 2, 1.1, 2)[0].r > phaseRipplesAt(sp, 1, 2, 1.1, 1)[0].r, 'bán kính theo chiều cao nốt');
  assert.ok(!('ripples' in customToSpec({ ...c, enter: ph({ ms: 100 }), hit: ph({ ms: 0, ripple: 1 }), exit: ph({}) })), 'ms = 0 thì không có vòng gợn');
  // bộ đọc: kẹp, bản cũ không có hai khoá thì là 0; cubicBezier giữ nguyên
  const S = silentSanitizer();
  const r = sanitizeCustomTransition(S, { hit: { ripple: 9, glow: -1, ease: { cubicBezier: [0.1, -0.5, 0.9, 1.5] } }, exit: { scaleX: 2 } }, 'p');
  assert.equal(r.hit.ripple, 1); assert.equal(r.hit.glow, 0); assert.deepEqual(r.hit.ease, { cubicBezier: [0.1, -0.5, 0.9, 1.5] });
  assert.equal(r.exit.ripple, 0); assert.equal(r.exit.glow, 0); assert.equal(DEFAULT_CUSTOM_TRANSITION.hit.glow, 0);
  // Piano Roll: vòng gợn của pha hit xuất hiện trong khung vẽ khi nốt vừa chạm
  const ast = synthAst({ duration: 20 }), n = ast.tracks[0].notes[0].startTimeSeconds;
  const scene = (tc: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PIANO_ROLL', layout: { x: 0, y: 0, width: 600, height: 200 }, properties: { transition: 'custom', transitionCustom: tc, playheadPositionRatio: 0.5, keyboard: { enabled: false } } }] }).scene;
  const rings = (tc: object, t: number) => layoutFrame(scene(tc), derivedOf(ast), ast, t)[0].prims.filter((p) => p.kind === 'rect' && p.fill === '#00000000') as RectPrim[];
  assert.ok(rings({ ...c, hit: ph({ ms: 400, ripple: 1 }) }, n + 0.1).length > 0); assert.deepEqual(rings({ ...c, hit: ph({ ms: 400, ripple: 1 }) }, n + 0.1), rings({ ...c, hit: ph({ ms: 400, ripple: 1 }) }, n + 0.1));
  assert.equal(rings({ ...c, enter: ph({}), hit: ph({ ms: 400 }), exit: ph({}) }, n + 0.1).length, 0, 'ripple = 0 thì không có vòng');
});
