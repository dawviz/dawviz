// T-30: tắt riêng biểu thức lỗi, CHỈ TRONG PHIÊN (không sửa tài liệu/preset). Render Core không ném khi biểu thức lỗi: nó dùng giá trị tĩnh của thuộc tính và
// báo qua `derived.onExprIssue` ({widgetId, path, code}). Ở đây ghi các báo đó lại; mỗi biểu thức đã báo bị gỡ khỏi `animate` của scene dùng để VẼ
// (Xem trước, Editor và Xuất cùng dùng một hàm này), nên Preview và Export ra cùng giá trị tĩnh, tất định, không phụ thuộc lúc nào lỗi xảy ra.
// Sửa lại chính biểu thức đó (chuỗi khác) thì tự bật lại; "Bật lại" trên thẻ báo xoá cả danh sách. Không nằm trong Render Core: danh sách là trạng thái phiên.
import { flattenScene, isExpr, type ExprIssue, type SceneDocument, type WidgetSpec } from '@dawviz/render-core';

/** Một biểu thức đã tắt: `expr` là chuỗi lúc bị tắt (đổi chuỗi thì không còn khớp = bật lại). */
export interface DisabledExpr { widgetId: string; path: string; code: string; expr: string }
export type DisabledExprs = ReadonlyMap<string, DisabledExpr>;
export const NO_DISABLED: DisabledExprs = new Map();
/** Khoá theo id đã trải phẳng của gốc (id lớp COMP lồng nhau nối bằng COMP_SEP), đúng như `derived.onExprIssue` báo. */
export const exprKey = (widgetId: string, path: string): string => `${widgetId}\n${path}`;

const exprOf = (w: WidgetSpec | undefined, path: string): string | undefined => { const a = w?.animate?.[path]; return a && isExpr(a) ? a.expr : undefined; };

/** Ghi các báo lỗi mới (id theo scene gốc đã trải phẳng). Chỉ nhận biểu thức còn có trong scene; không có gì mới thì trả đúng `prev` (không render lại). */
export function recordExprIssues(prev: DisabledExprs, issues: readonly ExprIssue[], scene: SceneDocument): DisabledExprs {
  if (!issues.length) return prev;
  const byId = new Map(flattenScene(scene).widgets.map((w) => [w.id, w]));
  let next: Map<string, DisabledExpr> | null = null;
  for (const i of issues) {
    const expr = exprOf(byId.get(i.widgetId), i.path), key = exprKey(i.widgetId, i.path);
    if (expr === undefined || prev.get(key)?.expr === expr || next?.get(key)?.expr === expr) continue;
    (next ??= new Map(prev)).set(key, { widgetId: i.widgetId, path: i.path, code: i.code, expr });
  }
  return next ?? prev;
}

/** Phần danh sách còn hiệu lực với scene hiện tại (biểu thức còn đó và chưa bị sửa). */
export function liveDisabled(disabled: DisabledExprs, scene: SceneDocument): DisabledExprs {
  if (!disabled.size) return disabled;
  const byId = new Map(flattenScene(scene).widgets.map((w) => [w.id, w]));
  const kept = [...disabled].filter(([, d]) => exprOf(byId.get(d.widgetId), d.path) === d.expr);
  return kept.length === disabled.size ? disabled : kept.length ? new Map(kept) : NO_DISABLED;
}

/**
 * Scene để VẼ: biểu thức đã tắt bị gỡ khỏi `animate` nên thuộc tính lấy giá trị tĩnh (đúng như Render Core làm khi biểu thức lỗi).
 * `prefix`: Editor vẽ khung nhìn của một precomp, id trong đó không có tiền tố của đường dẫn comp. Không có gì để gỡ thì trả đúng `scene`.
 * Có gì để gỡ thì trả scene đã trải phẳng (Render Core trải phẳng lại không đổi gì).
 */
export function withoutDisabledExprs(scene: SceneDocument, disabled: DisabledExprs, prefix = ''): SceneDocument {
  if (!disabled.size) return scene;
  const flat = flattenScene(scene);
  let changed = false;
  const widgets = flat.widgets.map((w) => {
    if (!w.animate) return w;
    let animate: Record<string, NonNullable<WidgetSpec['animate']>[string]> | null = null;
    for (const path of Object.keys(w.animate)) {
      const d = disabled.get(exprKey(prefix + w.id, path));
      if (d && exprOf(w, path) === d.expr) { animate ??= { ...w.animate }; delete animate[path]; }
    }
    if (!animate) return w;
    changed = true;
    const { animate: _drop, ...rest } = w; void _drop;
    return Object.keys(animate).length ? { ...rest, animate } : rest;
  });
  return changed ? { ...flat, widgets } : scene;
}
