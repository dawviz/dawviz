// Đo chế độ Cuộn (SCROLL) so với PAGES của widget Bản nhạc (T-163): thời gian dựng, cỡ layout, bộ nhớ, thời gian primitive mỗi khung.
// node --expose-gc scripts/notation/bench-scroll.mjs [--only=short,synth,big] [--frames=600] [--json]
// Chạy trên mã chính thức (buildNotation + notationPrims) trong Node; không đo vẽ Canvas (xem README: e2e.mjs / scripts/perf/run.mjs).
// "Worker" ở đây là cùng mã chạy trong Node: thời gian dựng của Worker trình duyệt chậm hơn chút (JIT lạnh), cỡ byte thì y hệt.
import { serialize } from 'node:v8';
import { loadAst } from './lib/loadAst.mjs';
import { buildNotation } from '../../apps/web/src/lib/notation/buildNotation.ts';
import { DEFAULT_NOTATION, notationPrims } from '../../packages/render-core/src/index.ts';

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const only = (args.only ?? 'short,synth,big').split(','), FRAMES = +(args.frames ?? 600);
const BIG = args.big ?? new URL('../../test/fixtures/Reaper/BigProject4.rpp', import.meta.url).pathname;
const PPQ = 960, TEMPO = [{ tick: 0, timeSeconds: 0, bpm: 120 }];

// Bài tự sinh dày nốt hai tay: tay phải móc kép (thang âm + nhảy quãng), tay trái hợp âm móc đơn + bè trầm; 4/4, 120 BPM (1 ô = 2 giây).
function synth(bars) {
  const notes = []; let id = 0;
  const sec = (tick) => (tick / PPQ) * 0.5;
  const add = (pitch, a, b, track) => notes.push({ id: 'n' + id++, pitch, startTick: a, endTick: b, startTimeSeconds: sec(a), endTimeSeconds: sec(b), velocity: 90, track });
  const scale = [0, 2, 4, 5, 7, 9, 11], prog = [0, 5, 3, 4];
  for (let bar = 0; bar < bars; bar++) {
    const root = 60 + scale[prog[bar % 4] % 7] - 12, t0 = bar * 4 * PPQ;
    for (let i = 0; i < 16; i++) { const d = scale[(bar * 3 + i * (1 + (bar % 3))) % 7]; add(72 + d + 12 * (i % 8 > 4 ? 1 : 0), t0 + i * PPQ / 4, t0 + (i + 1) * PPQ / 4, 0); }
    for (let i = 0; i < 8; i++) for (const k of [0, 4, 7]) add(root + 12 + k, t0 + i * PPQ / 2, t0 + (i + 1) * PPQ / 2, 1);
    add(root - 12, t0, t0 + 4 * PPQ, 1);
  }
  return { notes, tempoMap: TEMPO, label: bars + ' ô (' + Math.round(bars * 2) + ' s)' };
}
async function big() {
  const ast = await loadAst(BIG);
  const notes = ast.tracks.filter((t) => t.isVisible && !t.notes.every((n) => n.channel === 9) && !/drum|kick|clap|hihat|snare|tom/i.test(t.name)).flatMap((t) => t.notes.map((n) => ({ ...n, track: t.index })));
  return { notes, tempoMap: ast.tempoMap, label: BIG.split('/').pop() };
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const MODES = [
  ['PAGES', { layoutMode: 'PAGES', barsPerSystem: 0, systemsPerPage: 2 }],
  ['SCROLL-FOLLOW', { layoutMode: 'SCROLL', scrollSpeed: 'FOLLOW' }],
  ['SCROLL-STEADY', { layoutMode: 'SCROLL', scrollSpeed: 'STEADY' }],
];
const sets = { short: () => synth(30), synth: () => synth(270), big };
const rows = [];
for (const key of only) {
  const src = await sets[key]();
  for (const [name, over] of MODES) {
    globalThis.gc?.(); const h0 = process.memoryUsage().heapUsed;
    const props = { ...DEFAULT_NOTATION, ...over };
    const t0 = performance.now(); const lay = buildNotation({ notes: src.notes, tempoMap: src.tempoMap, props });
    const buildMs = performance.now() - t0;
    globalThis.gc?.(); const heapMB = (process.memoryUsage().heapUsed - h0) / 1048576;
    const items = lay.pages.reduce((a, p) => a + p.items.length, 0), bytes = serialize(lay).length;
    const end = Math.max(...src.notes.map((n) => n.endTimeSeconds));
    // primitive mỗi khung (bước 1/60 s dải toàn bài; lấy FRAMES khung rải đều)
    const W = 1920, H = 1080, ms = []; let prims = 0;
    const ts = Array.from({ length: FRAMES }, (_, i) => (end * i) / FRAMES);
    for (const t of ts.slice(0, 30)) notationPrims(lay, props, W, H, t, () => undefined); // khởi động JIT + bộ nhớ đệm span
    for (const t of ts) { const a = performance.now(); const p = notationPrims(lay, props, W, H, t, () => undefined); ms.push(performance.now() - a); prims += p.length; }
    const r = { set: key, src: src.label, notes: src.notes.length, mode: name, buildMs: Math.round(buildMs), pages: lay.pages.length, items, layoutKB: Math.round(bytes / 1024), heapMB: +heapMB.toFixed(1), frameP50: +q(ms, .5).toFixed(3), frameP95: +q(ms, .95).toFixed(3), frameMax: +Math.max(...ms).toFixed(2), primsAvg: Math.round(prims / FRAMES) };
    rows.push(r); console.log(args.json ? JSON.stringify(r) : Object.values(r).join('\t'));
  }
}
if (!args.json) console.log('\nset\tsrc\tnotes\tmode\tbuildMs\tpages\titems\tlayoutKB\theapMB\tframeP50ms\tframeP95ms\tframeMax\tprimsAvg');
