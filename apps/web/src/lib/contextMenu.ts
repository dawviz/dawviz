// Menu chuột phải cho lớp (T-138): hai phép nhận biết thuần, dùng chung cho Timeline lớp và khung video.
import { isMac } from './undoKeys.ts';

/** macOS: Ctrl + nút trái là bấm phải (mở menu), không phải thao tác chọn. ⌘ mới là bật/tắt vùng chọn. */
export const isContextClick = (e: { button?: number; ctrlKey?: boolean }, mac = isMac()): boolean => mac && (e.button ?? 0) === 0 && !!e.ctrlKey;
/** Phím Menu hoặc Shift+F10 (trên macOS trình duyệt không tự phát `contextmenu` cho hai phím này). */
export const isMenuKey = (e: { key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }): boolean =>
  !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey));
