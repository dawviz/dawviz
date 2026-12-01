// Tuỳ chọn giao diện lưu theo trình duyệt (không vào preset video). Đọc một lần, ghi lại mỗi khi đổi.
import { VIDEO_STYLES } from './videoScenes.ts';
import { useEffect, useState } from 'react';
import { loadPref, savePref } from './prefs.ts';

export function usePref<T extends object>(name: string, fallback: T, sanitize: (raw: Partial<T>) => T = (r) => ({ ...fallback, ...r })): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => sanitize(loadPref<Partial<T>>(name, {})));
  useEffect(() => savePref(name, v), [name, v]);
  return [v, setV];
}

export type UiMode = 'basic' | 'advanced';
/** Tuỳ chọn bố cục T-70: chế độ (REQ-UI-13, mặc định Cơ bản cho người dùng chính), mục đang mở "Thêm tuỳ chọn",
 *  khung bản in thử quanh sân khấu (UI-DIRECTION 5.3, mặc định bật) và phong cách video đã chọn gần nhất. */
export interface UiPrefs { mode: UiMode; more: Record<string, boolean>; proofFrame: boolean; videoStyle: string;
  /** Thẻ Chỉnh sửa: giữ cỡ khung khi kéo rộng bảng thuộc tính (mặc định bật). */
  holdStage: boolean;
  /** Thẻ Chỉnh sửa: giữ cỡ khung khi kéo cao Timeline và bảng keyframe; vùng giữa cuộn dọc (mặc định tắt: khung co nhỏ như trước). */
  holdStageTimeline: boolean;
  /** Đã trả lời hộp chọn chế độ lần đầu (REQ-UI-13) hoặc đã tự đổi chế độ: không hỏi lại. */
  modeChosen: boolean }
export const DEFAULT_UI: UiPrefs = { mode: 'basic', more: {}, proofFrame: true, videoStyle: 'paper', holdStage: true, holdStageTimeline: false, modeChosen: false }; // D-51: Paper là phong cách mặc định khi mở tệp
export function sanitizeUi(r: Partial<UiPrefs>): UiPrefs {
  return {
    mode: r.mode === 'advanced' ? 'advanced' : 'basic',
    more: r.more && typeof r.more === 'object' ? Object.fromEntries(Object.entries(r.more).filter(([, b]) => b === true)) : {},
    proofFrame: r.proofFrame !== false,
    holdStage: r.holdStage !== false,
    holdStageTimeline: r.holdStageTimeline === true,
    videoStyle: typeof r.videoStyle === 'string' && VIDEO_STYLES.includes(r.videoStyle) ? r.videoStyle : DEFAULT_UI.videoStyle,
    // Tuỳ chọn lưu trước T-60 (có `mode` mà chưa có cờ): người đã dùng app, không hỏi lại.
    modeChosen: typeof r.modeChosen === 'boolean' ? r.modeChosen : r.mode !== undefined,
  };
}
