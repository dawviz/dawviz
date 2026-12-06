// Khoá hoạt hình theo phần tử bên trong widget (D-66, T-22 bản 1.1): `el:<loại>[<chỉ số>|<a>..<b>|*].<thuộc tính>`, ví dụ `el:bar[3].color`,
// `el:track[2].opacity`, `el:char[0..4].dy`, `el:word[*].scale`. Chỉ số bắt đầu từ 0 theo thứ tự ổn định của renderer: cột Phổ tần theo dải tần
// (Dạng sóng: theo cột thời gian), track Piano Roll theo `ProjectTrack.index`, ký tự/từ/dòng Ô chữ theo chuỗi đã thay chỗ giữ (ký tự và từ chỉ đếm
// phần không phải khoảng trắng; dòng đếm cả dòng trống). Thuần, không phụ thuộc phần còn lại của Render Core (animation.ts và elements.ts dùng chung).
import type { ElKind } from './prims.ts';
import type { WidgetType } from './scene.ts';

export const EL_KINDS: readonly ElKind[] = ['bar', 'track', 'char', 'word', 'line'];
/** Thuộc tính vẽ animate được của phần tử: màu, độ đục (nhân thêm, 0..1), dời (pt), tỉ lệ (%, quanh tâm hộp bao của phần tử), xoay (độ, cùng tâm). */
export type ElProp = 'color' | 'opacity' | 'dx' | 'dy' | 'scale' | 'rotate';
export const EL_PROPS: readonly ElProp[] = ['color', 'opacity', 'dx', 'dy', 'scale', 'rotate'];
/** Loại phần tử của từng loại widget (đợt 1.1). Loại widget khác không nhận khoá `el:`. */
export const EL_KINDS_BY_TYPE: Readonly<Partial<Record<WidgetType, readonly ElKind[]>>> = { AUDIO_SPECTRUM: ['bar'], PIANO_ROLL: ['track'], TEXT: ['char', 'word', 'line'] };
export const elKindsFor = (type: WidgetType): readonly ElKind[] => EL_KINDS_BY_TYPE[type] ?? [];
/** Tối đa 256 phần tử mỗi bộ chọn (khoảng dài hơn bị kẹp; `*` = 256 phần tử đầu); chỉ số lớn nhất ghi được. */
export const MAX_EL_SELECT = 256, MAX_EL_INDEX = 9999;
/** Giới hạn kẹp giá trị: dời (pt), xoay (độ). Tỉ lệ dùng MAX_SCALE như `scale` của widget. */
export const EL_MAX_SHIFT = 10000, EL_MAX_ROTATE = 3600;
export const EL_PREFIX = 'el:';
export interface ElSelector {
  kind: ElKind; prop: ElProp;
  /** Chỉ số đầu và cuối (gồm cả hai). `*` → 0 … MAX_EL_SELECT − 1. */
  from: number; to: number;
  /** Bộ chọn `*` (mọi phần tử). */
  all: boolean;
  /** Khoảng dài hơn MAX_EL_SELECT đã bị kẹp (`to` = `from` + 255). */
  clamped?: boolean;
}
const RE = /^el:([a-z]+)\[(\*|\d{1,4}|\d{1,4}\.\.\d{1,4})\]\.([a-z]+)$/;
export const isElPath = (path: string): boolean => path.startsWith(EL_PREFIX);
/** Phân tích khoá `el:`. Sai cú pháp, loại/thuộc tính lạ, khoảng ngược (a > b) → null. Khoảng quá MAX_EL_SELECT phần tử → kẹp (`clamped`). */
export function parseElPath(path: string): ElSelector | null {
  const m = RE.exec(path);
  if (!m) return null;
  const kind = m[1] as ElKind, prop = m[3] as ElProp;
  if (!EL_KINDS.includes(kind) || !EL_PROPS.includes(prop)) return null;
  if (m[2] === '*') return { kind, prop, from: 0, to: MAX_EL_SELECT - 1, all: true };
  const [a, b = a] = m[2].split('..').map(Number);
  if (!(a <= b) || b > MAX_EL_INDEX) return null;
  if (b - a + 1 > MAX_EL_SELECT) return { kind, prop, from: a, to: a + MAX_EL_SELECT - 1, all: false, clamped: true };
  return { kind, prop, from: a, to: b, all: false };
}
/** Khoá chuẩn của bộ chọn (`el:bar[3].color`, `el:bar[3..8].color`, `el:bar[*].color`). */
export function elPath(s: Pick<ElSelector, 'kind' | 'prop' | 'from' | 'to' | 'all'>): string {
  const sel = s.all ? '*' : s.from === s.to ? String(s.from) : `${s.from}..${s.to}`;
  return `${EL_PREFIX}${s.kind}[${sel}].${s.prop}`;
}
/** Kiểu giá trị của thuộc tính phần tử. */
export const elPropKind = (p: ElProp): 'color' | 'number' => (p === 'color' ? 'color' : 'number');
/** Giá trị trung tính (không đổi gì) của thuộc tính phần tử: điểm xuất phát của hoạt hình mới và giá trị dự phòng khi biểu thức lỗi. Màu: trắng. */
export const elNeutral = (p: ElProp): number | string => (p === 'color' ? '#ffffff' : p === 'opacity' ? 1 : p === 'scale' ? 100 : 0);

const kindsMemo = new WeakMap<object, ReadonlySet<ElKind>>();
/** Loại phần tử có khoá `el:` hợp lệ trong `animate` của một widget (renderer chỉ gắn thẻ phần tử khi cần). Vắng/không có → tập rỗng. */
export function elKindsIn(animate: Readonly<Record<string, unknown>> | undefined): ReadonlySet<ElKind> {
  if (!animate) return EMPTY;
  let hit = kindsMemo.get(animate); if (hit) return hit;
  const out = new Set<ElKind>();
  for (const k of Object.keys(animate)) if (isElPath(k)) { const s = parseElPath(k); if (s) out.add(s.kind); }
  hit = out.size ? out : EMPTY; kindsMemo.set(animate, hit);
  return hit;
}
const EMPTY: ReadonlySet<ElKind> = new Set();

/** Lệch thời gian (stagger) của hoạt hình khoá `el:`: phần tử thứ i của bộ chọn lấy mẫu tại t − delay(i). */
export type StaggerOrder = 'INDEX' | 'REVERSE' | 'CENTER' | 'RANDOM';
export const STAGGER_ORDERS: readonly StaggerOrder[] = ['INDEX', 'REVERSE', 'CENTER', 'RANDOM'];
export interface ElStagger { sec: number; order: StaggerOrder; seed: number }
/** Giới hạn: giây lệch giữa hai phần tử liên tiếp, seed. */
export const STAGGER_LIMITS = { sec: [0, 10], seed: [0, 999999] } as const;
