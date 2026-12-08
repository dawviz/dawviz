// Đường bao của nốt (T-141, dùng lại ở T-142): mức 0..1 của một nốt tại t, chỉ tính từ thời điểm nốt và cường độ (tất định, không giữ
// trạng thái giữa các khung). Lên đều trong `attackSec`, giữ tới hết nốt, rồi nhả đều trong `releaseSec` hoặc rơi theo vận tốc/gia tốc.
import { notesInRange, type TrackIndex } from './notes.ts';
import type { ASTNote } from './types.ts';

/** Cách mức đi xuống sau khi nốt dứt: nhả đều về 0 trong `releaseSec`, hoặc đứng `hold` giây rồi rơi `fall` (phần thang/giây) với gia tốc `gravity` (/giây²). */
export type NoteRelease = { releaseSec: number } | { fall: number; gravity: number; hold?: number };

/** Quãng đã rơi (phần thang) sau `dt` giây. */
export function fallDrop(fall: number, gravity: number, hold: number, dt: number): number {
  const s = dt - Math.max(0, hold || 0);
  return s <= 0 ? 0 : fall * s + 0.5 * Math.max(0, gravity || 0) * s * s;
}
/** Số giây (sau khi nốt dứt) để mức chắc chắn về 0; `fall` phải > 0 hoặc `gravity` > 0. */
export function releaseSeconds(rel: NoteRelease): number {
  if ('releaseSec' in rel) return Math.max(0, rel.releaseSec);
  const g = Math.max(0, rel.gravity || 0), v = Math.max(0, rel.fall);
  return Math.max(0, rel.hold || 0) + (g > 0 ? (Math.sqrt(v * v + 2 * g) - v) / g : 1 / Math.max(v, 1e-6));
}
/** Mức 0..1 (velocity × đường bao) của một nốt tại `t`; trước khi nốt bắt đầu là 0. */
export function noteLevel(n: Pick<ASTNote, 'startTimeSeconds' | 'endTimeSeconds' | 'velocity'>, t: number, attackSec: number, rel: NoteRelease): number {
  const dt = t - n.startTimeSeconds;
  if (dt < 0) return 0;
  const end = Math.max(n.endTimeSeconds, n.startTimeSeconds), rise = (s: number) => (attackSec > 0 ? Math.min(1, s / attackSec) : 1);
  const v = Math.min(1, Math.max(0, n.velocity / 127));
  if (t <= end) return v * rise(dt);
  const peak = v * rise(end - n.startTimeSeconds), s = t - end;
  if ('releaseSec' in rel) return s >= rel.releaseSec ? 0 : peak * (1 - s / rel.releaseSec);
  return Math.max(0, peak - fallDrop(rel.fall, rel.gravity, rel.hold ?? 0, s));
}
/** Gọi `visit` cho mọi nốt của track còn mức > 0 tại `t` (tìm nhị phân theo chỉ mục nốt, không quét cả bài). */
export function forEachSoundingNote(ti: TrackIndex, t: number, attackSec: number, rel: NoteRelease, visit: (n: ASTNote, level: number) => void): void {
  for (const n of notesInRange(ti, t - releaseSeconds(rel), t)) {
    const v = noteLevel(n, t, attackSec, rel);
    if (v > 0) visit(n, v);
  }
}

/** Cột của nguồn nốt: mỗi track một cột, hoặc mỗi phím một cột (dải phím phủ nốt của các track). */
export const NOTE_COLUMNS = ['TRACK', 'PITCH'] as const;
export type NoteColumns = typeof NOTE_COLUMNS[number];
/** Mức từng cột tại `t` (lớn nhất trong các nốt của cột). Track ẩn hoặc không có nốt bị bỏ; không còn track nào → mảng rỗng. */
export function noteColumnLevels(tracks: readonly TrackIndex[], by: NoteColumns, t: number, attackSec: number, rel: NoteRelease): Float64Array {
  const live = tracks.filter((ti) => ti.track.isVisible && ti.notes.length > 0);
  if (!live.length) return new Float64Array(0);
  let lo = 127, hi = 0;
  if (by === 'PITCH') for (const ti of live) { lo = Math.min(lo, ti.track.pitchRange.min); hi = Math.max(hi, ti.track.pitchRange.max); }
  const out = new Float64Array(by === 'PITCH' ? Math.max(0, hi - lo + 1) : live.length);
  live.forEach((ti, i) => forEachSoundingNote(ti, t, attackSec, rel, (n, v) => {
    const k = by === 'PITCH' ? n.pitch - lo : i;
    if (v > out[k]) out[k] = v;
  }));
  return out;
}
