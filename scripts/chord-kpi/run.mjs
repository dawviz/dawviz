#!/usr/bin/env node
// KPI-06 (OI-05): sinh bộ mẫu hợp âm tự tạo, ghi ra test/fixtures/generated/chord-kpi/ (JSON có đáp án + một tệp .mid mỗi đoạn,
// thư mục bị .gitignore, sinh lại lúc nào cũng ra đúng cùng tệp) và in bảng độ chính xác của chordTimeline theo nhóm × chế độ × thể loại.
// Dùng:  node scripts/chord-kpi/run.mjs [--no-write] [--wrong]
// Bộ mẫu và cách chấm: packages/render-core/test/chordKpi/{corpus,score}.ts. Test chống thoái lui: packages/render-core/test/chord-kpi.test.ts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildChordCorpus } from '../../packages/render-core/test/chordKpi/corpus.ts';
import { scoreCorpus, tally, pct } from '../../packages/render-core/test/chordKpi/score.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'test/fixtures/generated/chord-kpi');
const args = new Set(process.argv.slice(2));
const clips = buildChordCorpus();

// ── .mid (SMF dạng 1, PPQ 960, tempo cố định) ──
const vlq = (n) => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
const chunk = (id, data) => [...Buffer.from(id, 'ascii'), (data.length >>> 24) & 255, (data.length >>> 16) & 255, (data.length >>> 8) & 255, data.length & 255, ...data];
function trackChunk(events, name) {
  // events: [tick, bytes[]]; sắp theo tick, note-off trước note-on cùng tick
  const ev = [[0, [0xff, 0x03, ...vlq(Buffer.byteLength(name)), ...Buffer.from(name)]], ...events].sort((a, b) => a[0] - b[0] || (a[1][0] & 0xf0) - (b[1][0] & 0xf0));
  const data = []; let last = 0;
  for (const [t, bytes] of ev) { data.push(...vlq(t - last), ...bytes); last = t; }
  data.push(0, 0xff, 0x2f, 0);
  return chunk('MTrk', data);
}
function clipToMidi(clip) {
  const tick = (s) => Math.round(s * clip.bpm / 60 * 960), usq = Math.round(60e6 / clip.bpm);
  const meta = trackChunk([[0, [0xff, 0x51, 3, (usq >> 16) & 255, (usq >> 8) & 255, usq & 255]], [0, [0xff, 0x58, 4, 4, 2, 24, 8]],
    ...clip.answers.map((a) => [tick(a.start), [0xff, 0x06, ...vlq(Buffer.byteLength(a.symbol)), ...Buffer.from(a.symbol)]])], clip.id); // đáp án ghi thành marker
  const tracks = clip.tracks.map((tr, i) => {
    const ch = tr.channel ?? (tr.name === 'Drums' ? 9 : i);
    return trackChunk(tr.notes.flatMap((n) => [[tick(n.start), [0x90 | ch, n.pitch, n.velocity]], [tick(n.end), [0x80 | ch, n.pitch, 0]]]), tr.name);
  });
  return Buffer.from([...chunk('MThd', [0, 1, 0, tracks.length + 1, 960 >> 8, 960 & 255]), ...meta, ...tracks.flat()]);
}

if (!args.has('--no-write')) {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'corpus.json'), JSON.stringify(clips, null, 1) + '\n');
  for (const c of clips) fs.writeFileSync(path.join(OUT, c.id + '.mid'), clipToMidi(c));
  console.log('Đã ghi ' + clips.length + ' đoạn (.mid + corpus.json) vào ' + path.relative(ROOT, OUT));
}

const genres = ['Pop', 'Lo-Fi', 'R&B', 'Jazz'];
console.log('Số đoạn: ' + genres.map((g) => g + ' ' + clips.filter((c) => c.genre === g).length).join(', ') + '; hợp âm: ' + clips.reduce((n, c) => n + c.answers.length, 0));
const f = (t) => pct(t.correct, t.chords).toFixed(1) + '% (' + t.correct + '/' + t.chords + ') · ' + pct(t.matchedSeconds, t.seconds).toFixed(1) + '% t/g';
for (const mode of ['sustained', 'strike']) {
  const sc = scoreCorpus(clips, mode);
  console.log('\n## ' + mode + ' (theo hợp âm, đúng nếu ≥ 50% thời lượng · theo thời lượng)');
  const rows = [['triad', ['triad']], ['seventh', ['seventh']], ['KPI-06 (triad + seventh)', ['triad', 'seventh']], ['mở rộng (best-effort)', ['extended']]];
  console.log('| Nhóm | Tất cả | ' + genres.join(' | ') + ' |\n|---|---|' + genres.map(() => '---|').join(''));
  for (const [label, gs] of rows) {
    const pick = (g) => (s) => gs.includes(s.answer.group) && (!g || s.genre === g);
    console.log('| ' + label + ' | ' + f(tally(sc, pick())) + ' | ' + genres.map((g) => { const t = tally(sc, pick(g)); return t.chords ? pct(t.correct, t.chords).toFixed(1) + '% (' + t.chords + ')' : '—'; }).join(' | ') + ' |');
  }
  if (args.has('--wrong')) for (const s of sc) if (!s.correct) console.log('  sai: ' + s.clip + ' ' + s.answer.start.toFixed(2) + 's ' + s.answer.symbol + ' [' + s.answer.group + '] → ' + s.engine + ' (' + (s.frac * 100).toFixed(0) + '%)');
}
