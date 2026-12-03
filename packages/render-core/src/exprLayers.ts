// `layer.<lớp>.<thuộc tính>` trong biểu thức (T-29, EXPRESSIONS §3.2): đọc vị trí/cỡ/xoay/độ đục/tỉ lệ HIỆN TẠI (đã animate) của widget khác, chỉ đọc.
// <lớp> là id của widget hoặc tên lớp, viết thành tên hợp lệ (layerKey: bỏ dấu, ký tự lạ → "_"). Tra trong cùng comp với widget đang tính (id đã trải
// phẳng có cùng tiền tố COMP_SEP). Chống vòng phụ thuộc: dựng đồ thị "widget → widget nó đọc" từ mọi biểu thức của scene, tìm thành phần liên thông
// mạnh (Tarjan); tham chiếu nằm TRONG một vòng (kể cả tự đọc chính mình) nhận giá trị tĩnh của lớp kia và bị báo ERR_EXPR_CYCLE. Phần còn lại là đồ thị
// không chu trình nên tính đệ quy an toàn, kết quả không phụ thuộc thứ tự vẽ: tất định.
import { lex } from '@dawviz/expr';
import { isExpr, parseLayerVar, type BindCtx, type LayerProp } from './animation.ts';
import { COMP_SEP } from './comp.ts';
import type { WidgetLayout, WidgetSpec } from './scene.ts';

/** Tên lớp/id → phần `<lớp>` dùng được trong biểu thức: bỏ dấu, ký tự không phải chữ/số/_ thành "_", đầu là số thì thêm "_". Rỗng → "". */
export function layerKey(s: string): string {
  let k = s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
  if (k && !/^[A-Za-z_]/.test(k)) k = `_${k}`;
  return k;
}
/** Các tham chiếu `layer.*` trong một biểu thức (bỏ qua đoạn sai cú pháp). */
export function layerRefs(src: string): { key: string; prop: LayerProp; pos: number }[] {
  const out: { key: string; prop: LayerProp; pos: number }[] = [];
  for (const s of lex(src)) if (s.kind === 'name') { const r = parseLayerVar(s.text); if (r) out.push({ ...r, pos: s.start }); }
  return out;
}
const prefixOf = (id: string) => id.slice(0, id.lastIndexOf(COMP_SEP) + 1);

interface Info { comps: Map<string, { byId: Map<string, WidgetSpec>; byName: Map<string, WidgetSpec> }>; scc: Map<string, number> | null; self: Set<string> | null }
const infoCache = new WeakMap<readonly WidgetSpec[], Info>();
function infoOf(widgets: readonly WidgetSpec[]): Info {
  let info = infoCache.get(widgets);
  if (info) return info;
  const comps: Info['comps'] = new Map();
  for (const w of widgets) {
    const pre = prefixOf(w.id);
    let c = comps.get(pre); if (!c) comps.set(pre, c = { byId: new Map(), byName: new Map() });
    const k = layerKey(w.id.slice(pre.length)); if (k && !c.byId.has(k)) c.byId.set(k, w);
    const n = w.name ? layerKey(w.name).toLowerCase() : ''; if (n && !c.byName.has(n)) c.byName.set(n, w);
  }
  info = { comps, scc: null, self: null };
  infoCache.set(widgets, info);
  return info;
}
/** Widget mà `layer.<key>` trỏ tới, nhìn từ widget `fromId` (cùng comp): id trước, rồi tên lớp (không phân biệt hoa/thường). */
export function findLayer(widgets: readonly WidgetSpec[], fromId: string, key: string): WidgetSpec | undefined {
  const c = infoOf(widgets).comps.get(prefixOf(fromId));
  return c?.byId.get(key) ?? c?.byName.get(key.toLowerCase());
}
/** Đồ thị phụ thuộc: id widget → id các widget mà biểu thức của nó đọc qua `layer.*`. */
export function layerDeps(widgets: readonly WidgetSpec[]): Map<string, Set<string>> {
  const deps = new Map<string, Set<string>>();
  for (const w of widgets) {
    if (!w.animate) continue;
    for (const a of Object.values(w.animate)) {
      if (!isExpr(a) || !a.expr.includes('layer.')) continue;
      for (const r of layerRefs(a.expr)) { const t = findLayer(widgets, w.id, r.key); if (t) { let s = deps.get(w.id); if (!s) deps.set(w.id, s = new Set()); s.add(t.id); } }
    }
  }
  return deps;
}
/** Thành phần liên thông mạnh (Tarjan, lặp không đệ quy) của đồ thị phụ thuộc; `self` = widget tự đọc chính mình. */
function sccOf(deps: Map<string, Set<string>>): { scc: Map<string, number>; self: Set<string> } {
  const index = new Map<string, number>(), low = new Map<string, number>(), on = new Set<string>(), stack: string[] = [], scc = new Map<string, number>(), self = new Set<string>();
  let n = 0, comp = 0;
  for (const [v, s] of deps) if (s.has(v)) self.add(v);
  for (const root of deps.keys()) {
    if (index.has(root)) continue;
    const work: { v: string; it: Iterator<string> }[] = [{ v: root, it: (deps.get(root) ?? new Set<string>()).values() }];
    index.set(root, n); low.set(root, n); n++; stack.push(root); on.add(root);
    while (work.length) {
      const top = work[work.length - 1], nx = top.it.next();
      if (!nx.done) {
        const w = nx.value;
        if (!index.has(w)) { index.set(w, n); low.set(w, n); n++; stack.push(w); on.add(w); work.push({ v: w, it: (deps.get(w) ?? new Set<string>()).values() }); }
        else if (on.has(w)) low.set(top.v, Math.min(low.get(top.v)!, index.get(w)!));
        continue;
      }
      work.pop();
      if (work.length) { const up = work[work.length - 1].v; low.set(up, Math.min(low.get(up)!, low.get(top.v)!)); }
      if (low.get(top.v) === index.get(top.v)) { let x: string; do { x = stack.pop()!; on.delete(x); scc.set(x, comp); } while (x !== top.v); comp++; }
    }
  }
  return { scc, self };
}
/** Tham chiếu fromId → toId có nằm trong một vòng phụ thuộc không (cùng thành phần liên thông mạnh, hoặc tự đọc chính mình). */
export function isCyclicRef(widgets: readonly WidgetSpec[], fromId: string, toId: string): boolean {
  const info = infoOf(widgets);
  if (!info.scc) { const r = sccOf(layerDeps(widgets)); info.scc = r.scc; info.self = r.self; }
  if (fromId === toId) return true;
  const a = info.scc.get(fromId), b = info.scc.get(toId);
  return a !== undefined && a === b;
}
/** Id các widget có biểu thức nằm trong vòng phụ thuộc `layer.*` (để trình soạn cảnh báo). */
export function layerCycleIds(widgets: readonly WidgetSpec[]): Set<string> {
  const deps = layerDeps(widgets), { scc, self } = sccOf(deps), size = new Map<number, number>();
  for (const c of scc.values()) size.set(c, (size.get(c) ?? 0) + 1);
  return new Set([...deps.keys()].filter((id) => self.has(id) || (size.get(scc.get(id)!) ?? 0) > 1));
}

const propOf = (l: WidgetLayout, opacity: number, scale: number, p: LayerProp): number =>
  p === 'opacity' ? opacity : p === 'scale' ? scale * 100 : l[p];
export type LayerResolve = (w: WidgetSpec) => { widget: WidgetSpec; opacity: number; scale: number };
/**
 * Bộ đọc `layer.*` cho BindCtx: `resolve` trả hoạt hình đã tính của một widget trong khung này (người gọi đệm, vd. ownOf của layoutFrame).
 * Tham chiếu trong vòng (hoặc đang tính dở, phòng hờ) → giá trị tĩnh + `cycle`.
 */
export function makeLayerLookup(widgets: readonly WidgetSpec[], resolve: LayerResolve): NonNullable<BindCtx['layer']> {
  const busy = new Set<string>();
  return (from, key, prop) => {
    const target = findLayer(widgets, from.id, key);
    if (!target) return undefined;
    if (busy.has(target.id) || isCyclicRef(widgets, from.id, target.id)) return { value: propOf(target.layout, 1, 1, prop), cycle: true };
    busy.add(target.id);
    try { const r = resolve(target); return { value: propOf(r.widget.layout, r.opacity, r.scale, prop) }; } finally { busy.delete(target.id); }
  };
}
