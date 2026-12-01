// Chuyển động nốt do người dùng tự dựng (T-18, T-24 `note-transition`; 0.15.0): một tham số hoá JSON nhỏ gọn, KHÔNG có biểu thức tự do.
// Bốn pha như template dựng sẵn (noteTransition.ts), mỗi pha có độ dài (ms), easing (tên hoặc { cubicBezier: [x1, y1, x2, y2] }) và tám kênh số (sáu kênh biến đổi, `ripple`, `glow`).
// `glow` (0–1) cộng thêm quầng sáng ở điểm cực của pha rồi về 0 như các kênh khác; `ripple` (0–1) toả một vòng gợn từ đầu nốt trong `ms` của pha enter/hit, từ lúc nốt tắt trong exit (sustain không dùng). Giá trị của kênh là trạng thái ở ĐIỂM CỰC của pha,
// nội suy về/từ trạng thái trung tính (scaleX/scaleY 1, dx/dy 0, opacity 1, rotate 0):
//   enter   — bắt đầu `ms` trước khi nốt bắt đầu ở giá trị đã cho, về trung tính đúng lúc nốt bắt đầu;
//   hit     — ở giá trị đã cho ngay khi nốt bắt đầu, về trung tính sau `ms`;
//   sustain — trong lúc nốt kêu, mỗi kênh dao động quanh trung tính, đỉnh = giá trị đã cho, một chu kỳ mỗi nhịp; `ms` và easing KHÔNG dùng;
//   exit    — sau khi nốt tắt, từ trung tính tới giá trị đã cho trong `ms` rồi giữ nguyên.
// dx, dy tính theo bội số chiều cao nốt (không phụ thuộc độ phóng); rotate là độ quanh tâm nốt; opacity nhân vào độ đục của nốt.
// Thuần và tất định: chỉ phụ thuộc dữ liệu và t (qua noteFxAt). Đọc từ dữ liệu ngoài luôn qua sanitizeCustomTransition (kẹp giá trị, cảnh báo, bỏ khoá lạ).
import { parseEase, type EaseSpec } from './motion.ts';
import { NOTE_TRANSITION_NAMES, NOTE_TRANSITIONS, type NoteFx, type NoteTransitionSpec, type PhaseRipple } from './noteTransition.ts';
import type { Sanitizer } from './scene.ts';

export interface CustomPhase { ms: number; ease: EaseSpec; scaleX: number; scaleY: number; dx: number; dy: number; opacity: number; rotate: number; /** 0–1: vòng gợn toả ra trong pha (0.15.0). */ ripple: number; /** 0–1: tăng quầng sáng của nốt ở điểm cực của pha (0.15.0). */ glow: number }
export interface CustomNoteTransition {
  /** Ghi chú tên và giấy phép (SPDX) của người dựng; chỉ để ghi nguồn, không ảnh hưởng hình. */
  name: string; license: string;
  enter: CustomPhase; hit: CustomPhase; sustain: CustomPhase; exit: CustomPhase;
}
/** Giá trị của `transition` khi dùng dữ liệu tự dựng (`transitionCustom` của Piano Roll). */
export const CUSTOM_TRANSITION = 'custom';
/** Mọi giá trị hợp lệ của `transition`: template dựng sẵn và `custom`. */
export const NOTE_TRANSITION_CHOICES: readonly string[] = Object.freeze([...NOTE_TRANSITION_NAMES, CUSTOM_TRANSITION]);
export const CUSTOM_PHASES = ['enter', 'hit', 'sustain', 'exit'] as const;
export type CustomPhaseName = (typeof CUSTOM_PHASES)[number];
export const CUSTOM_CHANNELS = ['scaleX', 'scaleY', 'dx', 'dy', 'opacity', 'rotate', 'ripple', 'glow'] as const;
export type CustomChannel = (typeof CUSTOM_CHANNELS)[number];
/** Miền hợp lệ [nhỏ, lớn] của từng kênh và độ dài pha (ms); ngoài miền thì kẹp kèm cảnh báo. */
export const CUSTOM_LIMITS: Readonly<Record<CustomChannel | 'ms', readonly [number, number]>> = Object.freeze({ ms: [0, 3000], scaleX: [0, 4], scaleY: [0, 4], dx: [-16, 16], dy: [-16, 16], opacity: [0, 1], rotate: [-720, 720], ripple: [0, 1], glow: [0, 1] });
/** Giá trị trung tính của từng kênh. */
export const CUSTOM_NEUTRAL: Readonly<Record<CustomChannel, number>> = Object.freeze({ scaleX: 1, scaleY: 1, dx: 0, dy: 0, opacity: 1, rotate: 0, ripple: 0, glow: 0 });

const phase = (o: Partial<CustomPhase> = {}): CustomPhase => ({ ms: 0, ease: 'easeOutCubic', ...CUSTOM_NEUTRAL, ...o });
/** Khởi điểm khi chọn "Tuỳ chỉnh": nốt bật to dần, nảy cao lúc chạm, mờ nhẹ khi tắt. */
export const DEFAULT_CUSTOM_TRANSITION: Readonly<CustomNoteTransition> = Object.freeze({
  name: '', license: '',
  enter: phase({ ms: 250, ease: 'easeOutBack', scaleX: 0.6, scaleY: 0.6, opacity: 0 }),
  hit: phase({ ms: 150, scaleY: 1.3 }),
  sustain: phase(),
  exit: phase({ ms: 250, ease: 'easeOutQuad', opacity: 0.2 }),
});

/** Chép một easing hợp lệ chỉ với các khoá đã biết (không để khoá lạ lọt vào dữ liệu). Không hợp lệ → undefined. */
function cleanEase(v: unknown): EaseSpec | undefined {
  if (!parseEase(v).ok || v === undefined || v === null) return undefined;
  if (typeof v === 'string') return v;
  const o = v as Record<string, unknown>;
  if (Array.isArray(o.cubicBezier)) return { cubicBezier: (o.cubicBezier as number[]).slice(0, 4) as [number, number, number, number] };
  if (o.steps !== undefined) return { steps: o.steps as number | [number, 'start' | 'end'] };
  if (o.spring && typeof o.spring === 'object') { const s = o.spring as Record<string, unknown>, out: Record<string, number> = {}; for (const k of ['stiffness', 'damping', 'mass']) if (typeof s[k] === 'number' && Number.isFinite(s[k])) out[k] = s[k] as number; return { spring: out }; }
  if (Array.isArray(o.curve)) return { curve: (o.curve as [number, number][]).map((q) => [q[0], q[1]] as [number, number]) };
  return undefined;
}

/** Đọc dữ liệu tự dựng từ nguồn ngoài (scene, gói preset): thiếu → mặc định, ngoài miền → kẹp kèm cảnh báo, khoá lạ bỏ, easing sai → mặc định của pha. Không ném. */
export function sanitizeCustomTransition(S: Sanitizer, v: unknown, path: string): CustomNoteTransition {
  const d = DEFAULT_CUSTOM_TRANSITION;
  const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
  if (v !== undefined && !isObj(v)) S.warn(path, v, 'không phải đối tượng; dùng mặc định');
  const O = isObj(v) ? v : {};
  const readPhase = (name: CustomPhaseName): CustomPhase => {
    const raw = O[name], p = `${path}.${name}`, dp = d[name];
    if (raw !== undefined && !isObj(raw)) S.warn(p, raw, 'không phải đối tượng; dùng mặc định');
    const P = isObj(raw) ? raw : {};
    let ease = dp.ease;
    if (P.ease !== undefined) { const c = cleanEase(P.ease); if (c === undefined) S.warn(`${p}.ease`, P.ease, 'easing không hợp lệ; dùng mặc định'); else ease = c; }
    const out: CustomPhase = { ms: S.num(P.ms, dp.ms, CUSTOM_LIMITS.ms[0], CUSTOM_LIMITS.ms[1], `${p}.ms`), ease, ...CUSTOM_NEUTRAL };
    for (const ch of CUSTOM_CHANNELS) out[ch] = S.num(P[ch], dp[ch], CUSTOM_LIMITS[ch][0], CUSTOM_LIMITS[ch][1], `${p}.${ch}`);
    return out;
  };
  return {
    name: S.str(O.name, '', `${path}.name`, (s) => s.length <= 60), license: S.str(O.license, '', `${path}.license`, (s) => s.length <= 40),
    enter: readPhase('enter'), hit: readPhase('hit'), sustain: readPhase('sustain'), exit: readPhase('exit'),
  };
}

const fx = (p: CustomPhase): Partial<NoteFx> => ({ sx: p.scaleX, sy: p.scaleY, dx: p.dx, dy: p.dy, alpha: p.opacity, rot: p.rotate, glow: p.glow });
/** Vòng gợn của các pha enter (trước khi nốt bắt đầu), hit (từ lúc nốt bắt đầu) và exit (từ lúc nốt tắt); cần `ms` > 0. Pha sustain không có vòng gợn. */
function ripplesOf(c: CustomNoteTransition): PhaseRipple[] {
  const out: PhaseRipple[] = [];
  if (c.enter.ripple > 0 && c.enter.ms > 0) out.push({ from: 'start', offset: -c.enter.ms / 1000, sec: c.enter.ms / 1000, amount: c.enter.ripple });
  if (c.hit.ripple > 0 && c.hit.ms > 0) out.push({ from: 'start', offset: 0, sec: c.hit.ms / 1000, amount: c.hit.ripple });
  if (c.exit.ripple > 0 && c.exit.ms > 0) out.push({ from: 'end', offset: 0, sec: c.exit.ms / 1000, amount: c.exit.ripple });
  return out;
}
const memo = new WeakMap<object, NoteTransitionSpec>();
/** Đổi dữ liệu tự dựng (đã qua sanitizeCustomTransition) thành NoteTransitionSpec để noteFxAt dùng. Nhớ theo đối tượng nên easing chỉ dựng một lần. */
export function customToSpec(c: CustomNoteTransition): NoteTransitionSpec {
  let s = memo.get(c); if (s) return s;
  s = { ...NOTE_TRANSITIONS.none, lead: c.enter.ms / 1000, enter: fx(c.enter), enterEase: c.enter.ease, hitSec: c.hit.ms / 1000, hit: fx(c.hit), hitEase: c.hit.ease, sustain: fx(c.sustain), exitSec: c.exit.ms / 1000, exit: fx(c.exit), exitEase: c.exit.ease, ...(ripplesOf(c).length ? { ripples: ripplesOf(c) } : {}) };
  memo.set(c, s); return s;
}
/** Template hiệu lực của một Piano Roll: tên dựng sẵn, hoặc `custom` kèm dữ liệu (thiếu dữ liệu → mặc định). `none`/lạ → undefined. */
export function resolveNoteTransition(name: string | undefined, custom?: CustomNoteTransition): NoteTransitionSpec | undefined {
  if (!name || name === 'none') return undefined;
  if (name === CUSTOM_TRANSITION) return customToSpec(custom ?? (DEFAULT_CUSTOM_TRANSITION as CustomNoteTransition));
  return NOTE_TRANSITIONS[name];
}
