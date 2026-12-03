// KPI-06 (OI-05): so tên hợp âm của engine (chordTimeline) với đáp án của bộ mẫu tự tạo (corpus.ts).
// Quy tắc so khớp (ghi ở TECHNICAL-DESIGN §ChordTimeline):
//  1. Gốc và bass so theo lớp cao độ (enharmonic: C# = Db). Bass của tên không có gạch chéo là gốc.
//  2. Tính chất so theo TẬP QUÃNG, không theo chữ: tên đồng nghĩa của tonal ("CM" = "C" = "Cmaj", "Cmaj7" = "CM7") là một.
//  3. Hợp âm gạch chéo so theo (gốc, bass, tập nốt ∪ bass): "Am/G" ≡ "Am7/G", "F/G" ≡ "FMadd9/G"; đảo phải ra đúng bass ("C/E" ≠ "C").
//  4. Quãng 5 đúng được lược mà không đổi tên ("C7no5" ≡ "C7"); không lược nốt nào khác.
//  5. Hợp âm đối xứng (dim7, aug) không có gốc duy nhất: chỉ so tập nốt và bass ("Cdim7/Eb" ≡ "Ebdim7").
// Không coi là đúng: gốc khác dù cùng tập nốt ("C6" ≠ "Am7/C"), thiếu/thừa nốt căng ("Cadd9" ≠ "C"), không ra tên (null).
import { buildIndex, buildHud, chordTimeline, type ChordMode, type ChordSeg, type ProjectTrack, type UnifiedProjectAST } from '../../src/index.ts';
import { QUALITIES, type AnswerGroup, type ChordAnswer, type CorpusClip } from './corpus.ts';

/** Hậu tố tên của tonal (alias đầu, như chordName trả về; tam hợp trưởng đã đổi "M" → "") → tập quãng (chroma 12 bit, hex). Lấy từ @tonaljs/chord-type 5.2.1. */
const TONAL = '5:810 M7#5sus4:849 7#5sus4:84a sus4:850 M7sus4:851 7sus4:852 7no5:882 aug:888 M7b6:889 maj7#5:889 7#5:88a 7b13:88a M:890 maj7:891 7:892 6:894 7add6:896 7b6:89a Mb5:8a0 M7b5:8a1 7b5:8a2 maj#4:8b1 7#11:8b2 M6#11:8b4 7#11b13:8ba m#5:908 mb6M7:909 m7#5:90a m:910 m/ma7:911 m7:912 m6:914 mMaj7b6:919 dim:920 oM7:921 m7b5:922 dim7:924 o7M7:925 4:942 madd4:950 m7add11:952 +add#9:988 7#5#9:98a 7#9:992 13#9:996 7#9b13:99a maj7#9#11:9b1 7#9#11:9b2 13#9#11:9b6 7#9#11b13:9ba sus2:a10 M9#5sus4:a49 sus24:a50 M9sus4:a51 11:a52 9sus4:a52 13sus4:a56 9no5:a82 13no5:a86 M#5add9:a88 maj9#5:a89 9#5:a8a 9b13:a8a Madd9:a90 maj9:a91 9:a92 6add9:a94 maj13:a95 M7add13:a95 13:a96 M9b5:aa1 9b5:aa2 13b5:aa6 9#5#11:aaa maj9#11:ab1 9#11:ab2 69#11:ab4 M13#11:ab5 13#11:ab6 9#11b13:aba maj11:ad1 m9#5:b0a madd9:b10 mM9:b11 m9:b12 m69:b14 m13:b16 mMaj9b6:b19 m9b5:b22 m11A:b4a m11:b52 b9sus:c52 11b9:c52 7sus4b9b13:c5a alt7:c82 7#5b9:c8a Maddb9:c90 M7b9:c91 7b9:c92 13b9:c96 7b9b13:c9a 7#5b9#11:caa 7b9#11:cb2 13b9#11:cb6 7b9b13#11:cba mb6b9:d08 7b9#9:d92';
const SUFFIX = new Map<string, number>(TONAL.split(' ').map((e) => { const k = e.lastIndexOf(':'); return [e.slice(0, k), parseInt(e.slice(k + 1), 16)] as [string, number]; }));
SUFFIX.set('', SUFFIX.get('M')!);
const SUFFIXES = [...SUFFIX.keys()].sort((a, b) => b.length - a.length);
const PCS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (s: string) => { let v = PCS[s[0]]; for (const c of s.slice(1)) v += c === '#' ? 1 : c === 'b' ? -1 : 0; return (v + 12) % 12; };

/** Một hợp âm đã chuẩn hoá: gốc, bass (lớp cao độ) và tập lớp cao độ tuyệt đối (bitmask 12 bit, bit p = lớp cao độ p). */
export interface ChordId { root: number; bass: number; pcs: number }
const rel2abs = (root: number, chroma: number) => { let m = 0; for (let i = 0; i < 12; i++) if ((chroma >> (11 - i)) & 1) m |= 1 << ((root + i) % 12); return m; };

/** Đọc tên engine ("E7/G#", "Cm/ma7", "C") thành ChordId; null nếu không đọc được. */
export function parseEngineName(name: string): ChordId | null {
  const m = /^([A-G][#b]*)/.exec(name); if (!m) return null;
  const root = pcOf(m[1]), rest = name.slice(m[1].length);
  for (const s of SUFFIXES) {
    if (!rest.startsWith(s)) continue;
    const tail = rest.slice(s.length);
    if (tail !== '' && !/^\/[A-G][#b]*$/.test(tail)) continue;
    const bass = tail ? pcOf(tail.slice(1)) : root;
    return { root, bass, pcs: rel2abs(root, SUFFIX.get(s)!) | (1 << bass) };
  }
  return null;
}
export function answerId(a: ChordAnswer): ChordId {
  let pcs = 0; for (const i of QUALITIES[a.quality].iv) pcs |= 1 << ((a.root + i) % 12);
  return { root: a.root, bass: a.bass, pcs: pcs | (1 << a.bass) };
}
const SYMMETRIC = new Set(['dim7', 'aug']);
/** Đáp án và tên engine có tương đương không (quy tắc ở đầu tệp). */
export function chordMatches(a: ChordAnswer, engineName: string | null): boolean {
  if (!engineName) return false;
  const e = parseEngineName(engineName); if (!e) return false;
  const t = answerId(a);
  if (e.bass !== t.bass) return false;
  if (SYMMETRIC.has(a.quality)) return e.pcs === t.pcs;
  if (e.root !== t.root) return false;
  const no5 = (x: ChordId) => x.pcs & ~(1 << ((x.root + 7) % 12)) | (1 << x.bass);
  return no5(e) === no5(t);
}

export function clipToAst(clip: CorpusClip): UnifiedProjectAST {
  const tick = (s: number) => Math.round(s * clip.bpm / 60 * 960);
  const tracks: ProjectTrack[] = clip.tracks.map((tr, i) => ({
    id: clip.id + ':t' + i, index: i, name: tr.name, color: '#888888', isMuted: false, isVisible: true,
    notes: tr.notes.map((n, k) => ({ id: 't' + i + 'n' + k, pitch: n.pitch, velocity: n.velocity, startTick: tick(n.start), endTick: tick(n.end), startTimeSeconds: n.start, endTimeSeconds: n.end, ...(tr.channel !== undefined ? { channel: tr.channel } : {}) })),
    pitchRange: { min: Math.min(...tr.notes.map((n) => n.pitch)), max: Math.max(...tr.notes.map((n) => n.pitch)) },
  }));
  return { meta: { title: clip.id, totalDurationSeconds: clip.duration, totalTicks: tick(clip.duration), internalPPQ: 960 }, tempoMap: [{ tick: 0, timeSeconds: 0, bpm: clip.bpm, timeSigNumerator: 4, timeSigDenominator: 4 }], tracks };
}
/** Dòng thời gian hợp âm của engine cho cả đoạn (mọi track, như widget đọc toàn bộ dự án). */
export function engineSegments(clip: CorpusClip, mode: ChordMode): ChordSeg[] {
  const ast = clipToAst(clip), index = buildIndex(ast.tracks, ast.meta.totalDurationSeconds);
  return chordTimeline(buildHud(ast, index), index.tracks, mode);
}

export interface AnswerScore { clip: string; genre: string; answer: ChordAnswer; frac: number; correct: boolean; rootFrac: number; engine: string }
/** Chấm từng hợp âm của đáp án: frac = phần thời lượng engine ra tên tương đương; đúng nếu frac ≥ 0,5. */
export function scoreClip(clip: CorpusClip, segs: ChordSeg[]): AnswerScore[] {
  return clip.answers.map((a) => {
    let hit = 0, rootHit = 0; const names = new Map<string, number>();
    for (const s of segs) {
      const lo = Math.max(a.start, s.start), hi = Math.min(a.end, s.end); if (hi <= lo) continue;
      const name = s.pitches.length ? s.name : null, d = hi - lo;
      names.set(name ?? '∅', (names.get(name ?? '∅') ?? 0) + d);
      if (chordMatches(a, name)) hit += d;
      const e = name ? parseEngineName(name) : null; if (e && e.root === a.root) rootHit += d;
    }
    const len = a.end - a.start, top = [...names].sort((x, y) => y[1] - x[1])[0]?.[0] ?? '∅';
    return { clip: clip.id, genre: clip.genre, answer: a, frac: hit / len, correct: hit / len >= 0.5, rootFrac: rootHit / len, engine: top };
  });
}

export interface Tally { chords: number; correct: number; seconds: number; matchedSeconds: number }
export const pct = (n: number, d: number) => (d ? (100 * n) / d : 0);
export function tally(scores: AnswerScore[], pick: (s: AnswerScore) => boolean = () => true): Tally {
  const t: Tally = { chords: 0, correct: 0, seconds: 0, matchedSeconds: 0 };
  for (const s of scores) if (pick(s)) { const len = s.answer.end - s.answer.start; t.chords++; t.correct += +s.correct; t.seconds += len; t.matchedSeconds += s.frac * len; }
  return t;
}
export const inGroup = (...g: AnswerGroup[]) => (s: AnswerScore) => g.includes(s.answer.group);
/** Chấm cả bộ mẫu theo một chế độ. */
export function scoreCorpus(clips: CorpusClip[], mode: ChordMode): AnswerScore[] {
  return clips.flatMap((c) => scoreClip(c, engineSegments(c, mode)));
}
