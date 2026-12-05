// Mặt nạ lớp kiểu track matte (D-75, T-136, WIDGET-REVAMP §4.4). Một lớp chọn một lớp khác **cùng cấp** (cùng danh sách widget: gốc hoặc cùng comp)
// làm mặt nạ; lớp mặt nạ tự ẩn khỏi khung (kể cả khi mắt đang bật) nhưng vẫn animate được. Không lồng (lớp mặt nạ không có mặt nạ riêng), không dùng
// lớp precomp làm mặt nạ hay đặt mặt nạ cho lớp precomp (mặt nạ xuyên precomp: chưa làm). Vẽ: canvas phụ + `destination-in`/`destination-out`.
import type { WidgetSpec } from './scene.ts';

export const MATTE_MODES = ['ALPHA', 'ALPHA_INV', 'LUMA', 'LUMA_INV'] as const;
export type MatteMode = typeof MATTE_MODES[number];
/**
 * `layer` = id lớp làm mặt nạ (cùng cấp). ALPHA: hiện chỗ mặt nạ có hình; LUMA: theo độ sáng của mặt nạ; `_INV`: ngược lại.
 * `feather` (0.16.0): độ mềm viền, pt của khung thiết kế (làm mờ mặt nạ bằng `ctx.filter = blur()` khi áp; trình duyệt không có `ctx.filter`
 * như Safari thì viền cứng). Vắng hoặc 0 = viền cứng. Animate được qua `animate['matte.feather']`.
 */
export interface WidgetMatte { layer: string; mode: MatteMode; feather?: number }
/** Độ mềm viền tối đa (pt). */
export const MAX_MATTE_FEATHER = 200;
/** Số lớp có mặt nạ được vẽ mỗi khung (theo thứ tự vẽ); lớp thứ 9 trở đi vẽ như không có mặt nạ. */
export const MAX_MATTES = 8;

export const isInverted = (m: MatteMode): boolean => m === 'ALPHA_INV' || m === 'LUMA_INV';
export const isLuma = (m: MatteMode): boolean => m === 'LUMA' || m === 'LUMA_INV';

export type MatteProblem = 'missing' | 'nested' | 'comp';
/**
 * Kiểm mặt nạ trong một danh sách widget cùng cấp. `problems`: lớp có mặt nạ không dùng được (lớp mặt nạ không có, là chính nó hoặc lớp precomp,
 * hay chính nó cũng có mặt nạ; lớp có mặt nạ là precomp). `mattes`: id lớp → mặt nạ hợp lệ; `layers`: id các lớp đang làm mặt nạ.
 */
export function resolveMattes(widgets: readonly WidgetSpec[]): { mattes: Map<string, WidgetMatte>; layers: Set<string>; problems: { id: string; reason: MatteProblem }[] } {
  const mattes = new Map<string, WidgetMatte>(), layers = new Set<string>(), problems: { id: string; reason: MatteProblem }[] = [];
  if (!widgets.some((w) => w.matte)) return { mattes, layers, problems };
  const byId = new Map(widgets.map((w) => [w.id, w]));
  for (const w of widgets) {
    if (!w.matte) continue;
    const m = byId.get(w.matte.layer);
    const reason: MatteProblem | null = !m || m.id === w.id ? 'missing' : m.type === 'COMP' || w.type === 'COMP' ? 'comp' : m.matte ? 'nested' : null;
    if (reason) { problems.push({ id: w.id, reason }); continue; }
    mattes.set(w.id, w.matte); layers.add(m!.id);
  }
  return { mattes, layers, problems };
}

/** Các lớp có thể làm mặt nạ cho `id`: cùng danh sách, không phải chính nó, không phải precomp, không tự có mặt nạ. */
export function matteCandidates(widgets: readonly WidgetSpec[], id: string): string[] {
  const self = widgets.find((w) => w.id === id);
  if (!self || self.type === 'COMP' || widgets.some((w) => w.matte?.layer === id)) return []; // lớp đang làm mặt nạ cho lớp khác thì không có mặt nạ riêng (không lồng)
  return widgets.filter((w) => w.id !== id && w.type !== 'COMP' && !w.matte).map((w) => w.id);
}

/**
 * Đổi kênh alpha của ảnh RGBA (không nhân sẵn, như getImageData) thành độ sáng × alpha (Rec. 709), tại chỗ. Vùng trong suốt = tối = ẩn,
 * như luma matte của After Effects.
 */
export function lumaToAlpha(data: { length: number; [i: number]: number }): void {
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]; if (a === 0) continue;
    data[i + 3] = Math.round((0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) * a / 255);
  }
}
