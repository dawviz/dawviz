// Tên hợp âm thống nhất trong một khung (fix/chord-name-consistency): cùng tập track + cùng chế độ thì Vòng cao độ, widget Hợp âm,
// chỗ giữ {chord}/{degree} và widget Bậc hợp âm ra cùng tên/bậc tại cùng thời điểm — mọi nơi đọc ChordTimeline đã đệm trong HudData.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseProject } from '@dawviz/parser';
import { layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION, chordName, buildIndex, DEFAULT_BRIGHTNESS, type SceneDocument, type TextPrim, type Primitive, type UnifiedProjectAST, type Derived } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const box = { x: 0, y: 0, width: 1600, height: 1600 }; // đủ rộng để chữ giữa vòng không bị cắt "…"
const scene = (widgets: { id: string; type: string; properties: object }[], extra: object = {}): SceneDocument => {
  const { scene, warnings } = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, ...extra, widgets: widgets.map((w) => ({ ...w, layout: box })) });
  assert.deepEqual(warnings, []); return scene;
};
const textsOf = (p: Primitive[]) => p.filter((x): x is TextPrim => x.kind === 'text').map((x) => x.text);
/** Chữ của từng widget tại t (theo id). */
const frame = (sc: SceneDocument, d: Derived, ast: UnifiedProjectAST, t: number) => Object.fromEntries(layoutFrame(sc, d, ast, t).map((w) => [w.widget.id, textsOf(w.prims)]));

// Fmaj7 giữ 2 s; một nốt D5 chen vào 40 ms (< 80 ms, bị gộp vào đoạn trước) và một khe nhả nốt 1 ms trước khi hợp âm sau vào.
const ast = synthAst({ tracks: [{ name: 'Oboe', color: '#fff', notes: [
  [53, 0, 4, 80], [57, 0, 4, 80], [60, 0, 4, 80], [64, 0, 3.998, 80], [74, 2, 0.08, 80],
  [50, 4, 4, 80], [53, 4, 4, 80], [57, 4, 4, 80], [60, 4, 4, 80], [62, 4, 4, 80], [65, 4, 4, 80], [69, 4, 4, 80],
] }] });
const WHEEL = { showNames: false, subTemplate: '' };
const sc = scene([
  { id: 'wheel', type: 'PITCH_WHEEL', properties: WHEEL },
  { id: 'deg', type: 'PITCH_WHEEL', properties: { ...WHEEL, chordAs: 'DEGREE' } },
  { id: 'txt', type: 'TEXT', properties: { text: '{chord}|{degree}' } },
  { id: 'chord', type: 'CHORD_DETECTION', properties: {} },
]);

test('Vòng cao độ, widget Hợp âm và {chord} cùng tên khi có nốt chen ngắn < 80 ms (trước đây vòng dò lại trên nốt đang vang)', () => {
  const t = 1.02, d = derivedOf(ast);
  // tiền đề: nốt đang vang tức thời ra tên khác Fmaj7, nên nếu vòng còn dò lại thì test sẽ đỏ
  assert.notEqual(chordName([53, 57, 60, 64, 74]), 'Fmaj7');
  const f = frame(sc, d, ast, t), [chord, degree] = f.txt.join('').split('|');
  assert.equal(chord, 'Fmaj7');
  assert.deepEqual(f.wheel, [chord]);
  assert.deepEqual(f.chord, [chord]);
  assert.deepEqual(f.deg, [degree]);   // bậc của vòng = {degree}: cùng tên + cùng giọng của đoạn hợp âm
});

test('mọi thời điểm: tên ở giữa vòng = {chord}, bậc của vòng = {degree} (cùng track, cùng chế độ sustained)', () => {
  const d = derivedOf(ast);
  for (let i = 0; i <= 90; i++) {
    const t = i * 0.05, f = frame(sc, d, ast, t), [chord, degree] = f.txt.join('').split('|');
    assert.deepEqual(f.wheel, chord ? [chord] : [], `t=${t}`);
    assert.deepEqual(f.deg, degree ? [degree] : [], `t=${t}`);
  }
});

test('giọng đặt sẵn (scene.tonic): bậc của vòng, {degree} và widget Bậc hợp âm (độ phân giải CHANGE) trùng nhau', () => {
  const d = derivedOf(ast), sc2 = scene([
    { id: 'deg', type: 'PITCH_WHEEL', properties: { ...WHEEL, chordAs: 'DEGREE' } },
    { id: 'txt', type: 'TEXT', properties: { text: '{degree}' } },
    { id: 'bar', type: 'DEGREE', properties: { resolution: 'CHANGE', showDetail: false, showFunction: false, showBars: false, showChordName: false } },
  ], { tonic: 5 });
  for (const t of [0.5, 1.02, 2.5, 3]) {
    const f = frame(sc2, d, ast, t), deg = f.txt.join('');
    assert.ok(deg, `t=${t}`);
    assert.deepEqual(f.deg, [deg], `t=${t}`);
    assert.ok(f.bar.includes(deg), `t=${t}: ${f.bar.join(',')}`);
  }
});

test('BigProject4.rpp (track Oboe): vòng cao độ và {chord}/{degree} trùng ở mọi mốc 0,05 s quanh 1:44', async () => {
  const url = new URL('../../../test/fixtures/Reaper/BigProject4.rpp', import.meta.url);
  let data: Uint8Array; try { data = new Uint8Array(readFileSync(url)); } catch { return; } // worktree thiếu fixture: bỏ qua
  const { ast: big } = await parseProject('BigProject4.rpp', data, {});
  const oboe = big.tracks.find((tr: { name: string }) => tr.name === 'Oboe'); assert.ok(oboe);
  const d: Derived = { index: buildIndex(big.tracks, big.meta.totalDurationSeconds), brightness: Object.fromEntries(big.tracks.map((tr: { id: string }) => [tr.id, { ...DEFAULT_BRIGHTNESS }])) };
  const only = (w: { id: string; type: string; properties: object }) => ({ ...w, trackIds: [oboe.id] });
  const scB = (() => { const { scene: s } = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [
    only({ id: 'wheel', type: 'PITCH_WHEEL', properties: WHEEL }), only({ id: 'deg', type: 'PITCH_WHEEL', properties: { ...WHEEL, chordAs: 'DEGREE' } }),
    only({ id: 'txt', type: 'TEXT', properties: { text: '{chord}|{degree}' } })].map((w) => ({ ...w, layout: box })) }); return s; })();
  let named = 0;
  for (let t = 100; t < 110; t += 0.05) {
    const f = frame(scB, d, big, t), [chord, degree] = f.txt.join('').split('|');
    if (chord) named++;
    assert.deepEqual(f.wheel, chord ? [chord] : [], `t=${t.toFixed(2)}`);
    assert.deepEqual(f.deg, degree ? [degree] : [], `t=${t.toFixed(2)}`);
  }
  assert.ok(named > 50);
});
