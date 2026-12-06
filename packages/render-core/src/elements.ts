// Bước áp hoạt hình phần tử (D-66, T-22 bản 1.1): sau `renderer.layout`, mỗi khoá `el:` của widget đổi các primitive mang thẻ phần tử khớp bộ chọn.
// Chỉ thuộc tính vẽ: màu, độ đục (nhân thêm), dời, tỉ lệ và xoay quanh tâm hộp bao của phần tử. Giá trị kẹp như bộ kiểm; NaN/∞ bị bỏ qua.
// Các khoá áp lần lượt theo thứ tự trong `animate`. Widget không có khoá `el:` không đi qua đây (chuỗi lệnh vẽ giữ nguyên).
// Thuần và tất định: hàm của (primitive, widget, t, dữ liệu nhạc); thứ tự ngẫu nhiên của stagger theo băm seed.
import { MAX_SCALE, elementValue, isExpr, type Animation, type BindCtx } from './animation.ts';
import { EL_KINDS_BY_TYPE, EL_MAX_ROTATE, EL_MAX_SHIFT, isElPath, parseElPath, type ElProp, type ElStagger, type StaggerOrder } from './elementPath.ts';
import { ranks, transformText, type AnimOrder } from './textAnimator.ts';
import { HEX_COLOR } from './color.ts';
import type { KeyValue } from './keyframes.ts';
import type { ElKind, ElTag, Primitive } from './prims.ts';
import type { WidgetSpec } from './scene.ts';

/** Nhân độ đục của primitive với hệ số `k` (0..1); phát sáng co theo để không còn quầng khi gần ẩn. */
export const fadePrim = (p: Primitive, k: number): Primitive => (p.kind === 'rect' ? { ...p, alpha: p.alpha * k, glowBlur: p.glowBlur * k } : p.kind === 'path' && p.glow ? { ...p, alpha: p.alpha * k, glow: { ...p.glow, alpha: p.glow.alpha * k } } : { ...p, alpha: p.alpha * k });

/** Thẻ của primitive theo loại `kind`: chính nó hoặc đơn vị lớn hơn chứa nó (ký tự → từ → dòng). */
export function tagOf(t: ElTag | undefined, kind: ElKind): ElTag | undefined {
  for (let x = t; x; x = x.up) if (x.kind === kind) return x;
  return undefined;
}
const ORDER: Record<StaggerOrder, AnimOrder> = { INDEX: 'forward', REVERSE: 'backward', CENTER: 'center', RANDOM: 'random' };
const rankMemo = new Map<string, number[]>();
/** Độ trễ (giây) của phần tử thứ `j` (0-based trong bộ chọn `n` phần tử): lượt theo thứ tự × `sec`. RANDOM: hoán vị tất định theo `seed`. */
export function staggerDelay(st: ElStagger, j: number, n: number): number {
  if (!(st.sec > 0) || n <= 1 || j < 0) return 0;
  const k = `${n}|${st.order}|${st.seed}`;
  let r = rankMemo.get(k);
  if (!r) { if (rankMemo.size > 256) rankMemo.clear(); r = ranks(n, ORDER[st.order] ?? 'forward', st.seed); rankMemo.set(k, r); }
  return (r[j] ?? 0) * st.sec;
}

/** Widget có khoá `el:` nào không. */
export const hasElAnim = (w: Pick<WidgetSpec, 'animate'>): boolean => !!w.animate && Object.keys(w.animate).some(isElPath);

/** Áp mọi khoá `el:` của widget lên danh sách primitive (bản sao; primitive không khớp giữ nguyên tham chiếu). */
export function applyElements(prims: Primitive[], w: WidgetSpec, c: BindCtx): Primitive[] {
  const an = w.animate; if (!an) return prims;
  const kinds = EL_KINDS_BY_TYPE[w.type] ?? [];
  let out: Primitive[] | null = null;
  for (const [path, a] of Object.entries(an) as [string, Animation][]) {
    if (!isElPath(path)) continue;
    const s = parseElPath(path); if (!s || !kinds.includes(s.kind)) continue;
    const cur = out ?? prims, groups = new Map<number, number[]>();
    let count = 0;
    for (let i = 0; i < cur.length; i++) {
      const tg = tagOf(cur[i].el, s.kind); if (!tg) continue;
      if (tg.count > count) count = tg.count;
      if (tg.index < s.from || tg.index > s.to) continue;
      let g = groups.get(tg.index); if (!g) groups.set(tg.index, g = []);
      g.push(i);
    }
    if (!groups.size) continue;
    out ??= prims.slice();
    const n = Math.max(1, Math.min(s.to, count - 1) - s.from + 1);
    const memo = new Map<number, KeyValue | undefined>(); // keyframe/binding: cùng độ trễ → cùng giá trị (không lệch: tính một lần)
    for (const [idx, list] of groups) {
      const delay = a.stagger ? staggerDelay(a.stagger, idx - s.from, n) : 0;
      let v: KeyValue | undefined;
      if (isExpr(a)) v = elementValue(w, path, a, c, { index: idx, count }, delay);
      else { if (!memo.has(delay)) memo.set(delay, elementValue(w, path, a, c, { index: idx, count }, delay)); v = memo.get(delay); }
      applyProp(out, list, s.prop, v);
    }
  }
  return out ?? prims;
}

const clamp = (x: number, lo: number, hi: number) => (x < lo ? lo : x > hi ? hi : x);
/** Áp một giá trị thuộc tính lên các primitive `list` của một phần tử (sửa `out` tại chỗ bằng bản sao từng primitive). */
export function applyProp(out: Primitive[], list: readonly number[], prop: ElProp, v: KeyValue | undefined): void {
  if (prop === 'color') {
    if (typeof v !== 'string' || !HEX_COLOR.test(v)) return;
    for (const i of list) out[i] = tintPrim(out[i], v);
    return;
  }
  const n = Number(v);
  if (typeof v !== 'number' || !Number.isFinite(n)) return;
  if (prop === 'opacity') { const k = clamp(n, 0, 1); if (k !== 1) for (const i of list) out[i] = fadePrim(out[i], k); return; }
  const dx = prop === 'dx' ? clamp(n, -EL_MAX_SHIFT, EL_MAX_SHIFT) : 0, dy = prop === 'dy' ? clamp(n, -EL_MAX_SHIFT, EL_MAX_SHIFT) : 0;
  const s = prop === 'scale' ? clamp(n, 0, MAX_SCALE) / 100 : 1, rot = prop === 'rotate' ? clamp(n, -EL_MAX_ROTATE, EL_MAX_ROTATE) : 0;
  if (dx === 0 && dy === 0 && s === 1 && rot === 0) return;
  let cx = 0, cy = 0;
  if (s !== 1 || rot !== 0) { // tâm hộp bao của cả phần tử (mọi primitive của nó)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const i of list) { const b = boxOf(out[i]); if (b[0] < x0) x0 = b[0]; if (b[1] < y0) y0 = b[1]; if (b[2] > x1) x1 = b[2]; if (b[3] > y1) y1 = b[3]; }
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
  }
  for (const i of list) out[i] = movePrim(out[i], cx, cy, dx, dy, s, rot);
}

/** Hộp bao [x0, y0, x1, y1] (pt) của một primitive; chữ thường không có bề rộng đo sẵn: dùng hộp renderer ghi vào thẻ, không có thì ước lượng. */
export function boxOf(p: Primitive): readonly [number, number, number, number] {
  switch (p.kind) {
    case 'rect': case 'image': return [p.x, p.y, p.x + p.w, p.y + p.h];
    case 'text':
      if (p.rich) return [p.rich.left, p.y - p.rich.ascent, p.rich.left + p.rich.width, p.y + p.rich.descent];
      return p.el?.box ?? [p.x, p.y - p.size * 0.75, p.x, p.y + p.size * 0.25];
    case 'poly': {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i + 1 < p.pts.length; i += 2) { const x = p.pts[i], y = p.pts[i + 1]; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
      return x0 <= x1 ? [x0, y0, x1, y1] : [0, 0, 0, 0];
    }
    case 'path': return p.el?.box ?? [p.tx, p.ty, p.tx, p.ty];
  }
}

/** Đổi màu: hình chữ nhật đổi màu tô (tô trong suốt thì đổi viền) và quầng; chữ đổi màu mọi đoạn; đường đổi tô/nét có sẵn. Ảnh không đổi. */
export function tintPrim(p: Primitive, c: string): Primitive {
  switch (p.kind) {
    case 'rect': {
      const clear = /^#[0-9a-f]{6}00$/i.test(p.fill);
      return { ...p, ...(clear ? { stroke: c } : { fill: c }), ...(p.glowColor ? { glowColor: c } : {}) };
    }
    case 'text': return { ...p, color: c, ...(p.rich ? { rich: { ...p.rich, runs: p.rich.runs.map((u) => ({ ...u, color: c })) } } : {}) };
    case 'poly': return { ...p, ...(p.fill ? { fill: c } : {}), ...(p.stroke ? { stroke: c } : {}), ...(p.glowColor ? { glowColor: c } : {}) };
    case 'path': return { ...p, color: c, ...(p.glow ? { glow: { ...p.glow, color: c } } : {}) };
    default: return p;
  }
}

/**
 * Dời (dx, dy), co giãn `s` và xoay `rot` độ (chiều kim đồng hồ) quanh (cx, cy): điểm q ↦ (cx, cy) + (dx, dy) + R(rot)·s·(q − (cx, cy)).
 * Hình chữ nhật/ảnh dời tâm và cộng góc xoay quanh tâm của chính nó; chữ dùng transformText (T-35); đường của Bản nhạc không xoay.
 */
export function movePrim(p: Primitive, cx: number, cy: number, dx: number, dy: number, s: number, rot: number): Primitive {
  const a = rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
  const map = (x: number, y: number): [number, number] => { const ox = (x - cx) * s, oy = (y - cy) * s; return rot ? [cx + dx + ox * co - oy * si, cy + dy + ox * si + oy * co] : [cx + dx + ox, cy + dy + oy]; };
  const withBox = <T extends Primitive>(q: T): T => {
    const b = p.el?.box; if (!b) return q;
    const pts = [map(b[0], b[1]), map(b[2], b[1]), map(b[0], b[3]), map(b[2], b[3])];
    const xs = pts.map((z) => z[0]), ys = pts.map((z) => z[1]);
    return { ...q, el: { ...p.el!, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const } };
  };
  switch (p.kind) {
    case 'rect': case 'image': {
      const [mx, my] = map(p.x + p.w / 2, p.y + p.h / 2), w = p.w * s, h = p.h * s;
      const r = rot ? { rotation: (p.rotation ?? 0) + rot } : {};
      if (p.kind === 'image') return withBox({ ...p, x: mx - w / 2, y: my - h / 2, w, h, ...r });
      return withBox({ ...p, x: mx - w / 2, y: my - h / 2, w, h, radius: p.radius * s, strokeWidth: p.strokeWidth * s, ...r });
    }
    case 'text': { const arr: Primitive[] = [p]; transformText(arr, cx, cy, dx, dy, s, 1, '', 0, rot); return withBox(arr[0]); }
    case 'poly': {
      const pts: number[] = [];
      for (let i = 0; i + 1 < p.pts.length; i += 2) { const [x, y] = map(p.pts[i], p.pts[i + 1]); pts.push(x, y); }
      const g = p.fillGradient;
      const fg = g ? (() => { const [x, y] = map(g.box[0], g.box[1]); return { fillGradient: { ...g, box: [x, y, g.box[2] * s, g.box[3] * s] as const } }; })() : {};
      return withBox({ ...p, pts, width: p.width * s, ...fg });
    }
    case 'path': { const [tx, ty] = map(p.tx, p.ty); return withBox({ ...p, tx, ty, s: p.s * s }); }
  }
}
