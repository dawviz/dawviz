// D-66 / T-22 bản 1.1: hoạt hình từng phần tử bên trong widget (khoá el:, stagger, biểu thức index/count).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMono, applyProp, layoutFrame, renderFrame, sanitizeScene, parseElPath, elPath, animKindOf, staggerDelay, silentSanitizer, sanitizeAnimate, SCENE_SCHEMA_VERSION, MAX_EL_SELECT,
  type Primitive, type RectPrim, type TextPrim, type PolyPrim, type PathPrim, type ImagePrim, type SceneDocument, type ElTag } from '../src/index.ts';
import { synthAst, derivedOf, recCtx } from './helpers.ts';

const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≉ ${b}`);
const ast = synthAst({ duration: 20 });
const SR = 48000;
const audio = { features: analyzeMono(Float32Array.from({ length: SR * 2 }, (_, i) => 0.5 * Math.sin(2 * Math.PI * 300 * i / SR) + 0.3 * Math.sin(2 * Math.PI * 3000 * i / SR)), SR), offsetSec: 0 };
const one = (type: string, properties: object, animate?: Record<string, unknown>) =>
  sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: { designWidth: 1280, designHeight: 720 }, widgets: [{ id: 'w', type, layout: { x: 0, y: 0, width: 800, height: 300 }, properties, ...(animate ? { animate } : {}) }] });
const prims = (sc: SceneDocument, t = 1) => layoutFrame(sc, derivedOf(ast, { audio }), ast, t)[0]?.prims ?? [];
const keys = (v: number) => ({ keys: [{ at: { sec: 0 }, value: v }] });
const SPEC = { style: 'BARS', bars: 16, attackMs: 0, releaseMs: 0, sprite: '' };

test('bộ chọn: hợp lệ, sai cú pháp, khoảng ngược, kẹp 256 phần tử; khoá chuẩn đi lại', () => {
  assert.deepEqual(parseElPath('el:bar[3].color'), { kind: 'bar', prop: 'color', from: 3, to: 3, all: false });
  assert.deepEqual(parseElPath('el:char[0..4].dy'), { kind: 'char', prop: 'dy', from: 0, to: 4, all: false });
  assert.deepEqual(parseElPath('el:track[*].opacity'), { kind: 'track', prop: 'opacity', from: 0, to: MAX_EL_SELECT - 1, all: true });
  for (const bad of ['el:bar[3]', 'el:bar.color', 'el:bar[x].color', 'el:note[1].color', 'el:bar[1].width', 'el:bar[5..2].dx', 'el:bar[12345].dx', 'el:bar[-1].dx', 'bar[1].dx', 'el:bar[1..].dx', 'el:BAR[1].dx'])
    assert.equal(parseElPath(bad), null, bad);
  const c = parseElPath('el:word[10..999].scale')!;
  assert.equal(c.clamped, true); assert.equal(c.to - c.from + 1, MAX_EL_SELECT); assert.equal(elPath(c), 'el:word[10..265].scale');
  for (const k of ['el:bar[3].color', 'el:bar[3..8].color', 'el:line[*].rotate']) assert.equal(elPath(parseElPath(k)!), k);
  assert.equal(elPath(parseElPath('el:bar[03].dx')!), 'el:bar[3].dx');
  assert.equal(animKindOf('AUDIO_SPECTRUM', 'el:bar[1].color'), 'color'); assert.equal(animKindOf('AUDIO_SPECTRUM', 'el:bar[1].dy'), 'number');
  assert.equal(animKindOf('TEXT', 'el:bar[1].dy'), undefined); assert.equal(animKindOf('TEXT', 'opacity'), 'number');
});

test('sanitize: giữ khoá el: hợp lệ kèm stagger; loại không hợp loại widget / sai cú pháp → WARN_ANIM_ELEMENT; kẹp đổi khoá; stagger ngoài el: bị bỏ', () => {
  const r = one('TEXT', { text: 'Hello' }, {
    'el:char[0..3].opacity': { ...keys(0), stagger: { sec: 0.1, order: 'RANDOM', seed: 7 } },
    'el:word[*].color': { bind: 'beat.phase', from: [0, 1], to: ['#ff0000', '#00ff00'], stagger: { sec: 99, order: 'ZIGZAG', seed: 1.6 } },
    'el:line[0].dx': { expr: 'index * 4 + count' },
    'el:bar[1].dy': keys(3), 'el:char[x].dy': keys(1), 'el:char[2..700].dy': keys(2),
    opacity: { ...keys(1), stagger: { sec: 1, order: 'INDEX', seed: 1 } },
  });
  const an = r.scene.widgets[0].animate!;
  assert.deepEqual(Object.keys(an).sort(), ['el:char[0..3].opacity', 'el:char[2..257].dy', 'el:line[0].dx', 'el:word[*].color', 'opacity']);
  assert.deepEqual(an['el:char[0..3].opacity'].stagger, { sec: 0.1, order: 'RANDOM', seed: 7 });
  assert.deepEqual(an['el:word[*].color'].stagger, { sec: 10, order: 'INDEX', seed: 2 });
  assert.equal(an.opacity.stagger, undefined);
  const codes = r.warnings.map((w) => `${w.code}@${w.details.path}`);
  for (const p of ['el:bar[1].dy', 'el:char[x].dy', 'el:char[2..700].dy']) assert.ok(codes.includes(`WARN_ANIM_ELEMENT@$.widgets[0].animate.${p}`), p);
  assert.ok(codes.includes('WARN_PRESET_VALUE@$.widgets[0].animate.opacity.stagger'));
  assert.deepEqual(sanitizeScene(JSON.parse(JSON.stringify(r.scene))).scene.widgets[0].animate, an, 'vòng lưu → đọc lại không đổi');
  // chung trần 24 hoạt hình
  const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`el:char[${i}].dy`, keys(i)]));
  assert.equal(Object.keys(one('TEXT', { text: 'x' }, many).scene.widgets[0].animate!).length, 24);
});

test('fuzz sanitize: khoá và giá trị ngẫu nhiên không làm hỏng; mọi khoá còn lại animate được', () => {
  let s = 12345; const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
  const kinds = ['bar', 'track', 'char', 'word', 'line', 'note', ''], props = ['color', 'opacity', 'dx', 'dy', 'scale', 'rotate', 'x', ''];
  const sels = ['*', '0', '3', '2..9', '9..2', '0..9999', 'a', '', '1..1', '99999'];
  const vals = [0, -1, 1e9, NaN, '#ff0000', 'red', true, null, { a: 1 }, [1, 2]];
  for (let i = 0; i < 400; i++) {
    const type = pick(['TEXT', 'AUDIO_SPECTRUM', 'PIANO_ROLL', 'TIME_BAR']);
    const animate: Record<string, unknown> = {};
    for (let j = 0; j < 6; j++) {
      const key = rnd() < 0.8 ? `el:${pick(kinds)}[${pick(sels)}].${pick(props)}` : pick(['el:', 'el:bar', 'opacity', '__proto__x']);
      animate[key] = pick([{ keys: [{ at: { sec: rnd() * 5 }, value: pick(vals) }] }, { expr: pick(['index', 'count * 2', '#ff0000', 'nope(', '1/0']) },
        { bind: 'beat.phase', from: [0, 1], to: [pick(vals), pick(vals)] }, { keys: [{ at: { sec: 0 }, value: 1 }], stagger: { sec: pick(vals), order: pick(['INDEX', 'X', 3]), seed: pick(vals) } }, pick(vals)]);
    }
    const out = sanitizeAnimate(silentSanitizer(), animate, '$', type as never);
    for (const k of Object.keys(out ?? {})) assert.ok(animKindOf(type as never, k), `${type} ${k}`);
    const sc = one(type, type === 'AUDIO_SPECTRUM' ? SPEC : type === 'TEXT' ? { text: 'ab cd\nef' } : {}, animate).scene;
    for (const t of [0, 1.3]) for (const p of prims(sc, t)) {
      if (p.kind === 'rect') assert.ok([p.x, p.y, p.w, p.h, p.alpha].every(Number.isFinite), `${type} rect`);
      if (p.kind === 'text') assert.ok([p.x, p.y, p.size, p.alpha].every(Number.isFinite), `${type} text`);
    }
  }
});

const R = (o: Partial<RectPrim> = {}): RectPrim => ({ kind: 'rect', x: 10, y: 20, w: 30, h: 10, fill: '#112233', alpha: 1, radius: 2, glowColor: '#112233', glowBlur: 4, stroke: '', strokeWidth: 0, ...o });
const T = (o: Partial<TextPrim> = {}): TextPrim => ({ kind: 'text', text: 'A', x: 0, y: 10, font: 'Inter', size: 10, weight: 400, align: 'left', color: '#000000', alpha: 1, el: { kind: 'char', index: 0, count: 1, box: [0, 0, 10, 12] }, ...o });
const PO = (): PolyPrim => ({ kind: 'poly', pts: [0, 0, 10, 0, 10, 10], closed: true, fill: '#aaaaaa', fillAlpha: 1, stroke: '#bbbbbb', width: 2, alpha: 1 });
const PA = (): PathPrim => ({ kind: 'path', item: { o: -1, k: 1, d: [0, 0, 0, 1, 5, 5], lw: 1, cap: 1 } as never, glyphs: [], color: '#cccccc', alpha: 1, tx: 4, ty: 6, s: 1, glow: { mode: 'SOFT', color: '#cccccc', width: 2, alpha: 0.8 } });
const IM = (): ImagePrim => ({ kind: 'image', asset: 'a', sx: 0, sy: 0, sw: 1, sh: 1, x: 0, y: 0, w: 20, h: 20, alpha: 1, smooth: true });
const run = (ps: Primitive[], prop: Parameters<typeof applyProp>[2], v: number | string) => { const out = ps.slice(); applyProp(out, ps.map((_, i) => i), prop, v); return out; };

test('áp từng thuộc tính lên từng loại primitive: màu, độ đục, dời, tỉ lệ quanh tâm phần tử, xoay; giá trị sai/kẹp', () => {
  const [r, t, po, pa, im] = run([R(), T(), PO(), PA(), IM()], 'color', '#ff0000') as [RectPrim, TextPrim, PolyPrim, PathPrim, ImagePrim];
  assert.equal(r.fill, '#ff0000'); assert.equal(r.glowColor, '#ff0000'); assert.equal(t.color, '#ff0000');
  assert.equal(po.fill, '#ff0000'); assert.equal(po.stroke, '#ff0000'); assert.equal(pa.color, '#ff0000'); assert.equal(pa.glow!.color, '#ff0000'); assert.deepEqual(im, IM());
  const ring = run([R({ fill: '#00000000', stroke: '#123456' })], 'color', '#00ff00')[0] as RectPrim;
  assert.equal(ring.fill, '#00000000'); assert.equal(ring.stroke, '#00ff00');
  const op = run([R(), T(), PO(), PA(), IM()], 'opacity', 0.5);
  assert.deepEqual(op.map((p) => p.alpha), [0.5, 0.5, 0.5, 0.5, 0.5]); assert.equal((op[0] as RectPrim).glowBlur, 2); assert.equal((op[3] as PathPrim).glow!.alpha, 0.4);
  assert.equal((run([R()], 'opacity', 7)[0] as RectPrim).alpha, 1, 'kẹp 0..1');
  const mv = run([R(), T(), PO(), PA(), IM()], 'dx', 5);
  assert.equal((mv[0] as RectPrim).x, 15); assert.equal((mv[1] as TextPrim).x, 5); assert.deepEqual((mv[1] as TextPrim).el!.box, [5, 0, 15, 12]);
  assert.deepEqual((mv[2] as PolyPrim).pts, [5, 0, 15, 0, 15, 10]); assert.equal((mv[3] as PathPrim).tx, 9); assert.equal((mv[4] as ImagePrim).x, 5);
  assert.equal((run([R()], 'dy', -3)[0] as RectPrim).y, 17);
  // tỉ lệ 200% quanh tâm hộp bao của phần tử: một hình chữ nhật → tâm giữ nguyên, cỡ gấp đôi
  const sc = run([R()], 'scale', 200)[0] as RectPrim;
  near(sc.x + sc.w / 2, 25); near(sc.y + sc.h / 2, 25); assert.equal(sc.w, 60); assert.equal(sc.h, 20); assert.equal(sc.radius, 4);
  // hai hình của cùng phần tử: tâm chung (hộp bao 0..40) → hai hình tách xa nhau
  const two = run([R({ x: 0, y: 0, w: 10, h: 10 }), R({ x: 30, y: 0, w: 10, h: 10 })], 'scale', 200) as RectPrim[];
  near(two[0].x + two[0].w / 2, -10); near(two[1].x + two[1].w / 2, 50);
  const st = run([T()], 'scale', 50)[0] as TextPrim; assert.equal(st.size, 5);
  // xoay 90° quanh tâm (25, 25): tâm hình giữ nguyên, góc cộng thêm; poly quay điểm
  const ro = run([R()], 'rotate', 90)[0] as RectPrim; near(ro.x + ro.w / 2, 25); assert.equal(ro.rotation, 90);
  const rp = run([PO()], 'rotate', 90)[0] as PolyPrim; near(rp.pts[0], 10); near(rp.pts[1], 0); near(rp.pts[2], 10); near(rp.pts[3], 10);
  // giá trị không dùng được: bỏ qua, primitive giữ nguyên tham chiếu
  const base = [R()];
  for (const [prop, v] of [['color', 'red'], ['color', 3], ['dx', NaN], ['scale', '#fff'], ['dx', 0], ['scale', 100], ['opacity', 1]] as const) assert.equal(run(base, prop, v as never)[0], base[0], `${prop}=${String(v)}`);
  assert.equal((run([R()], 'dx', 1e9)[0] as RectPrim).x, 10 + 10000, 'kẹp dời');
  assert.equal((run([R()], 'scale', -50)[0] as RectPrim).w, 0, 'tỉ lệ âm kẹp về 0');
});

test('stagger: bốn thứ tự tất định (INDEX, REVERSE, CENTER, RANDOM theo seed), cùng thứ tự với nhân bản lớp', () => {
  const d = (order: 'INDEX' | 'REVERSE' | 'CENTER' | 'RANDOM', seed = 1) => Array.from({ length: 5 }, (_, j) => staggerDelay({ sec: 0.1, order, seed }, j, 5));
  const r2 = (a: number[]) => a.map((x) => Math.round(x * 1000) / 1000);
  assert.deepEqual(r2(d('INDEX')), [0, 0.1, 0.2, 0.3, 0.4]);
  assert.deepEqual(r2(d('REVERSE')), [0.4, 0.3, 0.2, 0.1, 0]);
  assert.deepEqual(r2(d('CENTER')), [0.2, 0.1, 0, 0.1, 0.2]);
  const a = d('RANDOM', 7), b = d('RANDOM', 7), c = d('RANDOM', 8);
  assert.deepEqual(a, b); assert.deepEqual(r2([...a].sort((x, y) => x - y)), [0, 0.1, 0.2, 0.3, 0.4]); assert.notDeepEqual(a, c);
  assert.equal(staggerDelay({ sec: 0.1, order: 'INDEX', seed: 1 }, 3, 1), 0, 'một phần tử: không lệch');
  // trong khung: phần tử thứ j lấy mẫu tại t − j·sec (keyframe 0 → 100 trong 1 s)
  const sc = one('AUDIO_SPECTRUM', SPEC, { 'el:bar[0..3].dy': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 1 }, value: 100 }], stagger: { sec: 0.25, order: 'INDEX', seed: 1 } } }).scene;
  const base = one('AUDIO_SPECTRUM', SPEC).scene;
  const cy = (ps: Primitive[], k: number) => { const r = ps.find((p) => p.el?.index === k) as RectPrim; return r.y + r.h / 2; };
  const p0 = prims(base, 0.75).filter((p) => p.kind === 'rect') as RectPrim[], p1 = prims(sc, 0.75);
  [75, 50, 25, 0].forEach((dy, k) => near(cy(p1, k) - (p0[k].y + p0[k].h / 2), dy, 1e-6));
  near(cy(p1, 4) - (p0[4].y + p0[4].h / 2), 0);
});

test('biểu thức đọc index/count của phần tử; ngoài khoá el: index = 0, count = 1', () => {
  const sc = one('TEXT', { text: 'abc d' }, { 'el:char[*].dy': { expr: 'index * 10 + count' } }).scene, base = one('TEXT', { text: 'abc d' }, { 'el:char[*].dy': keys(0) }).scene;
  const ys = (ps: Primitive[]) => ps.filter((p): p is TextPrim => p.kind === 'text' && !!p.el).map((p) => p.y);
  const a = ys(prims(sc)), b = ys(prims(base));
  assert.equal(a.length, 4); assert.deepEqual(a.map((y, i) => Math.round(y - b[i])), [4, 14, 24, 34]);
  const w = one('TEXT', { text: 'x' }, { opacity: { expr: 'index + count * 0.5' } }).scene;
  assert.equal((prims(w).find((p) => p.kind === 'text') as TextPrim).alpha, 0.5);
});

test('không khoá el: → primitive y như renderer dựng, không thẻ; khoá el: giá trị trung tính → cùng chuỗi lệnh vẽ (Phổ tần, Piano Roll)', () => {
  for (const [type, props] of [['AUDIO_SPECTRUM', SPEC], ['PIANO_ROLL', {}], ['TEXT', { text: 'Hello world' }]] as const) {
    const sc = one(type, props).scene, d = derivedOf(ast, { audio });
    const ps = layoutFrame(sc, d, ast, 1)[0].prims;
    assert.ok(ps.every((p) => p.el === undefined), type);
    assert.deepEqual(layoutFrame(sc, d, ast, 1)[0].prims, ps, 'tất định');
  }
  for (const [type, props, key] of [['AUDIO_SPECTRUM', SPEC, 'el:bar[*].opacity'], ['PIANO_ROLL', {}, 'el:track[*].opacity']] as const) {
    const draw = (sc: SceneDocument) => { const { ctx, log } = recCtx(); renderFrame(sc, derivedOf(ast, { audio, fontsReady: true }), ast, 1, { ctx, width: 1280, height: 720 }, 1); return log; };
    const a = draw(one(type, props).scene), b = draw(one(type, props, { [key]: keys(1) }).scene);
    assert.ok(a.length > 10); assert.deepEqual(b, a, type);
  }
});

test('Piano Roll: el:track[i] đổi nốt của track có ProjectTrack.index = i; track khác giữ nguyên', () => {
  const base = prims(one('PIANO_ROLL', {}).scene, 0.6).filter((p) => p.kind === 'rect') as RectPrim[];
  const ps = prims(one('PIANO_ROLL', {}, { 'el:track[1].color': keys('#ff0000' as never), 'el:track[0].opacity': keys(0.5) }).scene, 0.6);
  const notes = ps.filter((p): p is RectPrim => p.kind === 'rect' && !!p.el);
  const t1 = notes.filter((p) => p.el!.index === 1), t0 = notes.filter((p) => p.el!.index === 0);
  assert.ok(t1.length > 0 && t0.length > 0);
  assert.ok(t1.every((p) => p.fill === '#ff0000' && p.el!.count === 2)); assert.ok(t0.every((p) => p.fill !== '#ff0000'));
  const a0 = t0.map((p) => p.alpha), b0 = base.filter((p) => p.fill === t0[0].fill).map((p) => p.alpha * 0.5);
  assert.deepEqual(a0.map((x) => x.toFixed(6)).sort(), b0.slice(0, a0.length).map((x) => x.toFixed(6)).sort());
  assert.equal(ps.filter((p) => !p.el).length, base.length - notes.length, 'bàn phím, vạch phát không mang thẻ');
});

test('Ô chữ: thẻ ký tự mang từ và dòng (up); chọn từ/dòng gom mọi ký tự; animator bật theo đơn vị từ thì bộ chọn ký tự không khớp', () => {
  const sc = one('TEXT', { text: 'ab cd\nef' }, { 'el:char[0].dx': keys(0), 'el:word[1].dy': keys(10), 'el:line[1].opacity': keys(0.5) }).scene;
  const tx = prims(sc).filter((p): p is TextPrim => p.kind === 'text' && !!p.el);
  assert.deepEqual(tx.map((p) => p.text), ['a', 'b', 'c', 'd', 'e', 'f']);
  const tag = (p: TextPrim) => { const out: string[] = []; for (let x: ElTag | undefined = p.el; x; x = x.up) out.push(`${x.kind}${x.index}/${x.count}`); return out.join(' '); };
  assert.deepEqual(tx.map(tag), ['char0/6 word0/3 line0/2', 'char1/6 word0/3 line0/2', 'char2/6 word1/3 line0/2', 'char3/6 word1/3 line0/2', 'char4/6 word2/3 line1/2', 'char5/6 word2/3 line1/2']);
  const plain = prims(one('TEXT', { text: 'ab cd\nef' }, { 'el:char[0].dx': keys(0) }).scene).filter((p): p is TextPrim => p.kind === 'text' && !!p.el);
  assert.deepEqual(tx.map((p, i) => Math.round(p.y - plain[i].y)), [0, 0, 10, 10, 0, 0]);
  assert.deepEqual(tx.map((p) => p.alpha), [1, 1, 1, 1, 0.5, 0.5]);
  const an = { enabled: true, effect: 'none', unit: 'word' };
  const w = prims(one('TEXT', { text: 'ab cd', animator: an }, { 'el:char[0].dy': keys(50), 'el:word[1].dx': keys(7) }).scene).filter((p): p is TextPrim => p.kind === 'text' && !!p.el);
  const w0 = prims(one('TEXT', { text: 'ab cd', animator: an }, { 'el:word[1].dx': keys(0) }).scene).filter((p): p is TextPrim => p.kind === 'text' && !!p.el);
  assert.deepEqual(w.map((p) => p.y), w0.map((p) => p.y), 'el:char không khớp khi animator theo từ');
  assert.deepEqual(w.map((p, i) => Math.round(p.x - w0[i].x)), w.map((p) => (p.el!.index === 1 ? 7 : 0)));
});
