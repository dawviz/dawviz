// Nhân bản cả lớp và vệt (D-81 phần B, T-164, lược đồ 0.17.0): Grid/Radial/Linear clone, Instancing có stagger, Echo/Ghost trail.
// Thuần và tất định: danh sách bản là hàm của (clone, echo, điểm neo, cỡ lớp). RANDOM dùng băm (seed, chỉ số), không Math.random.
// Bản sao k dựng lại lớp tại t − delay(k) (layoutFrame), rồi đặt theo ma trận `m` (toạ độ khung, quanh điểm neo của lớp).
import { hash32 } from './particles.ts';
import { mul, type Mat } from './parenting.ts';
import type { Sanitizer } from './scene.ts';

export const CLONE_MODES = ['GRID', 'RADIAL', 'LINEAR'] as const;
export type CloneMode = typeof CLONE_MODES[number];
export const STAGGER_ORDERS = ['INDEX', 'REVERSE', 'CENTER', 'RANDOM'] as const;
export type StaggerOrder = typeof STAGGER_ORDERS[number];
/** Lệch thời gian giữa các bản: bản ở vị trí p (theo `order`) trễ p × `sec` giây. */
export interface CloneStagger { sec: number; order: StaggerOrder; seed: number }
/**
 * Nhân bản cả lớp (0.17.0). Bản 0 nằm đúng chỗ lớp gốc (RADIAL: trên vòng ở góc `startAngle`).
 * GRID: `cols` × `rows` bản, bước = cỡ lớp + `gapX`/`gapY` (pt), sang phải và xuống dưới. RADIAL: `count` bản trên vòng bán kính `radius` (pt)
 * quanh điểm neo, góc `startAngle` (độ, 0 = phía trên, theo chiều kim đồng hồ); `orient` = bản xoay theo góc của nó.
 * LINEAR: bản k = biến đổi T áp k lần (T = dời `offsetX`/`offsetY` pt, xoay `rotate` độ, co `scale` %, quanh điểm neo), kiểu Repeater.
 * `opacityEnd`, `scaleEnd`: nội suy tuyến tính từ 1 (bản 0) tới giá trị này (bản cuối). `includeOriginal` = false: không vẽ bản 0.
 */
export interface WidgetClone {
  mode: CloneMode; count: number; cols: number; rows: number; gapX: number; gapY: number;
  radius: number; startAngle: number; orient: boolean;
  offsetX: number; offsetY: number; rotate: number; scale: number;
  stagger: CloneStagger; opacityEnd: number; scaleEnd: number; includeOriginal: boolean;
}
/** Vệt (0.17.0): `count` bản ở t − j·`interval` (j = 1…count), độ đục `decay`^j; `front` = vẽ trên lớp (mặc định vẽ sau). Không giữ trạng thái giữa khung. */
export interface WidgetEcho { count: number; interval: number; decay: number; front: boolean }

export const MAX_CLONES = 64, MAX_ECHOES = 16;
/** Trần số lần dựng thêm mỗi khung (mọi lớp cộng lại; lớp precomp tính theo số lớp con). */
export const MAX_EXTRA_RENDERS = 256;
export const CLONE_LIMITS = {
  count: [1, MAX_CLONES], cols: [1, MAX_CLONES], rows: [1, MAX_CLONES], gap: [-4000, 4000], radius: [0, 4000], startAngle: [-360, 360],
  offset: [-4000, 4000], rotate: [-360, 360], scale: [0, 200], sec: [0, 10], seed: [0, 1e9], opacityEnd: [0, 1], scaleEnd: [0, 4],
} as const;
export const ECHO_LIMITS = { count: [1, MAX_ECHOES], interval: [0.01, 2], decay: [0, 1] } as const;
export const DEFAULT_CLONE: Readonly<WidgetClone> = Object.freeze({
  mode: 'GRID', count: 6, cols: 3, rows: 2, gapX: 20, gapY: 20, radius: 200, startAngle: 0, orient: true,
  offsetX: 80, offsetY: 0, rotate: 0, scale: 100, stagger: Object.freeze({ sec: 0, order: 'INDEX', seed: 1 }) as CloneStagger, opacityEnd: 1, scaleEnd: 1, includeOriginal: true,
});
export const DEFAULT_ECHO: Readonly<WidgetEcho> = Object.freeze({ count: 4, interval: 0.08, decay: 0.6, front: false });

/** Đường dẫn số animate được (`animate['clone.gapX']`…) và miền kẹp. Số bản và lựa chọn không animate. */
export const CLONE_ANIM_PATHS: Readonly<Record<string, readonly [number, number]>> = {
  'clone.gapX': CLONE_LIMITS.gap, 'clone.gapY': CLONE_LIMITS.gap, 'clone.radius': CLONE_LIMITS.radius, 'clone.startAngle': CLONE_LIMITS.startAngle,
  'clone.offsetX': CLONE_LIMITS.offset, 'clone.offsetY': CLONE_LIMITS.offset, 'clone.rotate': CLONE_LIMITS.rotate, 'clone.scale': CLONE_LIMITS.scale,
  'clone.opacityEnd': CLONE_LIMITS.opacityEnd, 'clone.scaleEnd': CLONE_LIMITS.scaleEnd, 'clone.stagger.sec': CLONE_LIMITS.sec,
  'echo.interval': ECHO_LIMITS.interval, 'echo.decay': ECHO_LIMITS.decay,
};
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const clampN = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

/** Giá trị tĩnh của một đường dẫn `clone.*`/`echo.*` (lớp chưa có thì theo mặc định). */
export function cloneBaseValue(w: { clone?: WidgetClone; echo?: WidgetEcho }, path: string): number {
  if (path === 'clone.stagger.sec') return (w.clone ?? DEFAULT_CLONE).stagger.sec;
  if (path.startsWith('clone.')) return (w.clone ?? DEFAULT_CLONE)[path.slice(6) as 'gapX'] as number;
  return (w.echo ?? DEFAULT_ECHO)[path.slice(5) as 'interval'] as number;
}
/** Ghép giá trị animate vào `clone`/`echo` (kẹp theo giới hạn). Lớp không có trường tương ứng: giữ nguyên (animate không tự bật nhân bản). */
export function withCloneValue<T extends { clone?: WidgetClone; echo?: WidgetEcho }>(w: T, path: string, v: number): T {
  const lim = CLONE_ANIM_PATHS[path]; if (!lim || !fin(v)) return w;
  const n = clampN(v, lim);
  if (path === 'clone.stagger.sec') return w.clone ? { ...w, clone: { ...w.clone, stagger: { ...w.clone.stagger, sec: n } } } : w;
  if (path.startsWith('clone.')) return w.clone ? { ...w, clone: { ...w.clone, [path.slice(6)]: n } } : w;
  return w.echo ? { ...w, echo: { ...w.echo, [path.slice(5)]: n } } : w;
}

/** Số bản (kể cả bản 0) của nhân bản: GRID = cols × rows, còn lại `count`; tối đa MAX_CLONES. */
export function cloneCount(c: WidgetClone): number {
  const L = CLONE_LIMITS;
  const n = c.mode === 'GRID' ? Math.round(clampN(c.cols, L.cols)) * Math.round(clampN(c.rows, L.rows)) : Math.round(clampN(c.count, L.count));
  return Math.min(MAX_CLONES, Math.max(1, n));
}
/** Vị trí lệch (0 = đi trước) của từng bản k trong n bản theo thứ tự stagger. CENTER: từ giữa ra hai đầu; RANDOM: theo băm (seed, k). */
export function staggerRanks(order: StaggerOrder, n: number, seed: number): number[] {
  const ks = Array.from({ length: n }, (_, k) => k);
  switch (order) {
    case 'REVERSE': return ks.map((k) => n - 1 - k);
    case 'CENTER': return ks.map((k) => Math.floor(Math.abs(2 * k - (n - 1)) / 2));
    case 'RANDOM': {
      const s = Math.round(seed) | 0, h = ks.map((k) => hash32(s, k, 0x51ed));
      const sorted = [...ks].sort((a, b) => h[a] - h[b] || a - b), out = new Array<number>(n);
      sorted.forEach((k, p) => { out[k] = p; });
      return out;
    }
    default: return ks;
  }
}

/** Một lần dựng của lớp: bản sao `clone` (0…count−1), vệt `echo` (0 = chính bản đó), trễ `delay` giây, ma trận khung `m` (null = không dời), hệ số độ đục. */
export interface CloneInstance {
  clone: number; count: number; echo: number; delay: number; m: Mat | null; alpha: number;
  /** Thứ tự ưu tiên khi vượt trần MAX_EXTRA_RENDERS (nhỏ = giữ trước): bản sao theo chỉ số, rồi tới vệt. */
  prio: number;
}
const T = (x: number, y: number): Mat => [1, 0, 0, 1, x, y];
const R = (deg: number): Mat => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; };
const S = (k: number): Mat => [k, 0, 0, k, 0, 0];
/** Độ đục vệt dưới mức này thì bỏ (không vẽ, không tính vào trần). */
const ECHO_MIN_ALPHA = 1 / 512;

/**
 * Danh sách lần dựng của một lớp theo THỨ TỰ VẼ: với mỗi bản sao k (tăng dần): các vệt xa → gần (nếu vẽ sau), bản sao, rồi các vệt (nếu vẽ trước).
 * `px`, `py`: điểm neo của lớp trong toạ độ khung (tại t); `w`, `h`: cỡ lớp (bước của GRID). Không có `clone` lẫn `echo` → một lần dựng trung tính.
 */
export function cloneInstances(clone: WidgetClone | undefined, echo: WidgetEcho | undefined, px: number, py: number, w: number, h: number): CloneInstance[] {
  const L = CLONE_LIMITS, n = clone ? cloneCount(clone) : 1;
  const E = echo ? Math.round(clampN(echo.count, ECHO_LIMITS.count)) : 0, iv = echo ? clampN(echo.interval, ECHO_LIMITS.interval) : 0, dec = echo ? clampN(echo.decay, ECHO_LIMITS.decay) : 0;
  const ranks = clone ? staggerRanks(clone.stagger.order, n, clone.stagger.seed) : [0], sec = clone ? clampN(clone.stagger.sec, L.sec) : 0;
  const around = (x: Mat): Mat => mul(mul(T(px, py), x), T(-px, -py));
  let step: Mat | null = null;
  if (clone?.mode === 'LINEAR') step = mul(mul(T(clampN(clone.offsetX, L.offset), clampN(clone.offsetY, L.offset)), R(clampN(clone.rotate, L.rotate))), S(clampN(clone.scale, L.scale) / 100));
  const out: CloneInstance[] = [];
  let acc: Mat = [1, 0, 0, 1, 0, 0];
  for (let k = 0; k < n; k++) {
    const u = n > 1 ? k / (n - 1) : 0;
    let m: Mat | null = null, alpha = 1;
    if (clone) {
      const se = 1 + (clampN(clone.scaleEnd, L.scaleEnd) - 1) * u;
      alpha = 1 + (clampN(clone.opacityEnd, L.opacityEnd) - 1) * u;
      let x: Mat;
      if (clone.mode === 'GRID') {
        const cols = Math.round(clampN(clone.cols, L.cols)), c = k % cols, r = Math.floor(k / cols);
        x = T(c * (w + clampN(clone.gapX, L.gap)), r * (h + clampN(clone.gapY, L.gap)));
      } else if (clone.mode === 'RADIAL') {
        const a = clampN(clone.startAngle, L.startAngle) + (360 * k) / n, rr = clampN(clone.radius, L.radius), ar = (a * Math.PI) / 180;
        x = T(rr * Math.sin(ar), -rr * Math.cos(ar)); if (clone.orient) x = mul(x, R(a));
      } else { x = acc; acc = mul(step!, acc); }
      if (se !== 1) x = mul(x, S(se));
      m = k === 0 && clone.mode !== 'RADIAL' && se === 1 ? null : around(x);
      if (!clone.includeOriginal && k === 0) continue;
    }
    const delay = sec * ranks[k], base = { clone: k, count: n, m };
    const echoes: CloneInstance[] = [];
    for (let j = E; j >= 1; j--) { const a = alpha * dec ** j; if (a >= ECHO_MIN_ALPHA) echoes.push({ ...base, echo: j, delay: delay + j * iv, alpha: a, prio: n + k * MAX_ECHOES + j }); }
    const self: CloneInstance = { ...base, echo: 0, delay, alpha, prio: k };
    if (echo?.front) out.push(self, ...echoes); else out.push(...echoes, self);
  }
  return out;
}

/** Ước lượng tĩnh số lần dựng thêm của một lớp (bản sao × (1 + vệt) − 1), để cảnh báo khi đọc preset. */
export function extraRendersOf(w: { clone?: WidgetClone; echo?: WidgetEcho }): number {
  if (!w.clone && !w.echo) return 0;
  const n = w.clone ? cloneCount(w.clone) - (w.clone.includeOriginal ? 0 : 1) : 1, e = w.echo ? Math.round(clampN(w.echo.count, ECHO_LIMITS.count)) : 0;
  return Math.max(0, n * (1 + e) - 1);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** Đọc `clone` của preset: đủ mọi trường (thiếu = mặc định, sai = mặc định kèm cảnh báo, ngoài miền = kẹp). Không phải đối tượng → bỏ. */
export function sanitizeClone(S0: Sanitizer, v: unknown, path: string): WidgetClone | undefined {
  if (!isObj(v)) { S0.warn(path, v, 'không phải đối tượng; bỏ'); return undefined; }
  const L = CLONE_LIMITS, d = DEFAULT_CLONE, n = (k: keyof WidgetClone, lim: readonly [number, number]) => S0.num(v[k], d[k] as number, lim[0], lim[1], `${path}.${k}`);
  const st = isObj(v.stagger) ? v.stagger : (v.stagger !== undefined && S0.warn(`${path}.stagger`, v.stagger, 'không phải đối tượng; dùng mặc định'), {});
  return {
    mode: S0.oneOf(v.mode, CLONE_MODES, d.mode, `${path}.mode`),
    count: Math.round(n('count', L.count)), cols: Math.round(n('cols', L.cols)), rows: Math.round(n('rows', L.rows)), gapX: n('gapX', L.gap), gapY: n('gapY', L.gap),
    radius: n('radius', L.radius), startAngle: n('startAngle', L.startAngle), orient: S0.bool(v.orient, d.orient, `${path}.orient`),
    offsetX: n('offsetX', L.offset), offsetY: n('offsetY', L.offset), rotate: n('rotate', L.rotate), scale: n('scale', L.scale),
    stagger: {
      sec: S0.num(st.sec, d.stagger.sec, L.sec[0], L.sec[1], `${path}.stagger.sec`), order: S0.oneOf(st.order, STAGGER_ORDERS, d.stagger.order, `${path}.stagger.order`),
      seed: Math.round(S0.num(st.seed, d.stagger.seed, L.seed[0], L.seed[1], `${path}.stagger.seed`)),
    },
    opacityEnd: n('opacityEnd', L.opacityEnd), scaleEnd: n('scaleEnd', L.scaleEnd), includeOriginal: S0.bool(v.includeOriginal, d.includeOriginal, `${path}.includeOriginal`),
  };
}
/** Đọc `echo` của preset (như sanitizeClone). */
export function sanitizeEcho(S0: Sanitizer, v: unknown, path: string): WidgetEcho | undefined {
  if (!isObj(v)) { S0.warn(path, v, 'không phải đối tượng; bỏ'); return undefined; }
  const L = ECHO_LIMITS, d = DEFAULT_ECHO;
  return {
    count: Math.round(S0.num(v.count, d.count, L.count[0], L.count[1], `${path}.count`)), interval: S0.num(v.interval, d.interval, L.interval[0], L.interval[1], `${path}.interval`),
    decay: S0.num(v.decay, d.decay, L.decay[0], L.decay[1], `${path}.decay`), front: S0.bool(v.front, d.front, `${path}.front`),
  };
}
