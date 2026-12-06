// Các dòng của Timeline (DESIGN.md "Timeline"): một dòng có thể gắn nhiều đường dẫn hoạt hình (Vị trí = layout.x + layout.y, như After Effects),
// keyframe cùng thời điểm của các đường dẫn đó hiện thành MỘT hình thoi. Nhóm "Biến đổi": Vị trí, Tỉ lệ, Xoay, Độ đục; Rộng/Cao chỉ hiện
// khi đã animate (preset cũ). Nhóm "Thuộc tính widget": mỗi thuộc tính số/màu một dòng. Không DOM; test ở timelineRows.test.ts.
import type { I18n } from '@dawviz/i18n';
import { isElPath, type Animation, type WidgetType } from '@dawviz/render-core';
import { animFields, elField, elLabel, type AnimField } from './animateFields.ts';
import { WIDGET_SECTIONS, sectionOf } from './widgetFields.ts';
import { SAME_TIME, keyRef } from './timeline.ts';

/** `transform` hoặc `props.<nhóm>` (nhóm thuộc tính widget, xem `propGroup`). */
export type GroupId = string;
export interface RowDef {
  /** Khoá ổn định của dòng (vùng chọn `sel.row` lưu khoá này). Dòng một đường dẫn: chính đường dẫn đó. */
  id: string;
  group: GroupId;
  /** Khoá i18n của nhãn dòng (ngắn). */
  labelKey: string;
  paths: string[];
  fields: AnimField[];
  /** Dòng của khoá phần tử `el:` (D-66). */
  el?: boolean;
}

const TRANSFORM: { id: string; labelKey: string; paths: string[]; legacy?: boolean }[] = [
  { id: 'position', labelKey: 'web.timeline.row.position', paths: ['layout.x', 'layout.y'] },
  { id: 'scale', labelKey: 'web.timeline.row.scale', paths: ['scale'] },
  { id: 'layout.rotation', labelKey: 'web.timeline.row.rotation', paths: ['layout.rotation'] },
  { id: 'opacity', labelKey: 'web.timeline.row.opacity', paths: ['opacity'] },
  { id: 'layout.width', labelKey: 'web.timeline.row.width', paths: ['layout.width'], legacy: true },
  { id: 'layout.height', labelKey: 'web.timeline.row.height', paths: ['layout.height'], legacy: true },
];
/** Nhóm thuộc tính widget theo thứ tự hiện trong Timeline (kiểu nhóm thả xuống của After Effects). */
export const PROP_GROUPS = ['playhead', 'keyboard', 'grid', 'notes', 'glow', 'colour', 'frame', 'timing', 'animator', 'text', 'general', 'clone'] as const;
export type PropGroup = typeof PROP_GROUPS[number];
/** Nhóm của một đường dẫn thuộc tính: theo tiền tố (keyboard.*, grid.*, animator.*…) rồi theo từ khoá ở tên cuối (glow, color, alpha, sec/ms…). */
export function propGroup(path: string): PropGroup {
  const seg = path.split('.'), last = seg[seg.length - 1], head = seg[0];
  if (head === 'keyboard') return 'keyboard';
  if (head === 'grid') return 'grid';
  if (head === 'animator') return 'animator';
  if (head === 'clone' || head === 'echo') return 'clone'; // nhân bản và vệt (0.17.0)
  if (/^playhead/i.test(last)) return 'playhead';
  if (/glow|aura/i.test(last)) return 'glow';
  if (head === 'noteStyle') return /opacity|colo/i.test(last) ? 'colour' : 'notes';
  if (/^frame/i.test(last)) return 'frame';
  if (/colo|alpha|opacity|fill|gradient|ink/i.test(last)) return 'colour';
  if (/template|text|title|label|format|lines|artist|name|unrecognized|separator/i.test(last) || head === 'lines' || head === 'time' || head === 'beat') return 'text';
  if (/sec|ms$|ms[A-Z]|attack|release|decay|fade|speed|life|window|fps|stagger|duration/i.test(last)) return 'timing';
  return 'general';
}
const IN_TRANSFORM = new Set(TRANSFORM.flatMap((r) => r.paths));

/** Dòng của một loại widget theo thứ tự hiện; `animate` để quyết định có hiện dòng Rộng/Cao (chỉ khi đã animate). `has`: lớp có nhân bản/vệt
 *  (0.17.0) thì mới có dòng `clone.*`/`echo.*` (hoặc khi đường dẫn đó đã animate), để Timeline của lớp thường không dài thêm. */
export function timelineRows(type: WidgetType, animate: Readonly<Record<string, Animation>> = {}, has: { clone?: unknown; echo?: unknown } = {}): RowDef[] {
  const fields = animFields(type).filter((f) => animate[f.path] || !(f.path.startsWith('clone.') ? !has.clone : f.path.startsWith('echo.') ? !has.echo : false)), by = new Map(fields.map((f) => [f.path, f]));
  const out: RowDef[] = [];
  for (const r of TRANSFORM) {
    if (!r.paths.every((p) => by.has(p))) continue;
    if (r.legacy && !r.paths.some((p) => animate[p])) continue;
    out.push({ id: r.id, group: 'transform', labelKey: r.labelKey, paths: r.paths, fields: r.paths.map((p) => by.get(p)!) });
  }
  // Nhóm: theo khai báo nhóm của mục Thiết lập (D-71) nếu có, không thì đoán theo đường dẫn. Thứ tự nhóm: như mục Thiết lập, rồi PROP_GROUPS.
  const props = fields.filter((f) => !IN_TRANSFORM.has(f.path)).map((f) => ({ f, g: sectionOf(type, f.path) ?? propGroup(f.path) }));
  const order = groupOrder(type);
  props.sort((a, b) => order.indexOf(a.g) - order.indexOf(b.g));
  for (const { f, g } of props) out.push({ id: f.path, group: `props.${g}`, labelKey: f.labelKey, paths: [f.path], fields: [f] });
  // Phần tử bên trong widget (D-66): mỗi khoá el: đã có một dòng trong nhóm "Phần tử", theo thứ tự trong animate.
  for (const p of Object.keys(animate)) {
    if (!isElPath(p)) continue;
    const f = elField(p); if (!f) continue;
    out.push({ id: p, group: 'elements', labelKey: '', paths: [p], fields: [f], el: true });
  }
  return out;
}
/** Nhãn của dòng: khoá phần tử dựng từ bộ chọn ("Cột 3–8 · Màu"), dòng khác theo khoá i18n (thiếu thì id). */
export const rowLabel = (i18n: Pick<I18n, 'has' | 't'>, r: RowDef): string => (r.el ? elLabel(i18n, r.id) : i18n.has(r.labelKey) ? i18n.t(r.labelKey) : r.id);
/** Thứ tự nhóm thuộc tính của loại widget: nhóm của mục Thiết lập trước (D-71), rồi các nhóm đoán theo đường dẫn. */
export function groupOrder(type: WidgetType): string[] {
  const own = (WIDGET_SECTIONS[type] ?? []).map((s) => s.id);
  return [...own, ...PROP_GROUPS.filter((g) => !own.includes(g))];
}
/** Khoá i18n của tên nhóm: tên nhóm của mục Thiết lập (`web.ws.sec.*`) nếu có, không thì tên nhóm của Timeline. */
export const groupLabelKey = (id: string, has: (k: string) => boolean): string => {
  const g = id.startsWith('props.') ? id.slice(6) : id;
  return id === 'transform' ? 'web.timeline.group.transform' : id === 'elements' ? 'web.timeline.group.elements' : has(`web.ws.sec.${g}`) ? `web.ws.sec.${g}` : `web.timeline.group.${g}`;
};
/** Dòng chứa đường dẫn `path` (vd. layout.y → dòng Vị trí). */
export const rowOfPath = (rows: readonly RowDef[], path: string): RowDef | undefined => rows.find((r) => r.paths.includes(path));

export interface VKey {
  /** Thời điểm (giây) của hình thoi. */
  t: number;
  /** Keyframe thật gộp vào hình thoi này (`đường dẫn#chỉ số`). */
  refs: string[];
}
/** Gộp keyframe của các đường dẫn trong một dòng thành hình thoi: keyframe cách nhau ≤ SAME_TIME là một hình thoi. */
export function rowKeys(row: RowDef, times: ReadonlyMap<string, readonly number[]>): VKey[] {
  const all: { t: number; ref: string }[] = [];
  for (const p of row.paths) (times.get(p) ?? []).forEach((t, i) => { if (Number.isFinite(t)) all.push({ t, ref: keyRef(p, i) }); });
  all.sort((a, b) => a.t - b.t);
  const out: VKey[] = [];
  for (const k of all) {
    const last = out[out.length - 1];
    if (last && k.t - last.t <= SAME_TIME && !last.refs.some((r) => r.split('#')[0] === k.ref.split('#')[0])) last.refs.push(k.ref);
    else out.push({ t: k.t, refs: [k.ref] });
  }
  return out;
}

/** Số hình thoi người dùng thấy trong tập keyframe đang chọn (x+y cùng thời điểm của dòng Vị trí chỉ tính một). */
export function visibleKeyCount(rows: readonly RowDef[], picked: readonly { path: string; t: number }[]): number {
  let n = 0;
  for (const row of rows) {
    const times = new Map<string, number[]>();
    for (const p of picked) if (row.paths.includes(p.path)) (times.get(p.path) ?? times.set(p.path, []).get(p.path)!).push(p.t);
    for (const ts of times.values()) ts.sort((a, b) => a - b);
    if (times.size) n += rowKeys(row, times).length;
  }
  return n;
}
