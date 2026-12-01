// Đổi tập track theo đoạn (T-52, REQ-GRAPHICS-14): hàm thuần cho giao diện chỉnh `WidgetSpec.trackRanges`. Quy tắc như Render Core
// (`sanitizeTrackRanges`, `trackRangeAt`): đoạn [from, to) giây, to = null là tới hết bài; sắp theo from; đoạn chồng nhau thì đoạn bắt đầu trước thắng.
import { MAX_TRACK_RANGES, type TrackRange } from '@dawviz/render-core';

const MIN_SPAN = 0.01; // đoạn ngắn nhất (giây)
const sortRanges = (r: TrackRange[]): TrackRange[] => r.slice().sort((a, b) => a.from - b.from);
const uniqSorted = (n: number[]): number[] => [...new Set(n)].sort((a, b) => a - b);

/**
 * Thêm một đoạn mới ngay sau đoạn cuối (hoặc từ 0 s nếu chưa có đoạn nào), mở tới hết bài, mang `tracks` ban đầu.
 * Đoạn cuối đang mở (to = null) được đóng lại đúng chỗ đoạn mới bắt đầu để hai đoạn không chồng nhau.
 * Trả null khi đã đủ `MAX_TRACK_RANGES` đoạn.
 */
export function addTrackRange(ranges: readonly TrackRange[], tracks: readonly number[]): TrackRange[] | null {
  if (ranges.length >= MAX_TRACK_RANGES) return null;
  const sorted = sortRanges(ranges.slice());
  const last = sorted[sorted.length - 1];
  const from = last ? (last.to ?? last.from + 10) : 0;
  const out = sorted.map((r) => (r === last && r.to === null ? { ...r, to: from } : { ...r }));
  if (last && last.to === null && from - last.from < MIN_SPAN) return null;
  out.push({ from, to: null, tracks: uniqSorted(tracks.slice()) });
  return out;
}

export const removeTrackRange = (ranges: readonly TrackRange[], i: number): TrackRange[] => ranges.filter((_, k) => k !== i).map((r) => ({ ...r }));

/** Đổi một mốc của đoạn `i`. `to` = null: tới hết bài. Mốc không hợp lệ (âm, hoặc to ≤ from) trả null (giữ nguyên). Kết quả sắp lại theo from. */
export function setTrackRangeTime(ranges: readonly TrackRange[], i: number, edge: 'from' | 'to', v: number | null): TrackRange[] | null {
  const r = ranges[i];
  if (!r || (v === null && edge === 'from') || (v !== null && (!Number.isFinite(v) || v < 0 || v > 86400))) return null;
  const next = { ...r, [edge]: v } as TrackRange;
  if (next.to !== null && next.to - next.from < MIN_SPAN) return null;
  return sortRanges(ranges.map((x, k) => (k === i ? next : { ...x })));
}

/** Bật/tắt một track trong đoạn `i`. */
export function toggleTrackRangeTrack(ranges: readonly TrackRange[], i: number, trackIndex: number): TrackRange[] | null {
  const r = ranges[i];
  if (!r) return null;
  const has = r.tracks.includes(trackIndex);
  return ranges.map((x, k) => (k === i ? { ...x, tracks: uniqSorted(has ? x.tracks.filter((n) => n !== trackIndex) : [...x.tracks, trackIndex]) } : { ...x }));
}

/** Có hai đoạn chồng nhau không (đoạn bắt đầu trước thắng, đoạn sau bị che một phần) — dùng để báo cho người dùng. */
export function trackRangesOverlap(ranges: readonly TrackRange[]): boolean {
  const s = sortRanges(ranges.slice());
  return s.some((r, k) => k > 0 && s[k - 1].to === null ? true : k > 0 && (s[k - 1].to as number) > r.from);
}

/**
 * Kéo một mốc của đoạn `i` trên timeline (T-52): đổi `from` hoặc `to` thành `t` mà KHÔNG sắp lại (chỉ số đoạn giữ nguyên trong lúc kéo).
 * Mốc dùng chung với đoạn liền kề (`to` của đoạn trước = `from` của đoạn sau) thì cả hai cùng dời, nên không hở và không chồng nhau.
 * `t` được kẹp để mọi đoạn bị đổi dài ≥ MIN_SPAN và không vượt qua mốc bên kia của đoạn kề; `to` = null (tới hết bài) không kéo được.
 * Danh sách vào phải đã sắp theo `from` (như `setTrackRangeTime` trả ra). Trả null khi không đổi được.
 */
export function dragTrackRangeEdge(ranges: readonly TrackRange[], i: number, edge: 'from' | 'to', t: number): TrackRange[] | null {
  const r = ranges[i];
  if (!r || !Number.isFinite(t) || (edge === 'to' && r.to === null)) return null;
  const prev = ranges[i - 1], next = ranges[i + 1], EPS = 1e-6;
  const out = ranges.map((x) => ({ ...x }));
  if (edge === 'from') {
    const shared = !!prev && prev.to !== null && Math.abs(prev.to - r.from) < EPS;
    const lo = shared ? prev.from + MIN_SPAN : 0, hi = (r.to ?? Infinity) - MIN_SPAN;
    if (hi < lo) return null;
    const v = Math.round(Math.min(hi, Math.max(lo, t)) * 1000) / 1000;
    out[i].from = v; if (shared) out[i - 1].to = v;
  } else {
    const shared = !!next && Math.abs((r.to as number) - next.from) < EPS;
    const lo = r.from + MIN_SPAN, hi = shared && next.to !== null ? next.to - MIN_SPAN : 86400;
    if (hi < lo) return null;
    const v = Math.round(Math.min(hi, Math.max(lo, t)) * 1000) / 1000;
    out[i].to = v; if (shared) out[i + 1].from = v;
  }
  return out;
}
