// Bề rộng (px) của một phần tử, cập nhật khi đổi cỡ. Dùng để chuyển thanh công cụ sang dạng gọn khi chỗ hẹp (container query bằng JS, vì cần đổi cả cấu trúc, không chỉ kiểu).
import { useLayoutEffect, useState, type RefObject } from 'react';

/** `key`: đổi khi phần tử được gắn hoặc tháo (ví dụ khối chỉ dựng khi đã có dự án), để đo lại. */
export function useElementWidth(ref: RefObject<HTMLElement>, key: unknown = null, fallback = 9999): number {
  const [w, setW] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => { const n = el.clientWidth; if (n > 0) setW(n); };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [ref, key]);
  return w;
}
