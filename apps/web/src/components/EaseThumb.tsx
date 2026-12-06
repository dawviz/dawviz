// Hình thu nhỏ 24 px của một easing (đường cong thật theo hàm Render Core, màu chữ, không màu nhấn): dùng ở Thư viện easing của Graph Editor
// và ở ô chọn đường cong của Animation Inspector (EaseSelect).
import type { EaseSpec } from '@dawviz/render-core';
import { easeSamples } from '../lib/easeCurve.ts';

export function EaseThumb({ ease }: { ease: EaseSpec | undefined }) {
  const pts = easeSamples(ease, 24);
  let lo = 0, hi = 1; for (const [, y] of pts) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const d = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${(2 + x * 24).toFixed(1)} ${(26 - ((y - lo) / (hi - lo)) * 24).toFixed(1)}`).join('');
  return <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0 rounded border border-line bg-page" aria-hidden data-testid="ease-thumb"><path d={d} className="fill-none stroke-fg" strokeWidth={1.5} /></svg>;
}
