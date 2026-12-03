// T-35: text animator cơ bản của Ô chữ — tách phần tử (cụm NFC), thứ tự lệch, tiến độ, gõ chữ, đếm số, đọc preset, tất định.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countUpText, elementProgress, karaokeTimes, layoutFrame, polylinePath, ranks, sanitizeScene, scrambleText, splitLine, textPathOf, SCENE_SCHEMA_VERSION, DEFAULT_TEXT_ANIMATOR, type TextPrim } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const ast = synthAst({ duration: 20 });
const box = (text: string, animator: object, extra: object = {}) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'tx', type: 'TEXT', layout: { x: 0, y: 0, width: 800, height: 200 }, properties: { text, animator: { enabled: true, ...animator }, ...extra } }] });
const texts = (sc: ReturnType<typeof box>['scene'], t: number) => layoutFrame(sc, derivedOf(ast), ast, t)[0]?.prims.filter((p): p is TextPrim => p.kind === 'text') ?? [];

test('splitLine: ký tự theo cụm (dấu tiếng Việt không rời chữ), từ giữ khoảng trắng sau, dòng nguyên; đoạn trước để đo vị trí', () => {
  const ch = splitLine([{ text: 'Việt nam' }], 'char');
  assert.deepEqual(ch.map((e) => e.spans[0].text), ['V', 'i', 'ệ', 't', ' ', 'n', 'a', 'm']);
  assert.equal(ch[4].visible, false); assert.equal(ch[5].before.map((b) => b.text).join(''), 'Việt ');
  assert.deepEqual(splitLine([{ text: 'một hai  ba' }], 'word').map((e) => e.spans[0].text), ['một ', 'hai  ', 'ba']);
  assert.equal(splitLine([{ text: 'a b' }], 'line').length, 1);
  const styled = splitLine([{ text: 'ab' }, { text: 'c', style: { styleId: 'value' } }], 'char');
  assert.deepEqual(styled[2].spans[0].style, { styleId: 'value' }); assert.equal(styled[2].before.map((b) => b.text).join(''), 'ab');
});

test('thứ tự lệch: xuôi, ngược, từ giữa ra, ngẫu nhiên tất định (hoán vị)', () => {
  assert.deepEqual(ranks(5, 'forward', 1), [0, 1, 2, 3, 4]);
  assert.deepEqual(ranks(5, 'backward', 1), [4, 3, 2, 1, 0]);
  assert.deepEqual(ranks(5, 'center', 1), [3, 1, 0, 2, 4]);
  const r = ranks(20, 'random', 7);
  assert.deepEqual([...r].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i));
  assert.deepEqual(ranks(20, 'random', 7), r); assert.notDeepEqual(ranks(20, 'random', 8), r);
});

test('tiến độ phần tử: lệch theo lượt, kẹp 0..1, thời lượng 0 = bật ngay; đếm số giữ số chữ số thập phân', () => {
  assert.equal(elementProgress(0.05, 2, 0.4, 0.1, 'linear'), 0);
  assert.equal(elementProgress(0.4, 2, 0.4, 0.1, 'linear'), 0.5);
  assert.equal(elementProgress(9, 2, 0.4, 0.1, 'linear'), 1);
  assert.equal(elementProgress(0.19, 2, 0, 0.1, 'linear'), 0); assert.equal(elementProgress(0.2, 2, 0, 0.1, 'linear'), 1);
  assert.equal(countUpText('BPM 128, 3.50 s, 7,25', 0.5), 'BPM 64, 1.75 s, 3,63');
  assert.equal(countUpText('không số', 0.3), 'không số');
});

test('gõ chữ: ký tự hiện dần theo thời gian; vị trí từng ký tự khớp chữ không hiệu ứng khi đã hiện hết', () => {
  const sc = box('Hello', { effect: 'typewriter', unit: 'char', stagger: 0.1, start: 1 }).scene;
  assert.equal(texts(sc, 0.5).length, 0);
  assert.equal(texts(sc, 1.25).map((p) => p.text).join(''), 'Hel');
  const full = texts(sc, 3);
  assert.equal(full.map((p) => p.text).join(''), 'Hello');
  for (let i = 1; i < full.length; i++) assert.ok(full[i].x > full[i - 1].x, 'ký tự sau nằm bên phải');
});

test('hiện dần/trồi lên/bật ra: độ đục, dời, cỡ chạy theo tiến độ; xong thì như chữ thường; tất định', () => {
  const fade = box('AB', { effect: 'fade', unit: 'char', duration: 1, stagger: 0, ease: 'linear' }).scene;
  assert.deepEqual(texts(fade, 0.5).map((p) => Math.round(p.alpha * 100) / 100), [0.5, 0.5]);
  const rise = box('AB', { effect: 'rise', unit: 'line', duration: 1, ease: 'linear' }).scene;
  const y0 = texts(rise, 5)[0].y, y1 = texts(rise, 0.5)[0].y;
  assert.ok(Math.abs(y1 - y0 - 12) < 1e-9, `${y1 - y0}`);
  const pop = box('AB', { effect: 'pop', unit: 'line', duration: 1, ease: 'linear' }).scene;
  assert.ok(texts(pop, 0.5)[0].size < texts(pop, 5)[0].size);
  const out = box('AB', { effect: 'fade', unit: 'char', duration: 1, stagger: 0, ease: 'linear', direction: 'out' }).scene;
  assert.equal(texts(out, 0).length, 2); assert.equal(texts(out, 5).length, 0);
  assert.deepEqual(texts(fade, 0.73), texts(fade, 0.73));
});

test('đếm số; tuỳ chỉnh màu "từ"; tắt animator thì như cũ; đọc preset kẹp giá trị và lấy mặc định', () => {
  const cnt = box('Score 100', { effect: 'fade', unit: 'line', countUp: true, duration: 2, stagger: 0, ease: 'linear' }).scene;
  assert.equal(texts(cnt, 1)[0].text, 'Score 50');
  const col = box('A', { effect: 'custom', unit: 'line', duration: 1, ease: 'linear', fromOpacity: 1, fromColor: '#ff0000' }).scene;
  assert.notEqual(texts(col, 0)[0].color, texts(col, 5)[0].color);
  const off = box('A', { enabled: false }).scene, plain = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'tx', type: 'TEXT', layout: { x: 0, y: 0, width: 800, height: 200 }, properties: { text: 'A' } }] }).scene;
  assert.deepEqual(texts(off, 1), texts(plain, 1));
  const r = box('A', { effect: 'nope', duration: -3, stagger: 99, fromColor: 'red' });
  const a = (r.scene.widgets[0].properties as { animator: typeof DEFAULT_TEXT_ANIMATOR }).animator;
  assert.equal(a.effect, DEFAULT_TEXT_ANIMATOR.effect); assert.equal(a.duration, 0); assert.equal(a.stagger, 10); assert.equal(a.fromColor, '');
  assert.ok(r.warnings.length >= 3);
});

test('xoay từng ký tự (T-35): fromRotate của Tuỳ chỉnh xoay quanh tâm phần tử, về 0 khi xong; tất định; kẹp miền', () => {
  const sc = box('AB', { effect: 'custom', unit: 'char', duration: 1, stagger: 0, ease: 'linear', fromOpacity: 1, fromY: 0, fromRotate: 90 }).scene;
  const mid = texts(sc, 0.5), done = texts(sc, 5);
  assert.deepEqual(mid.map((p) => p.rotation), [45, 45]); assert.ok(done.every((p) => !p.rotation), 'xong thì không xoay');
  const flat = texts(sc, 5), rotated = texts(sc, 0.5);
  // điểm neo dời theo phép quay quanh tâm ký tự nên khác chỗ bản không xoay
  assert.ok(rotated.some((p, i) => p.x !== flat[i].x || p.y !== flat[i].y));
  assert.deepEqual(texts(sc, 0.37), texts(sc, 0.37));
  assert.equal(box('A', { effect: 'custom', fromRotate: 99999 }).scene.widgets[0].properties.animator.fromRotate, 720);
  assert.equal(box('A', { effect: 'custom' }).scene.widgets[0].properties.animator.fromRotate, 0, 'preset cũ thiếu trường = 0');
  assert.equal(DEFAULT_TEXT_ANIMATOR.fromRotate, 0);
  const fade = box('AB', { effect: 'fade', duration: 1, stagger: 0, fromRotate: 90 }).scene; assert.ok(texts(fade, 0.5).every((p) => !p.rotation), 'hiệu ứng dựng sẵn không xoay');
});

// ───────────── v1.1 (T-35 phần còn lại): Scramble, Karaoke, chữ theo đường, Không hiệu ứng ─────────────
test('scramble: ký tự ngẫu nhiên tất định, giữ khoảng trắng, cụm tiếng Việt là một ký tự; chốt về chữ thật khi xong', () => {
  assert.equal(scrambleText('a b', ['X'], 1, 0, 0), 'X X');
  assert.equal(scrambleText('ệ', ['#', '%'], 3, 1, 2).length, 1);
  assert.equal(scrambleText('Hello', ['A', 'B', 'C'], 5, 0, 1), scrambleText('Hello', ['A', 'B', 'C'], 5, 0, 1));
  const sc = box('Việt', { effect: 'scramble', unit: 'char', duration: 1, stagger: 0, scrambleChars: 'X', scrambleRate: 10 }).scene;
  assert.equal(texts(sc, 0.5).map((p) => p.text).join(''), 'XXXX');
  assert.equal(texts(sc, 1.5).map((p) => p.text).join(''), 'Việt');
  const late = box('ab', { effect: 'scramble', start: 2, duration: 1 }).scene;
  assert.equal(texts(late, 1).length, 0, 'trước lúc bắt đầu: ẩn');
  const out = box('ab', { effect: 'scramble', direction: 'out', duration: 1, stagger: 0, scrambleChars: 'Z' }).scene;
  assert.equal(texts(out, 0).map((p) => p.text).join(''), 'ab'); assert.equal(texts(out, 0.5).map((p) => p.text).join(''), 'ZZ'); assert.equal(texts(out, 2).length, 0);
  const many = box('abcdef', { effect: 'scramble', duration: 5, scrambleChars: 'ABCDEFGHIJ', scrambleRate: 20 }).scene;
  assert.deepEqual(texts(many, 0.33), texts(many, 0.33));
  assert.notEqual(texts(many, 0.33).map((p) => p.text).join(''), texts(many, 0.43).map((p) => p.text).join(''));
});

test('karaoke: lịch theo khoảng hiển thị chia đều, theo lời/marker (sự kiện thứ k từ lúc bắt đầu); phần chưa tô mờ và đổi màu', () => {
  assert.deepEqual(karaokeTimes('range', 4, 2, 10, []), [2, 4, 6, 8]);
  assert.deepEqual(karaokeTimes('lyrics', 3, 1, 10, [0.5, 3, 1, 9]), [1, 3, 9]);
  assert.deepEqual(karaokeTimes('markers', 2, 0, 10, [4]), [4, Infinity]);
  const sc = box('một hai', { effect: 'karaoke', unit: 'word', duration: 0, karaokeDim: 0.25, karaokeColor: '#ff0000' }, {}).scene;
  // không có khoảng hiển thị: chia đều cả bài (20 s) → từ 1 lúc 0, từ 2 lúc 10
  const at = (t: number) => texts(sc, t).map((p) => [p.text.trim(), Math.round(p.alpha * 100) / 100, p.color] as const);
  assert.deepEqual(at(5).map((r) => r[1]), [1, 0.25]);
  assert.equal(at(5)[1][2].toLowerCase(), '#ff0000');
  assert.deepEqual(at(12).map((r) => r[1]), [1, 1]);
  const lyr = { ...ast, meta: { ...ast.meta, lyrics: [{ tick: 0, timeSeconds: 3, text: 'a' }, { tick: 0, timeSeconds: 7, text: 'b' }] } };
  const sl = box('a b', { effect: 'karaoke', unit: 'word', duration: 0, karaokeSource: 'lyrics' }).scene;
  const al = (t: number) => (layoutFrame(sl, derivedOf(lyr), lyr, t)[0]?.prims ?? []).filter((p): p is TextPrim => p.kind === 'text').map((p) => Math.round(p.alpha * 100) / 100);
  assert.deepEqual(al(2), [0.35, 0.35]); assert.deepEqual(al(4), [1, 0.35]); assert.deepEqual(al(8), [1, 1]);
});

test('chữ theo đường: đường gấp khúc (độ dài, điểm, góc, vòng lại); elip/cung trong khung; ký tự quay theo tiếp tuyến', () => {
  const pl = polylinePath([0, 0, 10, 0, 10, 10], false)!;
  assert.equal(pl.len, 20); assert.deepEqual(pl.at(5), { x: 5, y: 0, a: 0 }); assert.equal(pl.at(15).x, 10); assert.ok(Math.abs(pl.at(15).a - Math.PI / 2) < 1e-9);
  const sq = polylinePath([0, 0, 10, 0, 10, 10, 0, 10], true)!; assert.equal(sq.len, 40); assert.deepEqual(sq.at(45), sq.at(5));
  const circ = textPathOf('circle', 200, 200, 0)!; assert.ok(Math.abs(circ.len - 2 * Math.PI * 100) < 1);
  assert.ok(Math.abs(circ.at(0).y) < 1e-6 && Math.abs(circ.at(0).x - 100) < 1e-6, 'bắt đầu ở đỉnh');
  const arc = textPathOf('arc', 200, 100, 0)!; assert.equal(arc.closed, false); assert.ok(Math.abs(arc.at(0).x) < 1e-6 && Math.abs(arc.at(0).y - 100) < 1e-6);
  assert.equal(textPathOf('layer', 100, 100, 0, null), null);
  const sc = box('ABCD', { effect: 'none', path: 'circle' }).scene;
  const ps = texts(sc, 1);
  assert.equal(ps.map((p) => p.text).join(''), 'ABCD');
  assert.ok(ps.every((p) => typeof p.rotation === 'number'));
  assert.ok(ps[3].rotation! > ps[0].rotation!, 'ký tự sau quay thêm theo vòng');
  assert.deepEqual(texts(sc, 1), texts(sc, 1));
  const spin = box('AB', { effect: 'none', path: 'circle', pathSpeed: 0.25 }).scene;
  assert.notDeepEqual(texts(spin, 0).map((p) => p.x), texts(spin, 1).map((p) => p.x), 'chạy theo thời gian');
  const v = box('Việt', { effect: 'none', path: 'arc' }).scene;
  assert.deepEqual(texts(v, 0).map((p) => p.text), ['V', 'i', 'ệ', 't']);
});

test('chữ theo đường của lớp Hình: lấy đường của lớp (toạ độ khung) đổi về toạ độ Ô chữ; lớp không phải Hình hoặc không có = chữ thẳng', () => {
  const mk = (layer: string) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [
    { id: 'tx', type: 'TEXT', layout: { x: 100, y: 100, width: 400, height: 200 }, properties: { text: 'AB', animator: { enabled: true, effect: 'none', path: 'layer', pathLayer: layer } } },
    { id: 'ln', type: 'SHAPE', zIndex: 1, layout: { x: 100, y: 300, width: 400, height: 0 }, properties: { kind: 'LINE' } },
  ] }).scene;
  const on = layoutFrame(mk('ln'), derivedOf(ast), ast, 1).find((e) => e.widget.id === 'tx')!.prims.filter((p): p is TextPrim => p.kind === 'text');
  assert.ok(on.every((p) => Math.abs(p.y - 200) <= 1), on.map((p) => p.y).join(','));
  const off = layoutFrame(mk('none'), derivedOf(ast), ast, 1).find((e) => e.widget.id === 'tx')!.prims.filter((p): p is TextPrim => p.kind === 'text');
  assert.ok(off.every((p) => p.y < 100));
});

test('đọc preset: trường v1.1 vắng = mặc định, giá trị lạ về mặc định kèm cảnh báo, không đổi schemaVersion', () => {
  const ok = box('x', { effect: 'karaoke', karaokeSource: 'markers', path: 'arc', scrambleChars: '01' });
  const a = (ok.scene.widgets[0].properties as { animator: typeof DEFAULT_TEXT_ANIMATOR }).animator;
  assert.equal(a.karaokeSource, 'markers'); assert.equal(a.path, 'arc'); assert.equal(a.scrambleChars, '01');
  const bad = box('x', { effect: 'warp', karaokeSource: 'x', path: 'spiral', scrambleChars: '', scrambleRate: 999, karaokeColor: 'red' });
  const b = (bad.scene.widgets[0].properties as { animator: typeof DEFAULT_TEXT_ANIMATOR }).animator;
  assert.equal(b.effect, DEFAULT_TEXT_ANIMATOR.effect); assert.equal(b.karaokeSource, 'range'); assert.equal(b.path, 'none'); assert.equal(b.scrambleChars, DEFAULT_TEXT_ANIMATOR.scrambleChars);
  assert.equal(b.karaokeColor, '');
  assert.ok(bad.warnings.length >= 5, String(bad.warnings.length));
  const old = box('x', { effect: 'fade' });
  assert.equal((old.scene.widgets[0].properties as { animator: typeof DEFAULT_TEXT_ANIMATOR }).animator.path, 'none');
});
