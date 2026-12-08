// Hành lang phím (KEY_HALL, T-142, VIZ-REFERENCE §7.1): mỗi phím đàn một cột, độ cao = velocity × đường bao của nốt (noteEnvelope.ts),
// soi gương trên/dưới và nhân bản lùi về điểm tụ (2D giả lập: thu nhỏ quanh điểm tụ và mờ dần). Thuần theo (thuộc tính, track, t).
import { forEachSoundingNote } from './noteEnvelope.ts';
import { poly, type LayoutCtx, type Primitive, type WidgetRenderer } from './prims.ts';
import type { TrackIndex } from './notes.ts';
import { DEFAULT_NOTE_STYLE, noteColor, type NoteStyle } from './style.ts';
import type { WidgetSpec } from './scene.ts';

export type KeyHallColorMode = 'TRACK' | 'PITCH' | 'VELOCITY' | 'SOLID';
export const KEY_HALL_COLOR_MODES: readonly KeyHallColorMode[] = ['TRACK', 'PITCH', 'VELOCITY', 'SOLID'];

export interface KeyHallProps {
  /** Dải cao độ như Piano Roll: FIT_CONTENT theo nốt của các track được gán, CUSTOM theo pitchMin..pitchMax. */
  pitchRangeMode: 'FIT_CONTENT' | 'CUSTOM';
  pitchMin: number; pitchMax: number;
  attackMs: number; releaseMs: number;
  /** Bề rộng cột theo phần của một phím (0,1..1). */
  barWidth: number;
  /** Độ cao khi phím lặng (pt); 0 = không vẽ. */
  minLen: number;
  colorMode: KeyHallColorMode;
  /** Màu một (SOLID, đầu thấp của dải cao độ/cường độ, và cột lặng ở chế độ TRACK). */
  color: string;
  /** Đầu cao của dải cao độ/cường độ. */
  colorB: string;
  /** Mũ đỉnh cột; '' = tắt. */
  topColor: string;
  /** Soi gương trên/dưới quanh đường giữa. */
  mirrorY: boolean;
  /** Số bản (kể cả bản trước cùng); 1 = không nhân bản. */
  copiesZ: number;
  /** Tỉ lệ thu của mỗi bản so với bản ngay trước. */
  depthScale: number;
  /** Điểm tụ theo tỉ lệ khung widget. */
  vanishX: number; vanishY: number;
  /** 0 = bản xa đậm như bản gần, 1 = bản xa nhất mất hẳn. */
  depthFade: number;
  /** Chỉ vẽ viền cột. */
  wireframe: boolean;
  opacity: number;
  /** 0..1, chỉ bản trước cùng phát sáng. */
  glow: number;
}
export const DEFAULT_KEY_HALL: Readonly<KeyHallProps> = Object.freeze({
  pitchRangeMode: 'FIT_CONTENT', pitchMin: 36, pitchMax: 96, attackMs: 30, releaseMs: 450, barWidth: 0.7, minLen: 3,
  colorMode: 'PITCH', color: '#3d7bff', colorB: '#ff4fb0', topColor: '#ffffff', mirrorY: false,
  copiesZ: 8, depthScale: 0.86, vanishX: 0.5, vanishY: 0.15, depthFade: 0.85, wireframe: false, opacity: 1, glow: 0.35,
});

/** Độ dày viền (wireframe) và độ cao mũ đỉnh, pt, ở bản trước cùng. */
const WIRE_WIDTH = 1.5, CAP_HEIGHT = 4;

/** Dải phím đang hiện (đóng hai đầu): như Piano Roll (render.ts pianoRollPitchRange). */
export function keyHallPitchRange(p: Pick<KeyHallProps, 'pitchRangeMode' | 'pitchMin' | 'pitchMax'>, tracks: readonly TrackIndex[]): [number, number] {
  if (p.pitchRangeMode === 'CUSTOM') return [Math.min(p.pitchMin, p.pitchMax), Math.max(p.pitchMin, p.pitchMax)];
  let lo = 127, hi = 0;
  for (const ti of tracks) if (ti.track.isVisible && ti.notes.length) { lo = Math.min(lo, ti.track.pitchRange.min); hi = Math.max(hi, ti.track.pitchRange.max); }
  return lo > hi ? [48, 84] : [Math.max(0, lo - 1), Math.min(127, hi + 1)];
}

export interface KeyHallColumn { level: number; color: string }
/** Mức (0..1) và màu của từng phím tại `t`; nhiều nốt cùng phím thì nốt mạnh nhất thắng (bằng nhau: nốt gặp trước). */
export function keyHallColumns(p: KeyHallProps, tracks: readonly TrackIndex[], t: number): KeyHallColumn[] {
  const [lo, hi] = keyHallPitchRange(p, tracks), range = [lo, hi] as const;
  const style: NoteStyle = { ...DEFAULT_NOTE_STYLE, colorMode: p.colorMode === 'PITCH' ? 'pitch' : p.colorMode === 'VELOCITY' ? 'velocity' : p.colorMode === 'SOLID' ? 'custom' : 'track', customColor: p.color, gradientFrom: p.color, gradientTo: p.colorB };
  const idle = (pitch: number) => (p.colorMode === 'PITCH' ? noteColor(style, p.color, pitch, 0, range) : p.color);
  const out: KeyHallColumn[] = Array.from({ length: hi - lo + 1 }, (_, i) => ({ level: 0, color: idle(lo + i) }));
  const rel = { releaseSec: p.releaseMs / 1000 };
  for (const ti of tracks) {
    if (!ti.track.isVisible) continue;
    forEachSoundingNote(ti, t, p.attackMs / 1000, rel, (n, v) => {
      const c = out[n.pitch - lo];
      if (c && v > c.level) { c.level = v; c.color = noteColor(style, ti.track.color, n.pitch, n.velocity, range); }
    });
  }
  return out;
}

/** Bản xa vẽ trước. Điểm tụ nằm trong khung thì mọi bản (tổ hợp lồi của điểm trong khung với điểm tụ) cũng nằm trong khung. */
export function keyHallPrims(p: KeyHallProps, W: number, H: number, tracks: readonly TrackIndex[], t: number): Primitive[] {
  const cols = keyHallColumns(p, tracks, t), colW = W / cols.length, barW = colW * p.barWidth, full = p.mirrorY ? H / 2 : H, base = p.mirrorY ? H / 2 : H;
  const vx = p.vanishX * W, vy = p.vanishY * H, out: Primitive[] = [];
  for (let k = p.copiesZ - 1; k >= 0; k--) {
    const s = p.depthScale ** k, alpha = p.opacity * (1 - (p.copiesZ > 1 ? (p.depthFade * k) / (p.copiesZ - 1) : 0));
    if (alpha <= 0) continue;
    const glow = k === 0 && p.glow > 0 ? p.glow * 24 : 0;
    const box = (x: number, y: number, w: number, h: number, fill: string, wire: boolean) => {
      const bx = s === 1 ? x : vx + (x - vx) * s, by = s === 1 ? y : vy + (y - vy) * s, bw = w * s, bh = h * s;
      if (wire) {
        const lw = Math.min(WIRE_WIDTH * s, bw, bh), d = lw / 2; // nét nằm trọn trong cột
        out.push(poly([bx + d, by + d, bx + bw - d, by + d, bx + bw - d, by + bh - d, bx + d, by + bh - d], { closed: true, stroke: fill, width: lw, alpha, ...(glow ? { glowColor: fill, glowBlur: glow } : {}) }));
      } else out.push({ kind: 'rect', x: bx, y: by, w: bw, h: bh, fill, alpha, radius: 0, glowColor: glow ? fill : '', glowBlur: glow, stroke: '', strokeWidth: 0 });
    };
    cols.forEach((c, i) => {
      const len = Math.min(full, Math.max(p.minLen, c.level * full));
      if (len <= 0) return;
      const x = i * colW + (colW - barW) / 2, h = p.mirrorY ? 2 * len : len;
      box(x, base - len, barW, h, c.color, p.wireframe);
      if (!p.topColor || c.level <= 0) return;
      const cap = Math.min(CAP_HEIGHT, len);
      box(x, base - len, barW, cap, p.topColor, false);
      if (p.mirrorY) box(x, base + len - cap, barW, cap, p.topColor, false);
    });
  }
  return out;
}

export const keyHallRenderer: WidgetRenderer<KeyHallProps> = {
  type: 'KEY_HALL',
  layout({ tracks }: LayoutCtx, spec: WidgetSpec<KeyHallProps>, t: number) {
    return keyHallPrims({ ...DEFAULT_KEY_HALL, ...spec.properties }, spec.layout.width, spec.layout.height, tracks, t);
  },
};
