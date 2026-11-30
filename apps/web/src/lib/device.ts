// Phát hiện thiết bị chưa được hỗ trợ (điện thoại, máy tính bảng) để hiện thẻ cảnh báo vàng. Phần thuần: tín hiệu đưa vào, không đọc `window` ở đây.
// Ứng dụng vẫn mở được; thẻ chỉ báo trước vì giao diện làm cho máy tính và xuất video trên thiết bị cầm tay có thể lỗi hoặc lệch tiếng-hình (hướng dẫn README).

export interface DeviceSignals { userAgent: string; maxTouchPoints: number; coarsePointer: boolean; width: number }

const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|Silk|Opera Mini/i;
/** Màn hình cảm ứng hẹp hơn mức này (px) mà không khai báo UA di động (ví dụ trình mô phỏng chỉ đổi cỡ) vẫn coi là thiết bị cầm tay. */
export const HANDHELD_MAX_WIDTH = 900;

export function isUnsupportedDevice(s: DeviceSignals): boolean {
  if (MOBILE_UA.test(s.userAgent)) return true;
  // iPadOS gửi UA của Mac: phân biệt bằng số điểm chạm.
  if (/Macintosh/.test(s.userAgent) && s.maxTouchPoints > 1) return true;
  return s.coarsePointer && s.width < HANDHELD_MAX_WIDTH;
}

export function readDeviceSignals(): DeviceSignals {
  const nav = typeof navigator === 'undefined' ? null : navigator;
  return {
    userAgent: nav?.userAgent ?? '', maxTouchPoints: nav?.maxTouchPoints ?? 0,
    coarsePointer: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches,
    width: typeof innerWidth === 'number' ? innerWidth : 1280,
  };
}
