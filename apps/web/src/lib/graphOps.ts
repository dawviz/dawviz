// Thao tác của Graph Editor đầy đủ (T-33 bản 1.1, ANIMATION-CATALOG §3, DESIGN.md "Graph Editor"): chuẩn hoá khung nhìn, nhãn đường cong ở mép
// phải, Flatten/Align/tay cầm liên kết, đổi cách đi hàng loạt, co giãn thời gian vùng chọn (giữ loại mốc nhạc), đồ thị gia tốc, Bake theo khoảng
// hiển thị của lớp (tái dùng bakeTimes/bakeKeys của T-29). Không DOM; test ở graphOps.test.ts.
import { compileTrack, keyTimeSec, sampleTrack, type AnimKind, type CompiledTrack, type InterpMode, type Key, type KeyAnimation, type KeyTime, type KeyValue, type TempoPoint } from '@dawviz/render-core';
import { bakeKeys, bakeTimes, DEFAULT_BAKE, type BakeResult, type BakeSample } from './exprAssist.ts';
import { keyVelocity, segments, setVelocity, MIN_INFLUENCE, type KeyVelocity } from './graphEditor.ts';
import { keySecs } from './timeline.ts';

const r3 = (x: number) => Math.round(x * 1000) / 1000;
const r4 = (x: number) => Math.round(x * 10000) / 10000;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// ───────────── chuẩn hoá khung nhìn ─────────────
/** Tầm riêng của một đường cong để co về 0–1: min/max của mẫu và điểm thêm (giá trị keyframe, tay cầm). Đường phẳng → ±1 quanh giá trị (nằm giữa, 50%). */
export function normRange(samples: readonly [number, number][], extra: readonly number[] = []): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (const [, v] of samples) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (const v of extra) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1];
  if (hi - lo < 1e-9) return [lo - 1, hi + 1];
  return [lo, hi];
}
export const toNorm = (v: number, r: readonly [number, number]): number => (v - r[0]) / (r[1] - r[0]);
export const fromNorm = (n: number, r: readonly [number, number]): number => r[0] + n * (r[1] - r[0]);

/** Nhãn ở mép phải: giữ thứ tự theo y, đẩy xa nhau tối thiểu `gap` px và nằm trong [top, bottom]. Trả y mới theo đúng thứ tự đầu vào. */
export function spreadLabels(ys: readonly number[], gap: number, top: number, bottom: number): number[] {
  const ord = ys.map((y, i) => ({ y: clamp(y, top, bottom), i })).sort((a, b) => a.y - b.y || a.i - b.i);
  for (let k = 1; k < ord.length; k++) ord[k].y = Math.max(ord[k].y, ord[k - 1].y + gap);
  const over = ord.length ? ord[ord.length - 1].y - bottom : 0;
  if (over > 0) { // tràn đáy: dồn ngược lên, vẫn giữ khoảng cách
    ord[ord.length - 1].y = bottom;
    for (let k = ord.length - 2; k >= 0; k--) ord[k].y = Math.min(ord[k].y, ord[k + 1].y - gap);
  }
  const out = new Array<number>(ys.length);
  for (const o of ord) out[o.i] = o.y;
  return out;
}

/** Keyframe nằm trong khung chữ nhật (toạ độ màn hình) của khung kéo chọn. */
export function keysInRect(pts: readonly { ref: string; x: number; y: number }[], x0: number, y0: number, x1: number, y1: number): string[] {
  const [xa, xb] = x0 <= x1 ? [x0, x1] : [x1, x0], [ya, yb] = y0 <= y1 ? [y0, y1] : [y1, y0];
  return pts.filter((p) => p.x >= xa && p.x <= xb && p.y >= ya && p.y <= yb).map((p) => p.ref);
}

// ───────────── tay cầm: Flatten, Align, liên kết ─────────────
/** Keyframe "thẳng hàng": có cả hai phía và vận tốc vào ≈ vận tốc ra (sai số tương đối `tol`, tối thiểu 0,001 đơn vị/giây). */
export function isAligned(kv: KeyVelocity, tol = 0.02): boolean {
  if (kv.inVel === null || kv.outVel === null) return false;
  return Math.abs(kv.inVel - kv.outVel) <= Math.max(1e-3, tol * Math.max(Math.abs(kv.inVel), Math.abs(kv.outVel)));
}
/** Ảnh hưởng mặc định khi tay cầm còn dính vào keyframe (đoạn đều: ảnh hưởng 0, vận tốc không đặt được): 1/3 như After Effects. */
export const DEFAULT_INFLUENCE = 1 / 3;
const infOr = (inf: number | null): number | null => (inf !== null && inf < MIN_INFLUENCE ? DEFAULT_INFLUENCE : null);
/** Đặt vận tốc hai phía của keyframe `i` (phía nào tay cầm còn dính keyframe thì tách ra ảnh hưởng 1/3, phía khác giữ ảnh hưởng). */
function setBoth(x: KeyAnimation, tempoMap: readonly TempoPoint[], i: number, vIn: number, vOut: number): KeyAnimation {
  const kv = keyVelocity(x, tempoMap, i);
  if (kv.inVel !== null) x = setVelocity(x, tempoMap, i, 'in', vIn, infOr(kv.inInf));
  if (kv.outVel !== null) x = setVelocity(x, tempoMap, i, 'out', vOut, infOr(kv.outInf));
  return x;
}
/** Flatten: vận tốc vào và ra của các keyframe `idx` = 0 (giữ ảnh hưởng; tay cầm đang dính keyframe thì tách ra 1/3). */
export function flattenKeys(a: KeyAnimation, tempoMap: readonly TempoPoint[], idx: readonly number[]): KeyAnimation {
  let x = a;
  for (const i of idx) x = setBoth(x, tempoMap, i, 0, 0);
  return x;
}
/**
 * Align: vận tốc vào = ra = trung bình hai phía (giữ ảnh hưởng). Một phía là đoạn không đổi giá trị (không có vận tốc khác 0) thì cả hai về 0.
 * Keyframe chỉ có một phía thì giữ nguyên.
 */
export function alignKeys(a: KeyAnimation, tempoMap: readonly TempoPoint[], idx: readonly number[]): KeyAnimation {
  let x = a;
  for (const i of idx) {
    const kv = keyVelocity(x, tempoMap, i); if (kv.inVel === null || kv.outVel === null) continue;
    const segs = segments(x, tempoMap), sIn = segs.find((s) => s.b === i), sOut = segs.find((s) => s.a === i);
    const flat = !sIn || !sOut || sIn.vb === sIn.va || sOut.vb === sOut.va;
    const v = flat ? 0 : (kv.inVel + kv.outVel) / 2;
    x = setBoth(x, tempoMap, i, v, v);
  }
  return x;
}
/**
 * Tay cầm liên kết: sau khi kéo tay cầm phía `side` của keyframe `key` (`before` → `after`), nếu trước đó keyframe đang thẳng hàng thì tay bên kia
 * đi theo (cùng vận tốc, giữ ảnh hưởng của nó). `broken` (nút Tách tay cầm hoặc giữ Ctrl/⌘) = không đi theo.
 */
export function followHandle(before: KeyAnimation, after: KeyAnimation, tempoMap: readonly TempoPoint[], key: number, side: 'in' | 'out', broken = false): KeyAnimation {
  if (broken || !isAligned(keyVelocity(before, tempoMap, key))) return after;
  const kv = keyVelocity(after, tempoMap, key), v = kv[side === 'in' ? 'inVel' : 'outVel'], other = side === 'in' ? 'out' : 'in';
  return v === null || kv[`${other}Vel`] === null ? after : setVelocity(after, tempoMap, key, other, v, infOr(kv[`${other}Inf`]));
}

// ───────────── đổi cách đi hàng loạt ─────────────
/** Cách đi (đoạn đi RA khỏi keyframe) cho nhiều keyframe: `linear` bỏ trường `interp`. */
export function setInterp(a: KeyAnimation, idx: readonly number[], mode: InterpMode): KeyAnimation {
  const pick = new Set(idx);
  return { ...a, keys: a.keys.map((k, i): Key => {
    if (!pick.has(i)) return k;
    const { interp: _i, ...rest } = k;
    return mode === 'linear' ? rest : { ...rest, interp: mode };
  }) };
}
/** Cách đi chung của các keyframe `idx`: một giá trị, 'mixed' nếu khác nhau, undefined nếu rỗng. */
export function interpOfKeys(a: KeyAnimation, idx: readonly number[]): InterpMode | 'mixed' | undefined {
  const ms = idx.filter((i) => i >= 0 && i < a.keys.length).map((i) => a.keys[i].interp ?? 'linear');
  if (!ms.length) return undefined;
  return ms.every((m) => m === ms[0]) ? ms[0] : 'mixed';
}

// ───────────── co giãn thời gian vùng chọn ─────────────
/** Nghịch đảo một hàm tăng `f` trên [lo, ∞): tìm x với f(x) ≈ y (mở rộng cận trên rồi chia đôi; tất định). */
function invert(f: (x: number) => number, y: number, lo: number, hi: number): number {
  if (!(f(lo) < y)) return lo;
  for (let g = 0; g < 60 && f(hi) < y; g++) hi = lo + (hi - lo) * 2;
  for (let g = 0; g < 80; g++) { const m = (lo + hi) / 2; if (f(m) < y) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** Mốc mới ở giây `sec`, cùng loại với mốc cũ `at` (giây, phách, tick, ô nhịp.phách): keyframe gắn nhạc vẫn gắn nhạc sau khi co giãn. */
export function retime(at: KeyTime, sec: number, tempoMap: readonly TempoPoint[]): KeyTime {
  const ctx = { tempoMap }, s = Math.max(0, sec);
  if ('sec' in at) return { sec: r3(s) };
  if ('tick' in at) return { tick: Math.round(invert((x) => keyTimeSec({ tick: x }, ctx), s, 0, 960)) };
  if ('beat' in at && !('bar' in at)) return { beat: r4(invert((x) => keyTimeSec({ beat: x }, ctx), s, 0, 1)) };
  // ô nhịp.phách: tìm ô nhịp (số nguyên, từ 1) bắt đầu không muộn hơn s, rồi phách trong ô đó
  let lo = 1, hi = 2;
  while (keyTimeSec({ bar: hi, beat: 1 }, ctx) <= s && hi < 1e6) { lo = hi; hi *= 2; }
  while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (keyTimeSec({ bar: m, beat: 1 }, ctx) <= s) lo = m; else hi = m; }
  const beat = invert((x) => keyTimeSec({ bar: lo, beat: x }, ctx), s, 1, 2);
  return { bar: lo, beat: r4(beat) };
}
/** Hệ số co giãn khi kéo mép `from` tới `to` quanh mốc `anchor`; kẹp để khoảng không ngắn hơn `minSpan` và không lật chiều. */
export function scaleFactor(anchor: number, from: number, to: number, minSpan = 1 / 30): number {
  const d0 = from - anchor; if (Math.abs(d0) < 1e-9) return 1;
  const k = (to - anchor) / d0;
  return Math.max(k, Math.min(1, minSpan / Math.abs(d0)));
}
/**
 * Co giãn thời gian các keyframe `idx` quanh `anchor` theo hệ số `factor` (kẹp trong [0, duration]); keyframe giữ loại mốc. Trả hoạt hình mới
 * sắp theo thời gian và chỉ số mới của đúng những keyframe đó.
 */
export function scaleKeys(a: KeyAnimation, idx: readonly number[], anchor: number, factor: number, duration: number, tempoMap: readonly TempoPoint[]): { anim: KeyAnimation; idx: number[] } {
  const secs = keySecs(a, tempoMap), pick = new Set(idx), dmax = Math.max(0, duration);
  const rows = a.keys.map((k, i) => {
    if (!pick.has(i) || !Number.isFinite(secs[i])) return { k, t: secs[i], i };
    const t = clamp(anchor + (secs[i] - anchor) * factor, 0, dmax);
    return { k: { ...k, at: retime(k.at, t, tempoMap) }, t, i };
  });
  rows.sort((p, q) => (Number.isFinite(p.t) ? p.t : 1e12) - (Number.isFinite(q.t) ? q.t : 1e12) || p.i - q.i);
  const next: number[] = [];
  rows.forEach((r, j) => { if (pick.has(r.i)) next.push(j); });
  return { anim: { ...a, keys: rows.map((r) => r.k) }, idx: next };
}

// ───────────── đồ thị gia tốc ─────────────
/**
 * Gia tốc (đơn vị/giây²) tại t: sai phân bậc hai NẰM TRONG đoạn chứa t (không vắt qua keyframe, nơi đạo hàm gãy), nên đường không có gai giả
 * ở keyframe. Ngoài khoảng keyframe (và có lặp) thì sai phân thường. Màu/rời rạc → 0.
 */
export function trackAccel(ct: CompiledTrack, t: number): number {
  const n = ct.times.length;
  if (ct.kind === 'color' || ct.kind === 'discrete' || n < 2) return 0;
  const val = (x: number) => sampleTrack(ct, x) as number;
  let h = 1 / 240, c = t;
  if (t >= ct.times[0] && t < ct.times[n - 1]) {
    let i = 0; while (i + 1 < n - 1 && ct.times[i + 1] <= t) i++;
    const a = ct.times[i], b = ct.times[i + 1];
    if (ct.interps[i] === 'hold' || b - a < 1e-9) return 0;
    h = Math.min(h, (b - a) / 4); c = clamp(t, a + h, b - h);
  } else if (ct.loop === 'NONE') return 0;
  return (val(c + h) - 2 * val(c) + val(c - h)) / (h * h);
}
/** Lấy mẫu gia tốc trên [t0, t1] (n + 1 điểm). */
export function sampleAccel(a: KeyAnimation, tempoMap: readonly TempoPoint[], t0: number, t1: number, n: number): [number, number][] {
  const ct = compileTrack(a, { tempoMap }), steps = Math.max(1, Math.floor(n)), out: [number, number][] = [];
  for (let k = 0; k <= steps; k++) { const t = t0 + ((t1 - t0) * k) / steps; out.push([t, r3(trackAccel(ct, t))]); }
  return out;
}

// ───────────── Bake ─────────────
/** Khoảng Bake: khoảng hiển thị của lớp (từ đầu thanh sớm nhất tới cuối thanh muộn nhất), không có thanh thì cả bài. */
export function bakeSpan(clips: readonly { from: number; to: number }[], duration: number): [number, number] {
  const d = Math.max(0, duration);
  if (!clips.length) return [0, d];
  const lo = clamp(Math.min(...clips.map((c) => c.from)), 0, d), hi = clamp(Math.max(...clips.map((c) => c.to)), lo, d);
  return hi > lo ? [lo, hi] : [0, d];
}
/**
 * Bake một đường dẫn: lấy mẫu `sample(t)` (animationSampler của Render Core) mỗi khung 1/30 s trên [from, to] rồi rút gọn bằng Douglas–Peucker
 * với ngưỡng mặc định của T-29 (`bakeKeys`: vượt MAX_ANIM_KEYS thì tự nới ngưỡng, `raised`). Không có mẫu → null.
 */
export function bakePath(kind: AnimKind, sample: (t: number) => KeyValue | undefined, span: readonly [number, number], tempoMap: readonly TempoPoint[], tolerancePct = DEFAULT_BAKE.tolerancePct): BakeResult | null {
  const [from, to] = span, samples: BakeSample[] = [];
  for (const { at, t } of bakeTimes({ ...DEFAULT_BAKE, mode: 'frame', fps: 30 }, to, tempoMap)) {
    if (t < from - 1e-9) continue;
    const v = sample(t); if (v !== undefined) samples.push({ at, t, v });
  }
  if (samples.length && samples[0].t > from + 1e-9) { const v = sample(from); if (v !== undefined) samples.unshift({ at: { sec: r3(from) }, t: from, v }); }
  return bakeKeys(kind, samples, tolerancePct);
}
