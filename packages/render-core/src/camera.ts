// Camera 2D của cả cảnh (T-34c, ANIMATION-CATALOG §15): một phép biến đổi quanh tâm khung áp lên nền và mọi widget:
// phóng to (zoom), dời (pan), xoay, "trôi" từ tư thế đầu sang tư thế cuối (Ken Burns) và rung theo nhịp (camera shake).
// Thuần và tất định: kết quả chỉ phụ thuộc (camera, t, độ dài bài, tempo). Không có camera (hoặc ở tư thế trung tính) thì chuỗi lệnh vẽ giữ NGUYÊN như trước.
import { parseEase, type EaseSpec } from './motion.ts';
import { loopPhase, type MotionLoop } from './widgetMotion.ts';
import type { TempoPoint } from './types.ts';

/** Tư thế camera. `x`, `y`: phần của bề rộng/chiều cao khung mà tầm nhìn dời đi (dương = nhìn sang phải/xuống, nội dung trôi ngược lại). */
export interface CameraPose { zoom: number; x: number; y: number; rotation: number }
/** Trôi (Ken Burns): camera đi từ tư thế đầu sang `to` trong `sec` giây kể từ đầu bài (0 = hết cả bài), theo `ease`, rồi giữ. */
export interface CameraDrift { to: CameraPose; sec: number; ease: EaseSpec }
/** Rung: biên độ `amount` 0..1, một cú giật tắt dần mỗi `every` phách/giây. */
export interface CameraShake { amount: number; every: number; unit: 'BEATS' | 'SECONDS' }
export interface CameraSpec extends CameraPose { drift: CameraDrift | null; shake: CameraShake | null }

export const CAMERA_LIMITS = { zoom: [1, 4], x: [-1, 1], y: [-1, 1], rotation: [-45, 45], sec: [0, 3600], amount: [0, 1], every: [0.05, 64] } as const;
export const NEUTRAL_CAMERA_POSE: Readonly<CameraPose> = Object.freeze({ zoom: 1, x: 0, y: 0, rotation: 0 });
export const DEFAULT_CAMERA: Readonly<CameraSpec> = Object.freeze({ ...NEUTRAL_CAMERA_POSE, drift: null, shake: null });
export const DEFAULT_CAMERA_DRIFT: Readonly<CameraDrift> = Object.freeze({ to: Object.freeze({ zoom: 1.2, x: 0.05, y: 0, rotation: 0 }), sec: 0, ease: 'easeInOutSine' });
export const DEFAULT_CAMERA_SHAKE: Readonly<CameraShake> = Object.freeze({ amount: 0.3, every: 1, unit: 'BEATS' });
export const isNeutralCamera = (c: CameraSpec | undefined): boolean => !c || (c.zoom === 1 && c.x === 0 && c.y === 0 && c.rotation === 0 && !c.drift && (!c.shake || c.shake.amount === 0));

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Nhiễu tất định chu kỳ 1 (3 và 5 chu kỳ), trong [-1, 1]; `seed` lệch pha giữa các trục. */
const noise = (phi: number, seed: number): number => 0.6 * Math.sin(2 * Math.PI * 3 * phi + 1.3 + seed * 2.1) + 0.4 * Math.sin(2 * Math.PI * 5 * phi + 4.1 + seed * 3.7);

/** Tư thế thật của camera tại t (đã cộng trôi và rung). `null` khi trung tính (không cần đổi gì khi vẽ). */
export function cameraAt(cam: CameraSpec | undefined, t: number, duration: number, tempoMap: readonly TempoPoint[]): CameraPose | null {
  if (isNeutralCamera(cam)) return null;
  const c = cam as CameraSpec;
  let { zoom, x, y, rotation } = c;
  if (c.drift) {
    const span = c.drift.sec > 0 ? c.drift.sec : Math.max(duration, 0), k = span > 0 ? parseEase(c.drift.ease).fn(clamp01(t / span)) : 1, d = c.drift.to;
    zoom += (d.zoom - zoom) * k; x += (d.x - x) * k; y += (d.y - y) * k; rotation += (d.rotation - rotation) * k;
  }
  if (c.shake && c.shake.amount > 0) {
    const l: MotionLoop = { effect: 'shake', amount: c.shake.amount, every: c.shake.every, unit: c.shake.unit }, phi = loopPhase(l, t, tempoMap), d = (1 - phi) ** 2, a = c.shake.amount;
    x += a * 0.03 * d * noise(phi * 2, 0); y += a * 0.03 * d * noise(phi * 2, 1); rotation += a * 2 * d * noise(phi * 2, 2);
  }
  return { zoom: clamp(zoom, CAMERA_LIMITS.zoom), x: clamp(x, CAMERA_LIMITS.x), y: clamp(y, CAMERA_LIMITS.y), rotation: clamp(rotation, CAMERA_LIMITS.rotation) };
}

/** Ma trận 2D [a, b, c, d, e, f] từ toạ độ thiết kế (pt) sang điểm ảnh đích: `scale · T(tâm) · R · S(zoom) · T(−tâm − dời)`. */
export function cameraMatrix(p: CameraPose, W: number, H: number, scale: number): [number, number, number, number, number, number] {
  const r = p.rotation * Math.PI / 180, co = Math.cos(r) * p.zoom * scale, si = Math.sin(r) * p.zoom * scale;
  const cx = W / 2, cy = H / 2, ox = cx + p.x * W, oy = cy + p.y * H;
  // điểm (px,py) → tâm + R·z·(p − tâm − dời), rồi nhân scale
  return [co, si, 0 - si, co, cx * scale - (co * ox - si * oy), cy * scale - (si * ox + co * oy)];
}
