// Ánh xạ cây lớp PSD (lib/psdRead.ts) sang lớp DawViz (D-79, VISUAL-LAYERS §1.3): cả tệp → MỘT lớp precomp cỡ khung; nhóm → precomp con;
// lớp điểm ảnh → widget Ảnh (tài nguyên phiên sha256) đặt đúng chỗ sau khi đặt vừa khung và căn giữa; độ đục, ẩn, chế độ hoà trộn; mặt nạ điểm ảnh →
// mặt nạ lớp kiểu độ sáng (D-75) trỏ tới một lớp Ảnh xám; cắt theo lớp dưới (clipping) → mặt nạ kiểu hình trỏ tới bản sao của lớp nền.
// Phần không dựng lại được (hiệu ứng lớp, lớp điều chỉnh, chế độ hoà trộn Canvas không có) bỏ kèm cảnh báo. Hàm thuần, không đụng tệp hay canvas.
import { DEFAULT_IMAGE, type BlendMode, type CompSpec, type WidgetLayout, type WidgetSpec } from '@dawviz/render-core';
import type { PsdBox, PsdDoc, PsdNode } from './psdDoc.ts';

/** Chế độ hoà trộn Photoshop → của ta. Không có tương đương thì lấy gần nhất và báo `WARN_PSD_BLEND`. */
const BLEND: Record<string, [BlendMode, boolean]> = {
  'pass through': ['normal', true], normal: ['normal', true], dissolve: ['normal', false], darken: ['darken', true], multiply: ['multiply', true],
  'color burn': ['color-burn', true], 'linear burn': ['multiply', false], 'darker color': ['darken', false], lighten: ['lighten', true], screen: ['screen', true],
  'color dodge': ['color-dodge', true], 'linear dodge': ['add', true], 'lighter color': ['lighten', false], overlay: ['overlay', true], 'soft light': ['soft-light', true],
  'hard light': ['hard-light', true], 'vivid light': ['hard-light', false], 'linear light': ['hard-light', false], 'pin light': ['hard-light', false], 'hard mix': ['hard-light', false],
  difference: ['difference', true], exclusion: ['exclusion', true], subtract: ['difference', false], divide: ['color-dodge', false],
  hue: ['hue', true], saturation: ['saturation', true], color: ['color', true], luminosity: ['luminosity', true],
};
export const blendOf = (psd: string): { blend: BlendMode; exact: boolean } => { const b = BLEND[psd]; return b ? { blend: b[0], exact: b[1] } : { blend: 'normal', exact: false }; };

export interface PsdWarning { code: string; details?: Record<string, unknown> }
export interface MapCtx {
  /** Cỡ khung (pt). */
  canvas: { width: number; height: number };
  /** Id tài nguyên (`sha256:…`) của ảnh thứ i trong `PsdDoc.images`; undefined = ảnh bị từ chối (bỏ lớp, cảnh báo). */
  assetOf(image: number): string | undefined;
  /** Id comp đã có (không được trùng). */
  compIds: ReadonlySet<string>;
  /** Số precomp còn được thêm và số cấp lồng còn lại cho nhóm bên trong lớp precomp của tệp. */
  compBudget: number; depth: number;
  /** Tên lớp phụ: mặt nạ của "<tên>", khuôn của "<tên>" (theo ngôn ngữ giao diện). */
  maskName(name: string): string; clipName(name: string): string;
}
export interface MapResult { /** Nội dung của precomp tệp. */ widgets: WidgetSpec[]; comps: Record<string, CompSpec>; warnings: PsdWarning[]; layers: number }

const r3 = (v: number) => Math.round(v * 1000) / 1000;
const NAME_MAX = 60;

/** Đặt vừa khung và căn giữa (như ảnh nền "contain"): hệ số và độ dời. */
export function fitDoc(doc: Pick<PsdDoc, 'width' | 'height'>, canvas: { width: number; height: number }) {
  const k = Math.min(canvas.width / doc.width, canvas.height / doc.height);
  return { k, ox: (canvas.width - doc.width * k) / 2, oy: (canvas.height - doc.height * k) / 2 };
}

/** Cây lớp → nội dung precomp của tệp (lớp đáy vẽ trước, như Photoshop). */
export function mapPsd(doc: PsdDoc, ctx: MapCtx): MapResult {
  const { k, ox, oy } = fitDoc(doc, ctx.canvas), W = ctx.canvas.width, H = ctx.canvas.height;
  const warnings: PsdWarning[] = [...doc.warnings], comps: Record<string, CompSpec> = {};
  const once = new Set<string>(), warn = (code: string, details?: Record<string, unknown>) => { const key = code + JSON.stringify(details ?? {}); if (!once.has(key)) { once.add(key); warnings.push(details ? { code, details } : { code }); } };
  const usedComp = new Set(ctx.compIds);
  let compsLeft = ctx.compBudget, layers = 0;
  const newCid = () => { let n = 1; while (usedComp.has(`comp-${n}`)) n++; usedComp.add(`comp-${n}`); return `comp-${n}`; };
  const layoutOf = (b: PsdBox): WidgetLayout => ({ x: r3(ox + b.left * k), y: r3(oy + b.top * k), width: Math.max(1, r3((b.right - b.left) * k)), height: Math.max(1, r3((b.bottom - b.top) * k)), rotation: 0, anchor: { x: 0.5, y: 0.5 } });
  const base = (id: string, type: WidgetSpec['type'], z: number, layout: WidgetLayout, properties: unknown): WidgetSpec =>
    ({ id, type, zIndex: z, visible: true, layout, trackMappingMode: 'ALL', assignedTrackIndices: [], properties } as WidgetSpec);
  const look = (w: WidgetSpec, n: PsdNode, opacity: number) => {
    if (n.hidden) w.visible = false;
    if (opacity < 1) w.animate = { opacity: { keys: [{ at: { sec: 0 }, value: Math.round(opacity * 1000) / 1000 }] } };
    const b = blendOf(n.blend);
    if (!b.exact) warn('WARN_PSD_BLEND', { mode: n.blend, used: b.blend });
    if (b.blend !== 'normal') w.blend = b.blend;
    if (n.effects.length) warn('WARN_PSD_EFFECTS', { name: n.name, effects: n.effects.join(', ') });
  };

  // `depth`: số cấp precomp còn được lồng; `fade`/`hide`: độ đục và ẩn của nhóm cha khi nhóm bị làm phẳng.
  const build = (nodes: readonly PsdNode[], depth: number, fade = 1, hide = false): WidgetSpec[] => {
    const out: WidgetSpec[] = [], names = new Set<string>(), byNode = new Map<PsdNode, WidgetSpec>();
    let seq = 0, z = 0;
    const uniq = (s: string) => { let n = s.slice(0, NAME_MAX) || 'Layer', i = 2; while (names.has(n.toLowerCase())) n = `${s.slice(0, NAME_MAX - 4)} ${i++}`; names.add(n.toLowerCase()); return n; };
    const nextId = () => `psd-${++seq}`;
    const push = (w: WidgetSpec) => { out.push(w); };
    const flat = (n: PsdNode) => ({ ...n, hidden: n.hidden || hide, opacity: n.opacity * fade });
    for (const n0 of nodes) {
      const n = flat(n0);
      if (n.kind === 'adjustment') { warn('WARN_PSD_ADJUSTMENT', { name: n.name }); continue; }
      if (n.kind === 'empty') continue;
      if (n.kind === 'group') {
        if (depth > 0 && compsLeft > 0) {
          compsLeft--;
          const cid = newCid(), kids = build(n.children ?? [], depth - 1);
          comps[cid] = { name: n.name.slice(0, NAME_MAX) || cid, widgets: kids };
          const w = base(nextId(), 'COMP', 10 * ++z, { x: 0, y: 0, width: W, height: H, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, { comp: cid, start: 0 });
          w.name = uniq(n.name); look(w, { ...n, effects: n.effects }, n.opacity); if (n0.clipping) warn('WARN_PSD_MASK_DROPPED', { name: n.name });
          push(w); byNode.set(n0, w);
        } else {
          warn('WARN_PSD_FLATTENED', { name: n.name });
          const kids = build(n.children ?? [], 0, n.opacity, n.hidden), remap = new Map(kids.map((w) => [w.id, nextId()]));
          for (const w of kids) { // id mới trong danh sách này; mặt nạ trỏ theo id mới
            w.id = remap.get(w.id)!; w.zIndex = 10 * ++z; if (w.name) w.name = uniq(w.name);
            if (w.matte) w.matte = { ...w.matte, layer: remap.get(w.matte.layer)! };
            push(w);
          }
        }
        continue;
      }
      const asset = n.image !== undefined ? ctx.assetOf(n.image) : undefined;
      if (!asset) { warn('WARN_PSD_LAYER_SKIPPED', { name: n.name }); continue; }
      layers++;
      const w = base(nextId(), 'IMAGE', 10 * ++z, layoutOf(n.box!), { ...DEFAULT_IMAGE, asset, fit: 'stretch' });
      w.name = uniq(n.name); look(w, n, n.opacity);
      if (n.mask && !n0.clipping) {
        const ma = ctx.assetOf(n.mask.image);
        if (ma) {
          const m = base(nextId(), 'IMAGE', 10 * ++z, layoutOf(n.mask.box), { ...DEFAULT_IMAGE, asset: ma, fit: 'stretch' });
          m.name = uniq(ctx.maskName(w.name!)); push(m);
          w.matte = { layer: m.id, mode: 'LUMA' };
        } else warn('WARN_PSD_MASK_DROPPED', { name: n.name });
      } else if (n.mask) warn('WARN_PSD_MASK_DROPPED', { name: n.name });
      push(w); byNode.set(n0, w);
    }
    // Cắt theo lớp dưới (clipping): lớp nền gần nhất bên dưới (không cắt) làm khuôn; khuôn là bản sao ẩn của lớp nền (lớp mặt nạ tự ẩn khỏi khung).
    const clipCopy = new Map<WidgetSpec, WidgetSpec>();
    let baseW: WidgetSpec | undefined;
    for (const n0 of nodes) {
      const w = byNode.get(n0); if (!w) continue;
      if (!n0.clipping) { baseW = w; continue; }
      if (!baseW || baseW.type !== 'IMAGE' || w.type !== 'IMAGE') { warn('WARN_PSD_MASK_DROPPED', { name: n0.name }); continue; }
      let c = clipCopy.get(baseW);
      if (!c) {
        const { matte: _m, name: _n, animate: _a, blend: _b, ...rest } = baseW;
        c = { ...rest, id: nextId(), zIndex: 10 * ++z, visible: true, name: uniq(ctx.clipName(baseW.name ?? '')) } as WidgetSpec;
        clipCopy.set(baseW, c); push(c);
      }
      w.matte = { layer: c.id, mode: 'ALPHA' };
    }
    if (out.filter((w) => w.matte).length > 8) warn('WARN_MATTE_LIMIT', { n: out.filter((w) => w.matte).length });
    return out;
  };
  const widgets = build(doc.nodes, ctx.depth);
  return { widgets, comps, warnings, layers };
}

/** Nạp "một ảnh": ảnh ghép của cả tệp, đặt vừa khung. */
export function flatLayout(doc: Pick<PsdDoc, 'width' | 'height'>, canvas: { width: number; height: number }): WidgetLayout {
  const { k, ox, oy } = fitDoc(doc, canvas);
  return { x: r3(ox), y: r3(oy), width: r3(doc.width * k), height: r3(doc.height * k), rotation: 0, anchor: { x: 0.5, y: 0.5 } };
}
