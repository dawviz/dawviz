// T-29: phần thuần của trình soạn biểu thức — tô màu, gợi ý, vị trí lỗi, vòng layer.*, Bake (lấy mẫu + giảm keyframe), tất định.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXPR_FUNCTIONS, EXPR_VARS, LAYER_PROPS, compileTrack, sampleTrack, mixColor, MAX_ANIM_KEYS, defaultScene, createWidget, type TempoPoint } from '@dawviz/render-core';
import { applySuggestion, bakeExpression, bakeKeys, bakeTimes, errorRange, highlight, layerChoices, localNames, suggestions, wordAt, wouldCycle, DEFAULT_BAKE } from './exprAssist.ts';

const tempo: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120, timeSigNumerator: 4, timeSigDenominator: 4 }];

test('tô màu: hàm, biến, hằng, let, layer.*, lỗi; ghép lại đúng nguồn', () => {
  const src = 'let k = sin(t * PI); k + note.velocity + layer.title.x + foo + @';
  const h = highlight(src);
  assert.equal(h.map((s) => s.text).join(''), src);
  const kinds = Object.fromEntries(h.filter((s) => s.kind !== 'space' && s.kind !== 'op').map((s) => [s.text, s.kind]));
  assert.equal(kinds.sin, 'fn'); assert.equal(kinds.t, 'var'); assert.equal(kinds.PI, 'const'); assert.equal(kinds['note.velocity'], 'var');
  assert.equal(kinds['layer.title.x'], 'layer'); assert.equal(kinds.foo, 'name'); assert.equal(kinds['@'], 'error'); assert.equal(kinds.let, 'keyword');
  assert.deepEqual(localNames(src), ['k']);
  assert.equal(h.filter((s) => s.text === 'k').every((s) => s.kind === 'local'), true);
});

test('vị trí lỗi: gạch đúng token; cuối nguồn thì đánh dấu ở cuối', () => {
  assert.deepEqual(errorRange('1 + foo * 2', 4), [4, 7]);
  assert.deepEqual(errorRange('sin(', 4), [4, 4]);
  assert.deepEqual(errorRange('1 + @', 4), [4, 5]);
});

test('gợi ý: tiền tố, chữ ký, layer.<lớp>.<thuộc tính>, biến let; không gợi trong chuỗi/màu/số', () => {
  const w = wordAt('1 + cla', 7)!; assert.deepEqual(w, { start: 4, end: 7, prefix: 'cla' });
  const s = suggestions('cla');
  assert.equal(s[0].name, 'clamp'); assert.equal(s[0].label, 'clamp(x, min, max)'); assert.equal(s[0].descKey, 'web.expr.fn.clamp');
  assert.ok(suggestions('note.').every((x) => x.name.startsWith('note.')) && suggestions('note.').some((x) => x.name === 'note.sinceEnd'));
  const layers = [{ key: 'Tieu_de', label: 'Tiêu đề' }];
  assert.equal(suggestions('layer.', { layers })[0].name, 'layer.Tieu_de.');
  assert.deepEqual(suggestions('layer.Tieu_de.o', { layers }).map((x) => x.name), ['layer.Tieu_de.opacity']);
  assert.ok(suggestions('kk', { src: 'let kkk = 1; kk' }).some((x) => x.kind === 'local' && x.name === 'kkk'));
  assert.equal(wordAt('#ffaa', 5), null); assert.equal(wordAt('12', 2), null); assert.equal(wordAt('1 // cla', 8), null);
  // trong chuỗi của ease/oscillate/loop: gợi tên hằng; chèn thì đóng ngoặc kép
  const e = wordAt('ease(x, "easeOutC', 17)!; assert.equal(e.enumOf, 'ease'); assert.equal(e.prefix, 'easeOutC');
  const es = suggestions(e.prefix, { enumOf: e.enumOf });
  assert.ok(es.length > 0 && es.every((x) => x.kind === 'enum' && x.name.startsWith('easeOutC')));
  const cubic = es.find((x) => x.name === 'easeOutCubic')!;
  assert.deepEqual(applySuggestion('ease(x, "easeOutC', e, cubic), { text: 'ease(x, "easeOutCubic"', caret: 22 });
  const l = wordAt('loop("pi")', 8)!; assert.deepEqual(suggestions(l.prefix, { enumOf: l.enumOf }).map((x) => x.name), ['pingpong']);
  assert.deepEqual(applySuggestion('loop("pi")', l, suggestions(l.prefix, { enumOf: l.enumOf })[0]), { text: 'loop("pingpong")', caret: 15 });
  assert.equal(wordAt('max(1, "ab")', 10), null);
  assert.ok(suggestions('ngth').some((x) => x.name === 'length'));
});

test('chèn gợi ý: hàm thêm "(" và đặt con trỏ trong ngoặc; tên thường giữ phần sau', () => {
  const fn = suggestions('cla')[0];
  assert.deepEqual(applySuggestion('1 + cla', { start: 4, end: 7 }, fn), { text: '1 + clamp(', caret: 10 });
  assert.deepEqual(applySuggestion('cla(x)', { start: 0, end: 3 }, fn), { text: 'clamp(x)', caret: 6 });
  const v = suggestions('note.ve')[0];
  assert.deepEqual(applySuggestion('note.ve * 2', { start: 0, end: 7 }, v), { text: 'note.velocity * 2', caret: 13 });
});

test('lớp gọi được và kiểm vòng phụ thuộc trước khi lưu', () => {
  const sc = defaultScene('16:9');
  const a = { ...createWidget(sc, 'TEXT'), id: 'text-1', name: 'Tiêu đề' };
  const b = { ...createWidget(sc, 'TEXT'), id: 'text-2', animate: { 'layout.x': { expr: 'layer.Tieu_de.x' } } };
  const scene = { ...sc, widgets: [a, b] };
  assert.deepEqual(layerChoices(scene.widgets, 'text-2').map((l) => l.key), ['Tieu_de']);
  assert.equal(wouldCycle(scene, 'text-1', 'layout.y', 'layer.text_2.x'), true);
  assert.equal(wouldCycle(scene, 'text-1', 'layout.y', 'layer.text_2.y'), true); // vòng theo lớp, không theo thuộc tính
  assert.equal(wouldCycle(scene, 'text-1', 'layout.y', 't * 2'), false);
  assert.equal(wouldCycle(scene, 'text-2', 'layout.y', 'layer.text_2.x'), true); // tự đọc chính mình
});

test('Bake theo khung: lấy mẫu tất định, keyframe tái tạo đường cong trong ngưỡng, ít hơn số mẫu', () => {
  const f = (t: number) => 100 + 50 * Math.sin(t * 2);
  const r = bakeExpression('number', f, DEFAULT_BAKE, 4, tempo)!;
  assert.equal(r.samples, 121); assert.ok(r.keys < 60 && r.keys > 5, String(r.keys));
  const ct = compileTrack(r.anim, { tempoMap: tempo });
  for (let i = 0; i <= 120; i++) { const t = i / 30; assert.ok(Math.abs((sampleTrack(ct, t) as number) - f(t)) <= 0.5 + 1e-9, `t=${t}`); }
  assert.deepEqual(bakeExpression('number', f, DEFAULT_BAKE, 4, tempo), r);
  const line = bakeExpression('number', (t) => 3 * t, DEFAULT_BAKE, 10, tempo)!;
  assert.equal(line.keys, 2); // đường thẳng: chỉ hai đầu
});

test('Bake theo phách: keyframe ghi bằng phách; bật/tắt chỉ chỗ đổi; màu kiểm bằng phép trộn OKLab', () => {
  const ts = bakeTimes({ ...DEFAULT_BAKE, mode: 'beat', perBeat: 2 }, 2, tempo);
  assert.deepEqual(ts.map((x) => x.at), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((beat) => ({ beat })));
  const b = bakeExpression('bool', (t) => Math.floor(t) % 2 === 1, { ...DEFAULT_BAKE, mode: 'beat', perBeat: 1 }, 4, tempo)!;
  assert.deepEqual(b.anim.keys.map((k) => [k.at, k.value]), [[{ beat: 0 }, false], [{ beat: 2 }, true], [{ beat: 4 }, false], [{ beat: 6 }, true], [{ beat: 8 }, false]]);
  const c = bakeExpression('color', (t) => mixColor('#000000', '#ffffff', Math.min(1, t / 2)), DEFAULT_BAKE, 4, tempo)!;
  assert.ok(c.keys <= 4, String(c.keys)); // trộn OKLab thẳng: hai đoạn là đủ
});

test('Bake: quá MAX_ANIM_KEYS thì nới ngưỡng (raised), không bao giờ vượt giới hạn', () => {
  const noisy = (t: number) => Math.sin(t * 97) * Math.cos(t * 13);
  const r = bakeExpression('number', noisy, { ...DEFAULT_BAKE, tolerancePct: 0 }, 60, tempo)!;
  assert.ok(r.keys <= MAX_ANIM_KEYS && r.raised && r.tolerancePct > 0);
  assert.equal(bakeKeys('number', [], 1), null);
});

test('mọi hàm, biến, hằng và thuộc tính layer.* có mô tả ngắn ở en và vi (gợi ý)', () => {
  for (const lang of ['en', 'vi']) {
    const L = JSON.parse(fs.readFileSync(new URL(`../../../../locales/${lang}.json`, import.meta.url), 'utf8')) as Record<string, string>;
    const keys = [...EXPR_FUNCTIONS.map((n) => `web.expr.fn.${n}`), ...[...EXPR_VARS.keys()].map((n) => `web.expr.var.${n}`), ...LAYER_PROPS.map((p) => `web.expr.layerProp.${p}`),
      'web.expr.const.PI', 'web.expr.const.TAU', ...['fn', 'var', 'const', 'local', 'layer', 'layerProp', 'keyword', 'enum'].map((k) => `web.expr.kind.${k}`), 'errors.ERR_EXPR_CYCLE'];
    for (const k of keys) assert.ok(typeof L[k] === 'string' && L[k].length > 0, `${lang}: thiếu ${k}`);
  }
});
