// Hiệu ứng lớp (T-34a, ANIMATION-CATALOG §11 và §12): bộ lọc màu/làm mờ của cả lớp, Vignette (tối góc) và Flash theo nhịp.
// Thuần và tất định: giá trị là hàm của (effects, t, tempo). Lớp không có `effects` (hoặc đều trung tính) thì chuỗi lệnh vẽ giữ NGUYÊN như trước.
// Bộ lọc vẽ bằng `ctx.filter` (không có ở Safari: hiệu ứng bộ lọc bỏ qua, Vignette vẫn vẽ); Render Core không dò trình duyệt.
import { loopPhase, type MotionLoop } from './widgetMotion.ts';
import type { TempoPoint } from './types.ts';

/** Loé sáng đều theo nhịp: độ sáng tăng `amount` (0..1 → tới ×3) ở đầu mỗi vòng rồi tắt dần. */
export interface EffectFlash { amount: number; every: number; unit: 'BEATS' | 'SECONDS' }
/** Phản chiếu (0.15.0, T-106): bản lật dọc của cả lớp dưới mép dưới widget, độ đục giảm tuyến tính từ `opacity` về 0. */
export interface EffectReflect {
  /** Độ đục ở sát mép, 0..1. */
  opacity: number;
  /** Phần chiều cao widget mà bản phản chiếu kéo dài, 0,05..1. */
  length: number;
  /** Khoảng cách tới mép dưới widget, pt của khung thiết kế (âm = chồng lên widget). */
  gap: number;
}
export interface WidgetEffects {
  /** Làm mờ Gaussian, đơn vị pt của khung thiết kế. */
  blur: number; brightness: number; contrast: number; saturate: number;
  /** Xoay vòng màu, độ. */
  hue: number;
  /** Tối góc 0..1: phủ lớp từ rìa vào tâm bằng đen; vẽ trong khung của widget. */
  vignette: number;
  flash: EffectFlash | null;
  /** Phản chiếu dưới widget; vắng hoặc null = không. */
  reflect?: EffectReflect | null;
}
export const EFFECT_LIMITS = { blur: [0, 100], brightness: [0, 3], contrast: [0, 3], saturate: [0, 3], hue: [-180, 180], vignette: [0, 1], amount: [0, 1], every: [0.05, 64], reflectOpacity: [0, 1], reflectLength: [0.05, 1], reflectGap: [-50, 200] } as const;
export const NEUTRAL_EFFECTS: Readonly<WidgetEffects> = Object.freeze({ blur: 0, brightness: 1, contrast: 1, saturate: 1, hue: 0, vignette: 0, flash: null });
export const DEFAULT_REFLECT: Readonly<EffectReflect> = Object.freeze({ opacity: 0.35, length: 0.5, gap: 0 });
export const DEFAULT_FLASH: Readonly<EffectFlash> = Object.freeze({ amount: 0.5, every: 1, unit: 'BEATS' });
/** Các trường số animate được (đường dẫn `effects.<tên>`). */
export const EFFECT_NUMBER_KEYS = ['blur', 'brightness', 'contrast', 'saturate', 'hue', 'vignette'] as const;
export type EffectNumberKey = typeof EFFECT_NUMBER_KEYS[number];
export const isNeutralEffects = (e: WidgetEffects | undefined): boolean => !e || (EFFECT_NUMBER_KEYS.every((k) => e[k] === NEUTRAL_EFFECTS[k]) && (!e.flash || e.flash.amount === 0)) && !e.reflect;

/** Giá trị đã tính tại t (đã cộng Flash vào độ sáng). */
export interface EffectValues { blur: number; brightness: number; contrast: number; saturate: number; hue: number; vignette: number; reflect: EffectReflect | null }
/** Hiệu ứng của lớp tại t; `null` khi trung tính. */
export function effectsAt(e: WidgetEffects | undefined, t: number, tempoMap: readonly TempoPoint[]): EffectValues | null {
  if (isNeutralEffects(e)) return null;
  const x = e as WidgetEffects;
  let brightness = x.brightness;
  if (x.flash && x.flash.amount > 0) { const l: MotionLoop = { effect: 'pulse', amount: x.flash.amount, every: x.flash.every, unit: x.flash.unit }; brightness *= 1 + 2 * x.flash.amount * (1 - loopPhase(l, t, tempoMap)) ** 3; }
  return { blur: x.blur, brightness, contrast: x.contrast, saturate: x.saturate, hue: x.hue, vignette: x.vignette, reflect: x.reflect ?? null };
}
/** Có phần nào cần `ctx.filter` không (Vignette không cần). */
export const hasFilter = (v: EffectValues): boolean => v.blur > 0 || v.brightness !== 1 || v.contrast !== 1 || v.saturate !== 1 || v.hue !== 0;
const r3 = (n: number) => Number(n.toFixed(3));
/** Chuỗi `ctx.filter`; `k` = điểm ảnh đích mỗi pt (độ mờ tính theo điểm ảnh, không theo phép biến đổi của canvas). */
export function cssFilter(v: EffectValues, k: number): string {
  const p: string[] = [];
  if (v.brightness !== 1) p.push(`brightness(${r3(v.brightness)})`);
  if (v.contrast !== 1) p.push(`contrast(${r3(v.contrast)})`);
  if (v.saturate !== 1) p.push(`saturate(${r3(v.saturate)})`);
  if (v.hue !== 0) p.push(`hue-rotate(${r3(v.hue)}deg)`);
  if (v.blur > 0) p.push(`blur(${r3(v.blur * k)}px)`);
  return p.join(' ');
}
