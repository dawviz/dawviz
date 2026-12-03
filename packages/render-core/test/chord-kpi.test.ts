// KPI-06 (OI-05): độ chính xác nhận diện hợp âm trên bộ mẫu MIDI tự tạo có đáp án (test/chordKpi/corpus.ts).
// Chống thoái lui: nhóm triad + seventh phải ≥ 90% ở cả hai chế độ; nhóm mở rộng chỉ báo cáo (best-effort).
// Bảng đầy đủ theo thể loại: node scripts/chord-kpi/run.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chordName } from '../src/index.ts';
import { buildChordCorpus, QUALITIES, type Genre } from './chordKpi/corpus.ts';
import { chordMatches, scoreCorpus, tally, inGroup, pct } from './chordKpi/score.ts';

const clips = buildChordCorpus();

test('bộ mẫu: ≥ 50 đoạn, đủ 4 thể loại, tất định, phủ đủ kỹ thuật', () => {
  assert.ok(clips.length >= 50);
  for (const g of ['Pop', 'Lo-Fi', 'R&B', 'Jazz'] as Genre[]) assert.ok(clips.filter((c) => c.genre === g).length >= 12, g);
  assert.equal(JSON.stringify(buildChordCorpus()), JSON.stringify(clips)); // không Math.random: sinh lại ra y hệt
  const tech = new Set(clips.flatMap((c) => c.techniques.map((t) => t.replace(/ \d+ ms$/, ''))));
  for (const t of ['close', 'inversion', 'open', 'shell', 'rootless', 'block', 'pulse', 'arpeggio', 'charleston', 'bass', 'melody', 'drums', 'humanize', 'slash']) assert.ok(tech.has(t), t);
  const groups = clips.flatMap((c) => c.answers.map((a) => a.group));
  for (const g of ['triad', 'seventh', 'extended'] as const) assert.ok(groups.filter((x) => x === g).length >= 50, g);
  for (const c of clips) for (const tr of c.tracks) for (const n of tr.notes) assert.ok(n.start >= 0 && n.end > n.start && n.velocity >= 1 && n.velocity <= 127);
});

test('đáp án do cấu tạo: nốt Keys + Bass dập trong mỗi hợp âm nằm trong tập nốt đáp án, nốt thấp nhất là bass của đáp án', () => {
  for (const c of clips) for (const a of c.answers) {
    const ringing = c.tracks.filter((tr) => tr.name === 'Keys' || tr.name === 'Bass').flatMap((tr) => tr.notes).filter((n) => n.start >= a.start && n.start < a.end).map((n) => n.pitch).sort((x, y) => x - y);
    assert.ok(ringing.length >= 2, c.id + ' ' + a.symbol);
    const allowed = new Set([...QUALITIES[a.quality].iv.map((i) => (a.root + i) % 12), a.bass]);
    for (const p of ringing) assert.ok(allowed.has(p % 12), c.id + ' ' + a.symbol + ': nốt lạ ' + p);
    assert.equal(ringing[0] % 12, a.bass, c.id + ' ' + a.symbol + ': bass');
  }
});

test('quy tắc so khớp: đồng nghĩa, enharmonic, đảo/gạch chéo, lược quãng 5, hợp âm đối xứng; không nới quá mức', () => {
  const A = (root: number, quality: string, bass = root) => ({ start: 0, end: 1, root, bass, quality, group: QUALITIES[quality].group, symbol: '' });
  assert.ok(chordMatches(A(0, ''), 'C') && chordMatches(A(0, ''), 'CM'));
  assert.ok(chordMatches(A(1, 'm7'), 'C#m7') && chordMatches(A(1, 'm7'), 'Dbm7'));
  assert.ok(chordMatches(A(0, '', 4), 'C/E') && !chordMatches(A(0, '', 4), 'C') && !chordMatches(A(0, ''), 'C/E'));
  assert.ok(chordMatches(A(9, 'm', 7), 'Am7/G'));                         // Am/G ≡ Am7/G
  assert.ok(chordMatches(A(0, '7'), 'C7no5') && !chordMatches(A(0, '7'), 'C9no5'));
  assert.ok(chordMatches(A(0, 'dim7', 3), 'Ebdim7') && !chordMatches(A(0, 'dim7', 3), 'Ebdim7/C'));
  assert.ok(!chordMatches(A(9, 'm7', 0), 'C6') && !chordMatches(A(0, ''), 'CMadd9') && !chordMatches(A(0, ''), null) && !chordMatches(A(4, 'm'), 'Em#5'));
});

test('chordName: đảo 1 tam hợp trưởng ra tên gạch chéo; shell không có quãng 5 vẫn có tên; ba nốt rời không bị gán hợp âm bảy', () => {
  assert.equal(chordName([52, 55, 60]), 'C/E');       // E G C: trước đây "Em#5"
  assert.equal(chordName([54, 57, 62]), 'D/F#');
  assert.equal(chordName([48, 52, 59]), 'Cmaj7');     // C E B
  assert.equal(chordName([48, 51, 58]), 'Cm7');       // C Eb Bb
  assert.equal(chordName([48, 55, 57]), null);        // C G A: không phải Am7/C
  assert.equal(chordName([48, 52, 55, 57]), 'C6');    // tên thế gốc thông dụng vẫn đứng trước
  assert.equal(chordName([44, 52, 62, 64, 68, 71]), 'E7/G#');
});

for (const mode of ['sustained', 'strike'] as const) {
  test('KPI-06 (' + mode + '): hợp âm 3–4 âm (triad + seventh) đúng ≥ 90%', () => {
    const sc = scoreCorpus(clips, mode);
    const kpi = tally(sc, inGroup('triad', 'seventh')), ext = tally(sc, inGroup('extended'));
    const line = (t: ReturnType<typeof tally>) => pct(t.correct, t.chords).toFixed(1) + '% (' + t.correct + '/' + t.chords + ')';
    console.log('KPI-06 ' + mode + ': triad+seventh ' + line(kpi) + '; mở rộng (best-effort) ' + line(ext));
    assert.ok(kpi.chords >= 300);
    assert.ok(kpi.correct / kpi.chords >= 0.9, line(kpi));
    if (mode === 'sustained') for (const g of ['triad', 'seventh'] as const) { const t = tally(sc, inGroup(g)); assert.ok(t.correct / t.chords >= 0.9, g + ' ' + line(t)); }
  });
}
