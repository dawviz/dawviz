// Gắn nhạc nhanh (T-137, D-74, WIDGET-REVAMP §4.3): mỗi công thức sinh một hoạt hình (binding hoặc biểu thức) cho MỘT ô số/màu, rồi người dùng
// chỉnh như hoạt hình thường ở Timeline. Hàm thuần: cùng widget + ô + công thức → cùng dữ liệu.
import type { Animation, WidgetSpec } from '@dawviz/render-core';
import { newBinding, staticValue, type AnimField } from './animateFields.ts';

export const QUICK_RECIPES = ['progress', 'beat', 'hit', 'level', 'bass', 'wobble', 'colorBeat', 'colorBar'] as const;
export type QuickRecipe = (typeof QUICK_RECIPES)[number];
const NUM: readonly QuickRecipe[] = ['progress', 'beat', 'hit', 'level', 'bass', 'wobble'];
const COLOR: readonly QuickRecipe[] = ['hit', 'level', 'bass', 'colorBeat', 'colorBar'];
/** Công thức dùng được cho một ô: số hoặc màu (bật/tắt, lựa chọn, chữ không có). */
export const recipesFor = (f: Pick<AnimField, 'kind'>): readonly QuickRecipe[] => (f.kind === 'number' ? NUM : f.kind === 'color' ? COLOR : []);
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Hoạt hình của một công thức cho ô `f` của widget `w`; null nếu công thức không hợp với ô. */
export function quickAnimation(w: Pick<WidgetSpec, 'layout' | 'properties'>, f: AnimField, recipe: QuickRecipe): Animation | null {
  if (!recipesFor(f).includes(recipe)) return null;
  const [lo, hi] = f.range ?? [f.min, f.max];
  switch (recipe) {
    // Chạy theo tiến độ bài: từ đầu tới cuối thang hay dùng của ô (Cắt nét · Cuối 0 → 1 là thanh/vòng tiến độ).
    case 'progress': return { bind: 'progress', from: [0, 1], to: [r3(lo), r3(hi)] };
    // Đập theo phách: phóng lên 20% đầu mỗi phách rồi lắng xuống.
    case 'beat': return { expr: 'value * (1 + 0.2 * ease(1 - beat.phase, "easeOutCubic"))' };
    case 'hit': return newBinding(w, f, 'note.hit');
    case 'level': return newBinding(w, f, 'audio.level');
    case 'bass': return newBinding(w, f, 'audio.bass');
    // Lắc lư theo giây: dao động hình sin chu kỳ 2 giây, biên độ 10% thang của ô.
    case 'wobble': return { expr: `value + oscillate(0.5, ${r3((hi - lo) * 0.1)})` };
    // Đổi màu theo phách / ô nhịp: bốn màu quay quanh vòng sắc từ màu hiện tại (biến `value` của biểu thức là số, nên ghi màu thẳng vào; sửa danh sách trong biểu thức).
    case 'colorBeat': case 'colorBar': {
      const idx = recipe === 'colorBeat' ? 'beat.index' : 'bar.index', c = String(staticValue(w, f.path)).slice(0, 7) || '#ffffff';
      return { expr: `pick(${idx}, ${c}, hue(${c}, 90), hue(${c}, 180), hue(${c}, 270))` };
    }
  }
}
/** Giá trị tĩnh hiện tại (để kiểm và hiển thị). */
export const currentValue = staticValue;
