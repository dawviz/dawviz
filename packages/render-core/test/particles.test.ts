// T-20: hạt không trạng thái: băm tất định, vị trí dạng đóng theo tuổi, giới hạn số hạt, sanitize, qua layoutFrame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PARTICLES, buildIndex, hash32, layoutFrame, particlePrims, sanitizeScene, SCENE_SCHEMA_VERSION, strHash, unit, type ParticleProps, type RectPrim } from '../src/index.ts';
import { derivedOf, synthAst } from './helpers.ts';

const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const ast = (notes: [number, number, number, number][]) => synthAst({ tracks: [{ name: 'a', color: '#ff0000', notes }, { name: 'b', color: '#0000ff', notes: [] }], duration: 20 });
const prims = (a: ReturnType<typeof ast>, props: Partial<ParticleProps>, t: number, W = 1000, H = 500) =>
  particlePrims({ ...DEFAULT_PARTICLES, ...props }, W, H, t, buildIndex(a.tracks, 20).tracks) as RectPrim[];
/** Một hạt, không ngẫu nhiên, để tính tay. */
const FLAT: Partial<ParticleProps> = { perNote: 1, velocityScale: false, spread: 0, speedSpread: 0, gravity: 0, angle: 0, speed: 100, sizeStart: 10, sizeEnd: 10, originX: 'CENTER', originY: 1, life: 2, fade: false, opacity: 1, glow: 0 };

test('băm: tất định, trong [0,1), phân bố không lệch hẳn; strHash ổn định', () => {
  assert.equal(hash32(1, 2, 3), hash32(1, 2, 3)); assert.notEqual(hash32(1, 2, 3), hash32(1, 2, 4)); assert.notEqual(hash32(1, 2, 3), hash32(2, 1, 3));
  let sum = 0; for (let i = 0; i < 5000; i++) { const u = unit(7, i, 3); assert.ok(u >= 0 && u < 1); sum += u; }
  assert.ok(Math.abs(sum / 5000 - 0.5) < 0.02); assert.equal(strHash('t0n5'), strHash('t0n5')); assert.notEqual(strHash('t0n5'), strHash('t0n6'));
});

test('vị trí dạng đóng: bay lên với tốc độ không đổi; tuổi 0,5 s ở 100 pt/s → lên 50 pt từ đáy', () => {
  const a = ast([[60, 0, 1, 100]]);                                         // nốt bắt đầu ở 0 s
  const p = prims(a, FLAT, 0.5); assert.equal(p.length, 1);
  near(p[0].x + 5, 500); near(p[0].y + 5, 500 - 50); assert.equal(p[0].w, 10); assert.equal(p[0].fill, '#ff0000'); assert.equal(p[0].radius, 5);
  const q = prims(a, FLAT, 1.5); near(q[0].y + 5, 500 - 150);
});

test('trọng lực: y thêm ½·g·tuổi²; góc 90° bay sang phải', () => {
  const a = ast([[60, 0, 1, 100]]);
  near(prims(a, { ...FLAT, speed: 0, gravity: 200 }, 1)[0].y + 5, 500 + 0.5 * 200 * 1);
  const r = prims(a, { ...FLAT, angle: 90 }, 1)[0]; near(r.x + 5, 500 + 100); near(r.y + 5, 500);
});

test('tuổi thọ và mờ dần: chưa tới nốt thì không có, hết tuổi thì mất; mờ tuyến tính; kích thước nội suy', () => {
  const a = ast([[60, 1, 1, 100]]);                                        // bắt đầu ở 0,5 s
  assert.equal(prims(a, FLAT, 0.4).length, 0); assert.equal(prims(a, FLAT, 0.5).length, 1); assert.equal(prims(a, FLAT, 2.49).length, 1); assert.equal(prims(a, FLAT, 2.5).length, 0);
  const f = prims(a, { ...FLAT, fade: true, opacity: 0.8, sizeStart: 20, sizeEnd: 0 }, 1.5); near(f[0].alpha, 0.4); near(f[0].w, 10);
  assert.equal(prims(a, FLAT, -1).length, 0);
});

test('"ngẫu nhiên" ổn định: cùng t cho cùng khung, không phụ thuộc đã vẽ t nào trước; đổi seed thì đổi; mọi hạt của một nốt khác nhau', () => {
  const a = ast([[60, 0, 1, 100], [64, 1, 1, 90]]), P = { ...DEFAULT_PARTICLES, perNote: 8 };
  const first = prims(a, P, 1.3); prims(a, P, 0.2); prims(a, P, 9);
  assert.deepEqual(prims(a, P, 1.3), first);
  assert.notDeepEqual(prims(a, { ...P, seed: 2 }, 1.3), first);
  assert.ok(new Set(first.slice(0, 8).map((r) => `${r.x.toFixed(3)},${r.y.toFixed(3)}`)).size === 8);
});

test('perNote và velocityScale: nốt mạnh sinh nhiều hơn; luôn ≥ 1 hạt', () => {
  const a = ast([[60, 0, 1, 127], [62, 0, 1, 1]]);
  const n = (vel: boolean) => prims(a, { ...FLAT, perNote: 10, velocityScale: vel, originX: 'PITCH' }, 0.1).length;
  assert.equal(n(false), 20); assert.equal(n(true), 10 + 3);               // 127 → 10; 1 → round(10·(0,3+0,7/127)) = 3
});

test('giới hạn số hạt: giữ hạt của nốt MỚI nhất', () => {
  const notes: [number, number, number, number][] = Array.from({ length: 30 }, (_, i) => [60 + (i % 12), i * 0.2, 0.1, 100]); // mỗi 0,1 s
  const a = ast(notes), p = prims(a, { ...FLAT, perNote: 4, maxParticles: 50, life: 5, originX: 'PITCH', pitchMin: 60, pitchMax: 71 }, 2.9);
  assert.equal(p.length, 50);
  const many = prims(a, { ...FLAT, perNote: 4, maxParticles: 4000, life: 5 }, 2.9).length; assert.ok(many > 50);
});

test('màu: theo track hoặc một màu; vị trí ngang theo cao độ; rải đều trong bề rộng', () => {
  const a = ast([[21, 0, 1, 100], [108, 0, 1, 100]]);
  const byPitch = prims(a, { ...FLAT, originX: 'PITCH' }, 0).map((r) => Math.round(r.x + 5)).sort((x, y) => x - y); assert.deepEqual(byPitch, [0, 1000]);
  assert.ok(prims(a, { ...FLAT, colorMode: 'SOLID', color: '#00ff00' }, 0).every((r) => r.fill === '#00ff00'));
  const sp = prims(a, { ...FLAT, perNote: 24, velocityScale: false, originX: 'SPREAD' }, 0); assert.ok(sp.every((r) => r.x + 5 >= 0 && r.x + 5 <= 1000)); assert.ok(Math.max(...sp.map((r) => r.x)) - Math.min(...sp.map((r) => r.x)) > 300);
});

test('sanitizeScene + layoutFrame: mặc định, kẹp số, pitchMin ≥ pitchMax về mặc định; widget vẽ qua layoutFrame', () => {
  const mk = (properties: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PARTICLES', layout: { x: 0, y: 0, width: 600, height: 300 }, properties }] });
  const ok = mk({}); assert.deepEqual(ok.warnings, []); assert.deepEqual(ok.scene.widgets[0].properties, DEFAULT_PARTICLES);
  const bad = mk({ perNote: 999, life: 0, pitchMin: 90, pitchMax: 20, shape: 'HEART', color: 'red' }); const q = bad.scene.widgets[0].properties as ParticleProps;
  assert.equal(q.perNote, 24); assert.equal(q.life, 0.2); assert.equal(q.pitchMin, DEFAULT_PARTICLES.pitchMin); assert.equal(q.shape, 'CIRCLE'); assert.ok(bad.warnings.length >= 4);
  const a = ast([[60, 0, 1, 100]]), fr = layoutFrame(ok.scene, derivedOf(a), a, 0.5)[0];
  assert.ok(fr.prims.length >= 1 && fr.prims.every((r) => r.kind === 'rect'));
});

test('originX NOTE: hạt xuất phát đúng chỗ nốt chạm vạch phát của Piano Roll (cao độ → hàng, ngang → vạch phát), ngoài tầm thì không sinh hạt', () => {
  const a = ast([[60, 1, 2, 100], [30, 1, 2, 100]]);
  const scene = sanitizeScene({
    schemaVersion: SCENE_SCHEMA_VERSION, presetName: 't', author: 't',
    canvas: { aspectRatio: '16:9', designWidth: 1000, designHeight: 500 },
    widgets: [
      { id: 'roll', type: 'PIANO_ROLL', zIndex: 0, visible: true, layout: { x: 100, y: 50, width: 800, height: 400, rotation: 0, anchor: { x: 0.5, y: 0.5 } },
        properties: { pitchRangeMode: 'CUSTOM', pitchMin: 48, pitchMax: 71, playheadPositionRatio: 0.25, visibleSeconds: 4, keyboard: { enabled: false } } },
      { id: 'fx', type: 'PARTICLES', zIndex: 1, visible: true, layout: { x: 700, y: 300, width: 50, height: 50, rotation: 30, anchor: { x: 0.5, y: 0.5 } }, // khung widget nhỏ, xa, xoay: không ảnh hưởng vị trí hạt
        properties: { ...FLAT, originX: 'NOTE', speed: 0 } },
    ],
  }).scene;
  const fx = layoutFrame(scene, derivedOf(a), a, 1).find((w) => w.widget.id === 'fx')!.prims as RectPrim[];
  assert.equal(fx.length, 1, 'chỉ nốt 60 trong tầm 48–71; nốt 30 ngoài tầm');
  // vạch phát: 100 + 800 × 0,25 = 300; hàng: (71 − 60) × (400 / 24) + nửa hàng = 183,33 + 8,33 → y = 50 + 191,67
  near(fx[0].x + fx[0].w / 2, 300, 1e-6); near(fx[0].y + fx[0].h / 2, 50 + 11 * (400 / 24) + 400 / 24 / 2, 1e-6);
  const noRoll = { ...scene, widgets: scene.widgets.filter((w) => w.type !== 'PIANO_ROLL') };
  assert.equal((layoutFrame(noRoll, derivedOf(a), a, 1)[0].prims as RectPrim[]).length, 0); // không có Piano Roll: không có hạt
});

test('hạt nền AMBIENT: hạt i sinh ở i/rate, tuổi trong [0, life); khung giống nhau bất kể thứ tự vẽ; không phụ thuộc nốt', () => {
  const a = ast([]);
  const A: Partial<ParticleProps> = { originX: 'AMBIENT', rate: 10, life: 2, fade: false, opacity: 1, speed: 0, gravity: 0, glow: 0, sizeStart: 6, sizeEnd: 6 };
  assert.equal(prims(a, A, 0).length, 1);                  // i = 0 sinh ở 0 s
  assert.equal(prims(a, A, 5).length, 20);                 // life × rate hạt đang sống
  const first = prims(a, A, 7.3); prims(a, A, 1); const again = prims(a, A, 7.3);
  assert.deepEqual(first, again);
  for (const r of first) { assert.ok(r.x + 3 >= 0 && r.x + 3 <= 1000 && r.y + 3 >= 0 && r.y + 3 <= 500); assert.equal(r.fill, '#ffffff'); }
  assert.notDeepEqual(prims(a, A, 7.3), prims(a, { ...A, seed: 2 }, 7.3));
  assert.equal(prims(a, { ...A, maxParticles: 50 }, 30).length, 20);
  assert.equal(prims(a, A, -1).length, 0);
});

test('hạt nền: độ đục dạng chuông khi fade; trôi theo gravity', () => {
  const a = ast([]);
  const A: Partial<ParticleProps> = { originX: 'AMBIENT', rate: 1, life: 4, fade: true, opacity: 1, speed: 0, gravity: 8, glow: 0 };
  const at = (t: number) => prims(a, A, t).find((r) => r.alpha > 0);
  const mid = prims(a, A, 8 + 1.0).filter((r) => r.alpha > 0).map((r) => r.alpha).sort((x, y) => y - x)[0]; // hạt tuổi 1 s: u = 0,25
  near(mid, Math.min(1, 0.25 / 0.15) * 0.75);
  assert.ok(at(9));
});

test('sao: twinkle tất định, nằm trong [1 − twinkle, 1]; fadeIn; hình STAR; sanitize', () => {
  const a = ast([]);
  const S: Partial<ParticleProps> = { originX: 'AMBIENT', rate: 10, life: 8, speed: 0, gravity: 0, opacity: 1, fade: false, glow: 0, sizeStart: 3, sizeEnd: 3, twinkle: 0.6, twinkleHz: 2 };
  const al = (t: number) => prims(a, S, t).map((r) => r.alpha);
  assert.deepEqual(al(30.3), al(30.3));
  const seen = new Set<number>(); for (let t = 30; t < 32; t += 0.05) for (const x of al(t)) { assert.ok(x >= 0.4 - 1e-9 && x <= 1 + 1e-9, String(x)); seen.add(Math.round(x * 100)); }
  assert.ok(seen.size > 10);                                          // thật sự nhấp nháy
  assert.ok(prims(a, { ...S, twinkle: 0 }, 30.3).every((r) => r.alpha === 1)); // twinkle 0: không đổi hành vi
  assert.deepEqual(prims(a, { ...S, twinkle: 0 }, 5).map((r) => [r.x, r.y]), prims(a, { ...S, twinkle: 0.9 }, 5).map((r) => [r.x, r.y])); // vị trí không đổi
  const F: Partial<ParticleProps> = { originX: 'AMBIENT', rate: 1, life: 4, fade: true, opacity: 1, speed: 0, gravity: 0, glow: 0 };
  const all = (o: Partial<ParticleProps>) => prims(a, { ...F, ...o }, 9).map((r) => r.alpha).filter((x) => x > 0).sort((x, y) => y - x); // tuổi 1, 2, 3 s: u = 0,25 / 0,5 / 0,75
  const d0 = all({}), d5 = all({ fadeIn: 0.5 });
  [0.75, 0.5, 0.25].forEach((v, n) => near(d0[n], v)); [0.5, 0.375, 0.25].forEach((v, n) => near(d5[n], v));
  const star = prims(ast([[60, 0, 1, 100]]), { ...FLAT, shape: 'STAR' }, 0.5);
  assert.equal(star.length, 3); near(star[0].w, 22); assert.ok(star[0].h < 3); near(star[1].h, 22); near(star[0].x + star[0].w / 2, star[2].x + star[2].w / 2);
  const q = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PARTICLES', layout: { x: 0, y: 0, width: 100, height: 100 }, properties: { shape: 'STAR', twinkle: 3, twinkleHz: 99, fadeIn: 0 } }] } as never).scene.widgets[0].properties as ParticleProps;
  assert.equal(q.shape, 'STAR'); assert.equal(q.twinkle, 1); assert.equal(q.twinkleHz, 8); assert.equal(q.fadeIn, 0.05);
  assert.equal(DEFAULT_PARTICLES.twinkle, 0); assert.equal(DEFAULT_PARTICLES.fadeIn, 0.15);
});

test('hình RING và BOKEH; sizeSpread tất định; CIRCLE/SQUARE giữ nguyên khi không dùng thuộc tính mới', () => {
  const a = ast([[60, 0, 1, 100]]);
  const ring = prims(a, { ...FLAT, shape: 'RING' }, 0.5); assert.equal(ring.length, 1); assert.equal(ring[0].fill, 'transparent'); near(ring[0].strokeWidth, 1.2); near(ring[0].w + ring[0].strokeWidth, 10);
  const bk = prims(a, { ...FLAT, shape: 'BOKEH' }, 0.5); assert.equal(bk.length, 2); near(bk[0].alpha, 0.35); assert.equal(bk[0].strokeWidth, 0); assert.ok(bk[1].strokeWidth > 0);
  const many = { ...FLAT, perNote: 12, spread: 360, sizeSpread: 0.5 };
  const sizes = prims(a, many, 0.5).map((r) => r.w); assert.deepEqual(sizes, prims(a, many, 0.5).map((r) => r.w));
  assert.ok(sizes.every((s) => s >= 5 && s <= 15) && new Set(sizes).size > 1);
  assert.equal(prims(a, FLAT, 0.5)[0].w, 10);
  const q = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'p', type: 'PARTICLES', layout: { x: 0, y: 0, width: 100, height: 100 }, properties: { originX: 'AMBIENT', rate: 999, sizeSpread: 2, shape: 'BOKEH' } }] } as never).scene.widgets[0].properties as ParticleProps;
  assert.equal(q.originX, 'AMBIENT'); assert.equal(q.rate, 200); assert.equal(q.sizeSpread, 1); assert.equal(q.shape, 'BOKEH');
});
