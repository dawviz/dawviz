// Bố cục panel đổi cỡ (UI-DIRECTION 5.3, DESIGN.md "Panel đổi cỡ"). Thẻ Dựng (T-169, D-86 mục 7; profile 'build'): cột Phong cách video bên trái (`layers`), cột Thuộc tính bên phải (`props`),
// panel Timeline ở đáy (`timeline`) và cột cây (cột lớp / cây thuộc tính) trong Timeline (`tree`). Mỗi chế độ (Cơ bản/Nâng cao) có bố cục riêng; mặc định Cơ bản đóng Timeline, Nâng cao mở.
// Logic thuần: giới hạn, kẹp theo cỡ cửa sổ, đọc lại dữ liệu đã lưu. Không DOM; test ở panelLayout.test.ts.

export type PanelId = 'layers' | 'props' | 'timeline' | 'tree';
export type CollapsibleId = 'layers' | 'props' | 'timeline';
export interface PanelLayout {
  /** Cỡ (px) khi mở: bề rộng của layers/props/tree, chiều cao của timeline. */
  size: Record<PanelId, number>;
  /** Thu gọn. `timeline` chưa có giá trị = mở (D-69: cột lớp nằm trong Timeline). */
  collapsed: { layers: boolean; props: boolean; timeline?: boolean };
}

export const PANEL_LIMITS: Readonly<Record<PanelId, readonly [number, number]>> = {
  layers: [160, 400], props: [272, 560], timeline: [140, 2000], tree: [248, 480],
};
export const DEFAULT_LAYOUT: PanelLayout = { size: { layers: 240, props: 336, timeline: 220, tree: 300 }, collapsed: { layers: false, props: false } };
/** Cỡ mặc định và giới hạn. Cột trái là Phong cách video (ảnh thu nhỏ co theo bề rộng; 240 px: Datamatics FIRST VIEWPORT), cột phải là Thuộc tính. */
export interface Profile { defaults: Record<PanelId, number>; limits: Readonly<Record<PanelId, readonly [number, number]>> }
export const PROFILES: Readonly<Record<'build', Profile>> = {
  build: { defaults: DEFAULT_LAYOUT.size, limits: { ...PANEL_LIMITS, layers: [200, 320] } },
};
/** Cỡ khi thu gọn: dải dọc chứa nút mở (cột) và thanh tiêu đề (timeline). */
export const RAIL = 36, TIMELINE_BAR = 36;
/** Sân khấu luôn còn tối thiểu chừng này (px) để khung preview không bị bóp mất. Chiều cao: Timeline kéo lên được tới khi sân khấu còn chừng này (D-69). */
export const STAGE_MIN = { width: 360, height: 180 } as const;

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.round(Math.min(hi, Math.max(lo, v)));
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Đọc bố cục đã lưu; trường thiếu hoặc sai lấy mặc định, số ngoài giới hạn bị kẹp. `timelineOpen`: mặc định của Timeline khi chưa lưu (Cơ bản đóng, Nâng cao mở). */
export function parseLayout(raw: unknown, pf: Profile = PROFILES.build, timelineOpen?: boolean): PanelLayout {
  const o = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const s = o.size && typeof o.size === 'object' ? o.size as Record<string, unknown> : {};
  const c = o.collapsed && typeof o.collapsed === 'object' ? o.collapsed as Record<string, unknown> : {};
  const size = Object.fromEntries((Object.keys(PANEL_LIMITS) as PanelId[]).map((k) => [k, num(s[k]) ? clamp(s[k] as number, pf.limits[k]) : pf.defaults[k]])) as Record<PanelId, number>;
  return {
    size,
    collapsed: { layers: c.layers === true, props: c.props === true, ...(typeof c.timeline === 'boolean' ? { timeline: c.timeline } : timelineOpen === undefined ? {} : { timeline: !timelineOpen }) },
  };
}

/** Đặt cỡ một panel (kẹp trong giới hạn của nó). */
export const setSize = (l: PanelLayout, id: PanelId, v: number, pf: Profile = PROFILES.build): PanelLayout => ({ ...l, size: { ...l.size, [id]: clamp(v, pf.limits[id]) } });
export const toggle = (l: PanelLayout, id: CollapsibleId, open: boolean): PanelLayout => ({ ...l, collapsed: { ...l.collapsed, [id]: !open } });
export const resetSize = (l: PanelLayout, id: PanelId, pf: Profile = PROFILES.build): PanelLayout => setSize(l, id, pf.defaults[id], pf);

/** Phần chiều rộng/cao (px) cộng thêm cho phép tính cỡ khung để khung giữ nguyên khi kéo bảng to hơn mặc định (vùng giữa cuộn thay vì thu nhỏ khung).
 *  Mỗi bảng bật/tắt độc lập; bảng thu gọn hoặc nhỏ hơn mặc định thì không cộng (khung vẫn có thể lớn hơn theo chỗ trống). */
export function stageReserve(r: Pick<Resolved, 'props' | 'timeline'>, hold: { props: boolean; timeline: boolean }, base: PanelLayout['size'] = DEFAULT_LAYOUT.size): { w: number; h: number } {
  return { w: hold.props ? Math.max(0, r.props - base.props) : 0, h: hold.timeline ? Math.max(0, r.timeline - base.timeline) : 0 };
}

export interface Resolved { layers: number; props: number; timeline: number; tree: number; open: Record<CollapsibleId, boolean> }
/**
 * Cỡ thật để vẽ trong khung `view` (px): panel thu gọn còn dải RAIL/TIMELINE_BAR; nếu cửa sổ hẹp tới mức sân khấu dưới STAGE_MIN thì
 * hai cột bị thu bớt (cột lớn hơn chịu trước, không xuống dưới giới hạn dưới), timeline thấp bớt. Không ghi đè cỡ người dùng đã lưu.
 */
export function resolveLayout(l: PanelLayout, view: { width: number; height: number }, _advanced: boolean, pf: Profile = PROFILES.build): Resolved {
  // Timeline chưa chọn = mở (cột lớp: thêm, chọn, ẩn, khoá lớp nằm trong đó); mặc định theo chế độ do parseLayout đặt.
  const open = { layers: !l.collapsed.layers, props: !l.collapsed.props, timeline: l.collapsed.timeline !== true };
  let layers = open.layers ? l.size.layers : RAIL, props = open.props ? l.size.props : RAIL;
  let over = layers + props + STAGE_MIN.width - view.width;
  for (const k of (props >= layers ? ['props', 'layers'] : ['layers', 'props']) as ('props' | 'layers')[]) {
    if (over <= 0 || !open[k]) continue;
    const cur = k === 'props' ? props : layers, give = Math.min(over, cur - pf.limits[k][0]);
    if (k === 'props') props -= give; else layers -= give;
    over -= give;
  }
  const maxT = Math.max(pf.limits.timeline[0], view.height - STAGE_MIN.height);
  const timeline = open.timeline ? Math.min(l.size.timeline, maxT) : TIMELINE_BAR;
  return { layers, props, timeline, tree: l.size.tree, open };
}
