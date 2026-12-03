// KPI-06 (OI-05): bộ mẫu hợp âm TỰ TẠO, sinh tất định (PRNG mulberry32, hạt giống cố định; không Math.random).
// Mỗi đoạn là một tiến trình hợp âm có đáp án biết trước DO CẤU TẠO: tập nốt vang của mỗi hợp âm chỉ gồm nốt của chính
// hợp âm đó (được phép lược quãng 5 đúng, hoặc lược gốc khi track Bass chơi gốc); nốt giai điệu ngoài hợp âm là "nhiễu" có chủ đích.
// Đáp án nằm ở "answers" (giây). scripts/chord-kpi/run.mjs ghi bộ mẫu ra JSON + .mid để mở trong DAW kiểm tra.
// Thời gian tính bằng giây, tempo cố định mỗi đoạn, nhịp 4/4.

export type Genre = 'Pop' | 'Lo-Fi' | 'R&B' | 'Jazz';
export type AnswerGroup = 'triad' | 'seventh' | 'extended';
export interface CorpusNote { pitch: number; start: number; end: number; velocity: number }
export interface CorpusTrack { name: string; channel?: number; notes: CorpusNote[] }
export interface ChordAnswer {
  start: number; end: number;
  /** Ký hiệu đáp án (vd. "C/E", "Dm7", "G13"). */ symbol: string;
  /** Lớp cao độ 0–11 của gốc và của bass (= gốc khi không có gạch chéo). */ root: number; bass: number;
  /** Tính chất theo bảng QUALITIES. */ quality: string; group: AnswerGroup;
}
export interface CorpusClip { id: string; genre: Genre; bpm: number; seed: number; techniques: string[]; tracks: CorpusTrack[]; answers: ChordAnswer[]; duration: number }

/** Quãng (nửa cung, tính từ gốc) của từng tính chất. Nhóm KPI: triad, seventh; còn lại là mở rộng (best-effort). "11" theo nghĩa của tonal: 1 5 b7 9 11 (không có 3). */
export const QUALITIES: Record<string, { iv: number[]; group: AnswerGroup }> = {
  '': { iv: [0, 4, 7], group: 'triad' }, m: { iv: [0, 3, 7], group: 'triad' }, dim: { iv: [0, 3, 6], group: 'triad' }, aug: { iv: [0, 4, 8], group: 'triad' },
  '7': { iv: [0, 4, 7, 10], group: 'seventh' }, maj7: { iv: [0, 4, 7, 11], group: 'seventh' }, m7: { iv: [0, 3, 7, 10], group: 'seventh' },
  m7b5: { iv: [0, 3, 6, 10], group: 'seventh' }, dim7: { iv: [0, 3, 6, 9], group: 'seventh' }, mMaj7: { iv: [0, 3, 7, 11], group: 'seventh' },
  '6': { iv: [0, 4, 7, 9], group: 'extended' }, '69': { iv: [0, 4, 7, 9, 14], group: 'extended' }, add9: { iv: [0, 4, 7, 14], group: 'extended' },
  sus2: { iv: [0, 2, 7], group: 'extended' }, sus4: { iv: [0, 5, 7], group: 'extended' }, '7sus4': { iv: [0, 5, 7, 10], group: 'extended' },
  '9': { iv: [0, 4, 7, 10, 14], group: 'extended' }, maj9: { iv: [0, 4, 7, 11, 14], group: 'extended' }, m9: { iv: [0, 3, 7, 10, 14], group: 'extended' },
  '11': { iv: [0, 7, 10, 14, 17], group: 'extended' }, m11: { iv: [0, 3, 7, 10, 14, 17], group: 'extended' },
  '13': { iv: [0, 4, 7, 10, 14, 21], group: 'extended' }, maj13: { iv: [0, 4, 7, 11, 14, 21], group: 'extended' },
  '7b9': { iv: [0, 4, 7, 10, 13], group: 'extended' }, '7#9': { iv: [0, 4, 7, 10, 15], group: 'extended' }, maj7s11: { iv: [0, 4, 7, 11, 18], group: 'extended' },
};
const SYMBOL_SUFFIX: Record<string, string> = { maj7s11: 'maj7#11' };
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

/** [bậc (nửa cung từ chủ âm), tính chất, bass (nửa cung từ chủ âm; bỏ trống = gốc)] */
type Step = [number, string, number?];
const PROGRESSIONS: Record<Genre, Step[][]> = {
  Pop: [
    [[0, ''], [7, ''], [9, 'm'], [5, '']], [[9, 'm'], [5, ''], [0, ''], [7, '']],
    [[0, ''], [7, '', 11], [9, 'm'], [0, '', 7], [5, ''], [0, '', 4], [2, 'm'], [7, '']],
    [[0, ''], [9, 'm'], [5, ''], [7, '7']], [[0, ''], [7, ''], [9, 'm'], [4, 'm'], [5, ''], [0, ''], [5, ''], [7, '']],
    [[0, ''], [10, ''], [5, ''], [0, '']], [[0, ''], [4, 'm'], [5, ''], [5, 'm']],
    [[9, 'm'], [7, ''], [5, ''], [7, 'sus4'], [7, '']],
    [[0, ''], [0, '', 10], [9, 'm'], [9, 'm', 7], [5, ''], [5, '', 4], [2, 'm'], [7, '']],
    [[0, 'm'], [8, ''], [3, ''], [10, '']], [[0, ''], [5, ''], [0, '', 4], [7, '7', 5], [0, '', 4]],
    [[0, ''], [4, '7'], [9, 'm'], [5, ''], [2, '7'], [7, '7']], [[0, 'm'], [5, 'm'], [11, 'dim'], [0, 'm'], [7, '']],
    [[0, ''], [0, 'aug'], [9, 'm'], [5, ''], [5, 'm'], [0, '']],
  ],
  'Lo-Fi': [
    [[2, 'm7'], [7, '7'], [0, 'maj7'], [9, 'm7']], [[0, 'maj7'], [4, 'm7'], [9, 'm7'], [5, 'maj7']],
    [[5, 'maj7'], [4, 'm7'], [2, 'm7'], [0, 'maj7']], [[2, 'm9'], [7, '13'], [0, 'maj9'], [0, 'maj9']],
    [[9, 'm9'], [2, 'm9'], [7, '7'], [0, 'maj7']], [[0, 'm7'], [5, 'm7'], [8, 'maj7'], [7, '7']],
    [[0, 'maj7'], [5, 'maj7'], [4, 'm7'], [9, 'm7'], [2, 'm7'], [7, '7sus4'], [7, '7']], [[5, 'maj9'], [4, 'm7'], [9, 'm9'], [0, 'maj7']],
    [[2, 'm7'], [7, '7b9'], [0, 'maj7'], [0, 'maj7']], [[0, 'maj7'], [0, '7'], [5, 'maj7'], [5, 'm7']],
    [[0, 'm9'], [5, 'm7'], [10, '7'], [3, 'maj7']], [[0, 'add9'], [7, ''], [9, 'm7'], [5, 'maj7']],
    [[0, 'maj7'], [11, 'm7b5'], [4, '7'], [9, 'm7']], [[5, 'maj7'], [4, 'm7'], [2, 'm7'], [0, '6']],
  ],
  'R&B': [
    [[0, 'maj9'], [9, 'm9'], [2, 'm9'], [7, '13']], [[5, 'maj7'], [5, '', 7], [4, 'm7'], [9, 'm7']],
    [[2, 'm7'], [4, 'm7'], [5, 'maj7'], [7, '7']], [[9, 'm7'], [2, 'm7'], [7, '7#9'], [0, 'maj7']],
    [[0, 'm11'], [5, '9'], [0, 'm11'], [5, '9']], [[2, 'm9'], [7, '13'], [0, 'maj9'], [9, '7#9']],
    [[0, 'maj7'], [4, '7'], [9, 'm7'], [7, 'm7'], [0, '7']], [[9, 'm7'], [7, '', 9], [5, 'maj7'], [4, '7']],
    [[0, ''], [0, '', 4], [5, ''], [6, 'dim7'], [0, '', 7], [9, 'm7'], [2, 'm7'], [7, '7']],
    [[0, 'maj7'], [2, 'm7'], [4, 'm7'], [5, 'maj7'], [7, '7'], [9, 'm7']], [[5, 'maj9'], [4, 'm7'], [2, 'm9'], [7, '7sus4'], [7, '7']],
    [[0, 'add9'], [4, 'm7'], [9, 'm7'], [5, 'maj7s11']], [[2, 'm7'], [7, '7'], [4, 'm7'], [9, '7'], [2, 'm7'], [7, '7'], [0, 'maj7']],
    [[0, 'm'], [8, 'maj7'], [3, 'maj7'], [10, '7'], [0, 'm7'], [5, 'm9']],
  ],
  Jazz: [
    [[2, 'm7'], [7, '7'], [0, 'maj7'], [0, 'maj7']], [[0, 'maj7'], [9, '7'], [2, 'm7'], [7, '7']],
    [[2, 'm7b5'], [7, '7b9'], [0, 'mMaj7'], [0, 'm7']], [[0, 'maj7'], [1, 'dim7'], [2, 'm7'], [3, 'dim7'], [4, 'm7'], [9, '7'], [2, 'm7'], [7, '7']],
    [[0, '6'], [9, 'm7'], [2, 'm7'], [7, '7']], [[0, 'maj9'], [9, '13'], [2, 'm9'], [7, '13']],
    [[2, 'm11'], [7, '7#9'], [0, '69'], [0, 'maj7s11']], [[2, 'm7'], [7, '7'], [0, 'maj7'], [5, 'maj7'], [11, 'm7b5'], [4, '7'], [9, 'm7'], [9, 'm7']],
    [[0, '7'], [5, '7'], [0, '7'], [0, '7'], [5, '7'], [5, '7'], [0, '7'], [9, '7']], [[2, 'm7b5'], [7, '7'], [0, 'm7'], [0, 'm7']],
    [[0, 'maj7'], [3, '7'], [8, 'maj7'], [11, '7'], [4, 'maj7'], [7, '7'], [0, 'maj7']], [[0, '13'], [5, '9'], [0, '13'], [7, '7#9']],
    [[2, 'm7'], [1, '7'], [0, 'maj7'], [6, 'm7b5'], [11, '7'], [4, 'm7']], [[0, 'm9'], [5, 'm11'], [10, '13'], [3, 'maj9']],
  ],
};

/** PRNG mulberry32: tất định theo hạt giống. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const BASE_SEED = 0x06c40d06;

type Voicing = 'close' | 'inversion' | 'open' | 'shell' | 'rootless';
type Comp = 'block' | 'pulse' | 'arpeggio' | 'charleston';
interface Plan { voicing: Voicing; comp: Comp; bass: boolean; melody: boolean; drums: boolean; humanizeMs: number; beatsPerChord: number }
const P = (voicing: Voicing, comp: Comp, flags: string, humanizeMs: number, beatsPerChord = 4): Plan =>
  ({ voicing, comp, bass: flags.includes('B'), melody: flags.includes('M'), drums: flags.includes('D'), humanizeMs, beatsPerChord });
/** Kế hoạch thế bấm của từng thể loại, dùng xoay vòng theo thứ tự đoạn (bảo đảm phủ đủ kỹ thuật); chi tiết còn lại theo PRNG. */
const PLANS: Record<Genre, Plan[]> = {
  Pop: [P('close', 'block', '', 0), P('inversion', 'block', '', 10), P('close', 'pulse', 'BMD', 15), P('open', 'block', 'M', 20),
    P('inversion', 'arpeggio', 'B', 10), P('inversion', 'pulse', 'D', 20, 2), P('open', 'pulse', 'BM', 5)],
  'Lo-Fi': [P('close', 'block', 'BD', 20), P('open', 'arpeggio', '', 15), P('rootless', 'block', 'BM', 20), P('inversion', 'pulse', 'BD', 10),
    P('close', 'block', 'M', 20), P('shell', 'block', '', 15), P('open', 'pulse', 'BMD', 20)],
  'R&B': [P('open', 'block', 'B', 10), P('rootless', 'pulse', 'BD', 15), P('close', 'block', 'BM', 20, 2), P('inversion', 'block', 'M', 10),
    P('open', 'arpeggio', 'B', 20), P('close', 'pulse', 'D', 5), P('shell', 'block', 'BM', 15)],
  Jazz: [P('shell', 'block', 'B', 15), P('rootless', 'charleston', 'BD', 20), P('close', 'block', 'M', 10, 2), P('open', 'pulse', 'BM', 20),
    P('shell', 'pulse', '', 10, 2), P('rootless', 'block', 'BM', 15), P('inversion', 'block', 'D', 20)],
};
const BPM: Record<Genre, [number, number]> = { Pop: [92, 128], 'Lo-Fi': [68, 90], 'R&B': [62, 96], Jazz: [110, 200] };

/** Ký hiệu của một đáp án. */
export const answerSymbol = (root: number, quality: string, bass: number) =>
  NAMES[root] + (SYMBOL_SUFFIX[quality] ?? quality) + (bass !== root ? '/' + NAMES[bass] : '');

function groupOf(quality: string, root: number, bass: number): AnswerGroup {
  const q = QUALITIES[quality], rel = (bass - root + 12) % 12;
  if (q.iv.some((i) => i % 12 === rel)) return q.group;
  // bass ngoài hợp âm: tam hợp + bass là quãng 7 (Am/G = Am7/G) tính là hợp âm bảy; còn lại (F/G…) là mở rộng
  return q.group === 'triad' && (rel === 10 || rel === 11) ? 'seventh' : 'extended';
}
/** Tính chất không đảo vì đảo 1 cho tên không duy nhất (Am7/C = C6, Cm7b5/Eb = Ebm6, CmMaj7/Eb = Ebaug/C…). */
const NO_FIRST_INVERSION = new Set(['m7', 'm7b5', 'mMaj7']);

/** Nốt bàn phím (chưa kể Bass) của một hợp âm; rootPitch là cao độ gốc ở vị trí gốc. */
function voice(iv: number[], rootPitch: number, v: Voicing, hasBass: boolean, rnd: () => number, inv: number): number[] {
  const ext = iv.length > 4;
  const omit5 = (xs: number[]) => (xs.length >= 4 && xs.includes(7) ? xs.filter((x) => x !== 7) : xs);
  const tones = [...iv];
  switch (v) {
    case 'close': return (ext ? omit5(tones) : tones).map((i) => rootPitch + i);
    case 'inversion': {
      if (ext) return omit5(tones).map((i) => rootPitch + i);
      return tones.map((i, j) => rootPitch + i + (j < inv ? 12 : 0)); // đảo k: k nốt dưới cùng lên một quãng tám
    }
    case 'open': {
      // gốc dưới một quãng tám (khi không có track Bass), các nốt khác rải lên trên; hợp âm 3 nốt nhân đôi gốc ở trên
      const upper = (ext ? omit5(tones) : tones).filter((i) => i !== 0).map((i) => rootPitch + i + (i < 12 && rnd() < 0.5 ? 12 : 0));
      if (tones.length === 3) upper.push(rootPitch + 12);
      return [hasBass ? rootPitch : rootPitch - 12, ...upper];
    }
    case 'shell': {
      // gốc + 3 + 7 (+ nốt căng nếu là hợp âm mở rộng); hợp âm 6 và tam hợp giữ đủ nốt
      // quãng 5 giảm/tăng là nốt đặc trưng (m7b5, 7#5) nên giữ lại; chỉ lược quãng 5 đúng
      const third = tones.find((i) => i === 3 || i === 4);
      const seventh = tones.find((i) => i === 10 || i === 11);
      if (third === undefined || seventh === undefined) return tones.map((i) => rootPitch + i);
      return tones.filter((i) => i !== 7 && (i === 0 || i === third || i === seventh || i === 6 || i === 8 || i > 11)).map((i) => rootPitch + i);
    }
    case 'rootless': {
      // lược gốc (track Bass chơi gốc); hợp âm bảy 4 nốt giữ quãng 5, hợp âm mở rộng lược quãng 5 đúng
      if (!hasBass) return tones.map((i) => rootPitch + i);
      const up = (ext ? omit5(tones) : tones).filter((i) => i !== 0);
      return up.map((i) => rootPitch + 12 + (i % 12) + (i >= 12 && rnd() < 0.5 ? 12 : 0));
    }
  }
}

export function buildChordCorpus(): CorpusClip[] {
  const clips: CorpusClip[] = [];
  const genres: Genre[] = ['Pop', 'Lo-Fi', 'R&B', 'Jazz'];
  genres.forEach((genre, gi) => {
    PROGRESSIONS[genre].forEach((prog, pi) => {
      const seed = (BASE_SEED + gi * 1000 + pi * 37) >>> 0, rnd = mulberry32(seed);
      const plan = PLANS[genre][pi % PLANS[genre].length];
      const key = Math.floor(rnd() * 12);
      const [lo, hi] = BPM[genre], bpm = Math.round(lo + rnd() * (hi - lo));
      const beat = 60 / bpm, chordLen = plan.beatsPerChord * beat, t0 = beat; // bắt đầu sau 1 phách để lệch âm không ra trước 0
      const hum = plan.humanizeMs / 1000, jit = () => rnd() * hum; // lệch trễ 0…humanizeMs: các nốt của một lần dập lệch nhau ≤ humanizeMs
      const vel = (base: number) => Math.max(1, Math.min(127, Math.round(base + (rnd() * 2 - 1) * 20)));
      const keys: CorpusNote[] = [], bassN: CorpusNote[] = [], mel: CorpusNote[] = [], drums: CorpusNote[] = [];
      const answers: ChordAnswer[] = [];
      const reps = prog.length <= 4 ? 2 : 1; // tiến trình ngắn lặp hai lần
      const steps = Array.from({ length: prog.length * reps }, (_, i) => prog[i % prog.length]);
      steps.forEach(([deg, quality, bassDeg], si) => {
        const q = QUALITIES[quality]; if (!q) throw new Error('quality ' + quality);
        const root = (key + deg) % 12, start = t0 + si * chordLen, end = start + chordLen;
        const rootPitch = 48 + root - (root >= 7 ? 12 : 0); // G2…F#3
        const slashBass = bassDeg !== undefined ? (key + bassDeg) % 12 : undefined;
        let pitches: number[];
        if (slashBass !== undefined && !plan.bass) {
          // hợp âm gạch chéo không có track Bass: tay trái chơi nốt bass, thấp hơn mọi nốt khác
          const rel = (slashBass - root + 12) % 12;
          const v = plan.voicing === 'inversion' || plan.voicing === 'open' ? 'close' : plan.voicing;
          pitches = [rootPitch - 12 + rel - (rel > 7 ? 12 : 0), ...voice(q.iv, rootPitch, v, true, rnd, 0)];
        } else {
          let inv = plan.voicing === 'inversion' ? Math.floor(rnd() * q.iv.length) : 0;
          if (inv === 1 && NO_FIRST_INVERSION.has(quality)) inv = 0;
          // rootless chỉ khi Bass chơi gốc; bass gạch chéo thì giữ gốc trên phím
          pitches = voice(q.iv, rootPitch, plan.voicing === 'rootless' && slashBass !== undefined ? 'close' : plan.voicing, plan.bass, rnd, inv);
        }
        pitches = [...new Set(pitches)].sort((a, b) => a - b);
        let bass: number;
        if (plan.bass) {
          bass = slashBass ?? root;
          const bp = 24 + bass; // C1…B1, luôn thấp hơn tay phím (≥ G2)
          if (plan.comp === 'pulse' || plan.comp === 'charleston') {
            for (let b = 0; b < plan.beatsPerChord; b++) bassN.push({ pitch: bp + (b % 2 === 1 && rnd() < 0.3 ? 12 : 0), start: start + b * beat + jit(), end: start + (b + 0.9) * beat, velocity: vel(95) });
          } else bassN.push({ pitch: bp, start: start + jit(), end: end - 0.01 + jit(), velocity: vel(95) });
        } else bass = pitches[0] % 12;
        const legatoEnd = () => end + (rnd() < 0.5 ? rnd() * 0.02 : -rnd() * 0.04); // chồng/nhả lệch tối đa 20/40 ms
        if (plan.comp === 'block') for (const p of pitches) keys.push({ pitch: p, start: start + jit(), end: legatoEnd(), velocity: vel(80) });
        else if (plan.comp === 'pulse') {
          for (let b = 0; b < plan.beatsPerChord; b++) for (const p of pitches) keys.push({ pitch: p, start: start + b * beat + jit(), end: start + (b + 0.85) * beat, velocity: vel(b === 0 ? 85 : 70) });
        } else if (plan.comp === 'charleston') {
          // phách 1 (ngắn) và móc của phách 2 (giữ đến gần hết hợp âm): kiểu đệm jazz, có khoảng lặng giữa hai lần dập
          for (const p of pitches) {
            keys.push({ pitch: p, start: start + jit(), end: start + beat * 0.8, velocity: vel(80) });
            keys.push({ pitch: p, start: start + 1.5 * beat + jit(), end: end - 0.03, velocity: vel(70) });
          }
        } else {
          // rải có pedal: mỗi nốt vào cách nhau một móc đơn, ngân đến hết hợp âm
          pitches.forEach((p, k) => keys.push({ pitch: p, start: start + k * beat / 2 + (k === 0 ? 0 : jit()), end: legatoEnd(), velocity: vel(75) }));
        }
        // giai điệu: phần lớn là nốt của hợp âm; ở phách yếu có ~30% là nốt lướt ngoài hợp âm (trong âm giai)
        if (plan.melody) {
          const chordPcs = q.iv.map((i) => (root + i) % 12);
          const passing = [0, 2, 4, 5, 7, 9, 11].map((i) => (key + i) % 12).filter((pc) => !chordPcs.includes(pc));
          for (let b = 0; b < plan.beatsPerChord * 2; b++) {
            if (rnd() < 0.35) continue; // nghỉ
            const pool = b % 2 === 1 && passing.length && rnd() < 0.3 ? passing : chordPcs;
            const pc = pool[Math.floor(rnd() * pool.length)];
            mel.push({ pitch: 72 + pc, start: start + b * beat / 2 + jit(), end: start + (b + 1) * beat / 2 - 0.02, velocity: vel(95) });
          }
        }
        if (plan.drums) for (let b = 0; b < plan.beatsPerChord; b++) {
          drums.push({ pitch: b % 2 === 0 ? 36 : 38, start: start + b * beat, end: start + b * beat + 0.1, velocity: vel(100) });
          drums.push({ pitch: 42, start: start + b * beat, end: start + b * beat + 0.05, velocity: vel(70) });
          drums.push({ pitch: 42, start: start + (b + 0.5) * beat, end: start + (b + 0.5) * beat + 0.05, velocity: vel(60) });
        }
        answers.push({ start: +start.toFixed(4), end: +end.toFixed(4), root, bass, quality, group: groupOf(quality, root, bass), symbol: answerSymbol(root, quality, bass) });
      });
      const tracks: CorpusTrack[] = [{ name: 'Keys', notes: keys }];
      if (bassN.length) tracks.push({ name: 'Bass', notes: bassN });
      if (mel.length) tracks.push({ name: 'Melody', notes: mel });
      // trống: đoạn lẻ đặt track tên "Drums", đoạn chẵn để kênh 10 với tên không gợi ý
      if (drums.length) tracks.push(pi % 2 ? { name: 'Drums', notes: drums } : { name: 'Beat', channel: 9, notes: drums });
      for (const tr of tracks) for (const n of tr.notes) { n.start = Math.max(0, +n.start.toFixed(4)); n.end = Math.max(n.start + 0.01, +n.end.toFixed(4)); }
      const techniques = [plan.voicing, plan.comp, ...(plan.bass ? ['bass'] : []), ...(plan.melody ? ['melody'] : []), ...(plan.drums ? ['drums'] : []),
        ...(plan.humanizeMs ? ['humanize ' + plan.humanizeMs + ' ms'] : []), ...(steps.some((s) => s[2] !== undefined) ? ['slash'] : [])];
      const duration = +(t0 + steps.length * chordLen + beat).toFixed(4);
      clips.push({ id: genre.replace(/[^A-Za-z]/g, '').toLowerCase() + '-' + String(pi + 1).padStart(2, '0'), genre, bpm, seed, techniques, tracks, answers, duration });
    });
  });
  return clips;
}
