// Bút/Cọ trên sân khấu (T-135, D-74, WIDGET-REVAMP §4.2): thanh công cụ Chọn · Bút · Cọ · Chữ nhật · Elip, lớp vẽ phủ trên khung khi đang dùng công cụ vẽ,
// và chế độ sửa điểm của lớp Hình (nhấp đúp lớp). Như EditorOverlay: SVG theo toạ độ thiết kế (pt), không vẽ vào canvas của Render Core nên không vào video.
// Phần tính toán (làm gọn nét, khớp Bézier, đặt khung vừa nét) ở lib/penPath.ts.
import { useContext, useEffect, useRef, useState, type PointerEvent } from 'react';
import type { SceneDocument, ShapePath, ShapeProps, WidgetLayout, WidgetSpec } from '@dawviz/render-core';
import { CompactGroup } from './CompactGroup.tsx';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { GestureContext } from '../lib/storeReact.ts';
import { brushPath, corner, dragHandles, fitPaths, layerPaths, moveAnchor, refit, svgPath, type Anchor, type Box, type DrawnPath, type Pt } from '../lib/penPath.ts';
import { radioKeys, radioTab } from '../lib/a11y.ts';
import { ColorField } from './ColorField.tsx';
import { NumberField } from './NumberField.tsx';
import { BrushTool, CursorTool, EllipseTool, NewLayer, PenTool, RectTool } from './Icons.tsx';

export type DrawTool = 'select' | 'pen' | 'brush' | 'rect' | 'ellipse';
export const DRAW_TOOLS: readonly DrawTool[] = ['select', 'pen', 'brush', 'rect', 'ellipse'];
/** Phím tắt của từng công cụ (khi tiêu điểm ở thẻ Chỉnh sửa và không gõ chữ). */
export const TOOL_KEYS: Record<DrawTool, string> = { select: 'V', pen: 'P', brush: 'B', rect: 'M', ellipse: 'L' };
/** Mặc định cho lớp mới của thanh công cụ: màu nét, màu tô (alpha 0 = không tô), độ dày nét (pt). */
export interface DrawOpts { stroke: string; fill: string; width: number }
export const DEFAULT_DRAW_OPTS: DrawOpts = { stroke: '#ffffff', fill: '#ffffff00', width: 6 };

/** Thuộc tính lớp Hình mới theo lựa chọn của thanh công cụ. */
export const lookOf = (o: DrawOpts): Pick<ShapeProps, 'fill' | 'stroke' | 'glow' | 'glowRadius'> => ({
  fill: { color: o.fill, gradient: null }, stroke: { width: Math.max(0, o.width), color: o.stroke, cap: 'round', join: 'round', dash: [], dashOffset: 0 }, glow: 0, glowRadius: 24,
});

const ICON: Record<DrawTool, typeof PenTool> = { select: CursorTool, pen: PenTool, brush: BrushTool, rect: RectTool, ellipse: EllipseTool };

export function DrawToolbar({ tool, onTool, opts, onOpts, canNewLayer, onNewLayer, compact = false }: {
  /** Chỗ hẹp: chỉ hiện công cụ đang chọn, rê chuột/focus/bấm thì bung (CompactGroup). */
  compact?: boolean;
  tool: DrawTool; onTool(t: DrawTool): void; opts: DrawOpts; onOpts(o: DrawOpts): void;
  /** Đang chọn một lớp Hình mà nét mới sẽ được thêm vào: hiện nút Lớp mới (bỏ chọn để nét sau tạo lớp riêng). */
  canNewLayer: boolean; onNewLayer(): void;
}) {
  const { i18n } = useI18n();
  const drawing = tool !== 'select';
  const Active = ICON[tool];
  return (
    <CompactGroup compact={compact} label={i18n.t('web.draw.tools')} summary={<Active className="h-3.5 w-3.5" />} testId="draw-compact">
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1" data-testid="draw-toolbar">
      <div className="seg shrink-0" role="radiogroup" aria-label={i18n.t('web.draw.tools')} onKeyDown={radioKeys}>
        {DRAW_TOOLS.map((t, i) => {
          const Icon = ICON[t], label = i18n.t(`web.draw.${t}`);
          return (
            <button key={t} type="button" role="radio" aria-checked={tool === t} tabIndex={radioTab(tool === t, i === 0, true)} aria-label={label} title={`${label} (${TOOL_KEYS[t]})`}
              aria-keyshortcuts={TOOL_KEYS[t]} className="seg-btn" onClick={() => onTool(t)} data-testid={`tool-${t}`}><Icon className="h-3.5 w-3.5" /></button>
          );
        })}
      </div>
      {drawing && <>
        <ColorField variant="compact" label={i18n.t('web.draw.stroke')} title={i18n.t('web.draw.stroke')} value={opts.stroke} onChange={(v) => onOpts({ ...opts, stroke: v })} testId="draw-stroke" />
        <ColorField variant="compact" label={i18n.t('web.draw.fill')} title={i18n.t('web.draw.fillHint')} value={opts.fill} onChange={(v) => onOpts({ ...opts, fill: v })} testId="draw-fill" />
        <div className="w-16"><NumberField label={i18n.t('web.draw.width')} value={opts.width} spec={{ min: 0, max: 200, step: 1 }} onChange={(v) => onOpts({ ...opts, width: v })} testId="draw-width" /></div>
        {canNewLayer && (tool === 'pen' || tool === 'brush') && (
          <button type="button" className="btn-ghost h-6 w-6 justify-center px-0" aria-label={i18n.t('web.draw.newLayer')} title={i18n.t('web.draw.newLayerHint')} onClick={onNewLayer} data-testid="draw-new-layer"><NewLayer className="h-3.5 w-3.5" /></button>
        )}
      </>}
    </div>
    </CompactGroup>
  );
}

interface LayerProps {
  scene: SceneDocument; cssWidth: number; tool: DrawTool; opts: DrawOpts;
  /** Lớp Hình đang chọn nhận thêm nét (đã kiểm canAppendTo); null = nét mới tạo lớp mới. */
  target: WidgetSpec | null;
  /** Lớp đang sửa điểm (nhấp đúp); null = không. */
  editing: WidgetSpec | null;
  onCreate(kind: 'PATH' | 'RECT' | 'ELLIPSE', box: Box, props: Partial<ShapeProps>): void;
  /** Đổi khung và đường của một lớp Hình (thêm nét, sửa điểm). Trong một cử chỉ kéo, các lần gọi gộp một bước hoàn tác. */
  onUpdate(id: string, layout: WidgetLayout, paths: ShapePath[]): void;
  onExitEdit(): void;
  /** Vẽ xong một Chữ nhật/Elip: về công cụ Chọn. */
  onShapeDone(): void;
}

type Drag =
  | { kind: 'brush'; pts: Pt[] }
  | { kind: 'box'; p0: Pt; p1: Pt }
  | { kind: 'penHandle'; base: Anchor }
  | { kind: 'point'; pi: number; ai: number; part: 'anchor' | 'in' | 'out'; paths: DrawnPath[] };

export function DrawLayer({ scene, cssWidth, tool, opts, target, editing, onCreate, onUpdate, onExitEdit, onShapeDone }: LayerProps) {
  const { i18n } = useI18n();
  const gesture = useContext(GestureContext);
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [pen, setPen] = useState<Anchor[]>([]);
  const [cursor, setCursor] = useState<Pt | null>(null);
  const [picked, setPicked] = useState<{ pi: number; ai: number } | null>(null);
  const { designWidth: W, designHeight: H } = scene.canvas;
  const k = cssWidth > 0 ? W / cssWidth : 1; // pt trên mỗi px màn hình
  const toPt = (e: { clientX: number; clientY: number }): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const look = lookOf(opts);

  const commitPath = (p: DrawnPath) => {
    if (target) {
      const props = target.properties as ShapeProps, r = refit(target.layout, props, [...layerPaths(target.layout, props), p]);
      if (r) { gesture.begin(); onUpdate(target.id, r.layout, r.paths); gesture.end(); }
      return;
    }
    const f = fitPaths([p], look);
    if (f) onCreate('PATH', f.box, { kind: 'PATH', paths: f.paths, ...look });
  };
  const finishPen = (closed: boolean) => {
    if (pen.length >= 2) commitPath({ anchors: pen, closed });
    setPen([]);
  };
  // Đổi công cụ khi đang dở một đường Bút: giữ phần đã vẽ (như Enter).
  const penRef = useRef({ pen, finishPen }); penRef.current = { pen, finishPen };
  useEffect(() => () => { if (penRef.current.pen.length >= 2) penRef.current.finishPen(false); }, [tool]);

  const editPaths = editing ? layerPaths(editing.layout, editing.properties as ShapeProps) : [];
  // Phím khi đang vẽ: Enter/Esc kết thúc đường Bút, Backspace bỏ điểm vừa đặt; chế độ sửa điểm: Esc thoát, Delete xoá điểm đang chọn.
  // Bắt ở pha capture của window để Esc không bỏ chọn lớp (phím của Editor).
  useEffect(() => {
    const h = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (editing) {
        if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); onExitEdit(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && picked) {
          e.preventDefault(); e.stopPropagation();
          const next = editPaths.map((p, i) => (i === picked.pi ? { ...p, anchors: p.anchors.filter((_, j) => j !== picked.ai) } : p)).filter((p) => p.anchors.length >= 2);
          setPicked(null);
          const props = editing.properties as ShapeProps;
          if (next.length) { const r = refit(editing.layout, props, next); if (r) { gesture.begin(); onUpdate(editing.id, r.layout, r.paths); gesture.end(); } }
        }
        return;
      }
      if (tool !== 'pen' || !pen.length) return;
      if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finishPen(false); }
      else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); e.stopPropagation(); setPen((a) => a.slice(0, -1)); }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  });

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const p = toPt(e), r = 7 * k;
    svg.current?.setPointerCapture(e.pointerId);
    if (editing) {
      const part = (e.target as Element).getAttribute('data-part') as 'anchor' | 'in' | 'out' | null, pi = Number((e.target as Element).getAttribute('data-pi')), ai = Number((e.target as Element).getAttribute('data-ai'));
      if (!part) { onExitEdit(); return; } // nhấp ra ngoài điểm: thoát sửa điểm
      setPicked({ pi, ai }); gesture.begin();
      setDrag({ kind: 'point', pi, ai, part, paths: editPaths }); return;
    }
    if (tool === 'brush') { setDrag({ kind: 'brush', pts: [p] }); return; }
    if (tool === 'rect' || tool === 'ellipse') { setDrag({ kind: 'box', p0: p, p1: p }); return; }
    if (tool === 'pen') {
      if (pen.length >= 2 && Math.hypot(p.x - pen[0].x, p.y - pen[0].y) <= r) { finishPen(true); return; } // nhấp điểm đầu: khép đường
      const a = corner(p); setPen((x) => [...x, a]); setDrag({ kind: 'penHandle', base: a });
    }
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const p = toPt(e); setCursor(p);
    const d = drag; if (!d) return;
    if (d.kind === 'brush') { d.pts.push(p); setDrag({ ...d }); return; }
    if (d.kind === 'box') { setDrag({ ...d, p1: e.shiftKey ? square(d.p0, p) : p }); return; }
    if (d.kind === 'penHandle') { if (Math.hypot(p.x - d.base.x, p.y - d.base.y) > 2 * k) setPen((x) => [...x.slice(0, -1), dragHandles(d.base, p)]); return; }
    if (d.kind === 'point' && editing) {
      const next = d.paths.map((q, i) => (i !== d.pi ? q : { ...q, anchors: q.anchors.map((a, j) => (j === d.ai ? moveAnchor(a, d.part, p, e.altKey) : a)) }));
      const r = refit(editing.layout, editing.properties as ShapeProps, next); if (r) onUpdate(editing.id, r.layout, r.paths);
    }
  };
  const onUp = () => {
    const d = drag; setDrag(null); if (!d) return;
    if (d.kind === 'point') { gesture.end(); return; }
    if (d.kind === 'brush') { const p = brushPath(d.pts, 1.5 * k); if (p) commitPath(p); return; }
    if (d.kind === 'box') {
      const b = boxOf(d.p0, d.p1);
      if (b.width >= 4 * k && b.height >= 4 * k) { onCreate(tool === 'rect' ? 'RECT' : 'ELLIPSE', b, { kind: tool === 'rect' ? 'RECT' : 'ELLIPSE', radius: 0, ...look }); onShapeDone(); }
    }
  };

  const px = (n: number) => n * k;
  const guide = 'rgb(var(--guide))';
  const brushPreview = drag?.kind === 'brush' ? drag.pts.map((q, i) => `${i ? 'L' : 'M'}${q.x} ${q.y}`).join('') : '';
  const box = drag?.kind === 'box' ? boxOf(drag.p0, drag.p1) : null;
  const penPreview = pen.length ? svgPath({ anchors: pen, closed: false }) : '';
  const last = pen.at(-1);
  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 z-10 h-full w-full touch-none select-none overflow-visible"
      style={{ cursor: editing ? 'default' : 'crosshair' }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
      onDoubleClick={(e) => { if (tool === 'pen' && !editing) { e.preventDefault(); finishPen(false); } }}
      role="application" aria-label={editing ? i18n.t('web.draw.editingPoints') : i18n.t(`web.draw.${tool}`)} data-testid={editing ? 'point-editor' : 'draw-layer'}>
      {brushPreview && <path d={brushPreview} fill="none" stroke={opts.stroke} strokeWidth={Math.max(opts.width, px(1))} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />}
      {box && (tool === 'ellipse'
        ? <ellipse cx={box.x + box.width / 2} cy={box.y + box.height / 2} rx={box.width / 2} ry={box.height / 2} fill="none" stroke={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
        : <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="none" stroke={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />)}
      {penPreview && <path d={penPreview} fill="none" stroke={opts.stroke} strokeWidth={Math.max(opts.width, px(1))} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />}
      {tool === 'pen' && last && cursor && !drag && <line x1={last.x} y1={last.y} x2={cursor.x} y2={cursor.y} stroke={guide} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" pointerEvents="none" />}
      {pen.map((a, i) => <rect key={i} x={a.x - px(3.5)} y={a.y - px(3.5)} width={px(7)} height={px(7)} fill={i === 0 && pen.length >= 2 ? guide : 'white'} stroke={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />)}
      {editing && editPaths.map((p, pi) => (
        <g key={pi}>
          <path d={svgPath(p)} fill="none" stroke={guide} strokeWidth={1} vectorEffect="non-scaling-stroke" pointerEvents="none" />
          {p.anchors.map((a, ai) => {
            const on = picked?.pi === pi && picked.ai === ai, hasIn = a.inX !== a.x || a.inY !== a.y, hasOut = a.outX !== a.x || a.outY !== a.y;
            return (
              <g key={ai}>
                {hasIn && <><line x1={a.x} y1={a.y} x2={a.inX} y2={a.inY} stroke={guide} vectorEffect="non-scaling-stroke" pointerEvents="none" /><circle data-part="in" data-pi={pi} data-ai={ai} cx={a.inX} cy={a.inY} r={px(4)} fill="white" stroke={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: 'move' }} /></>}
                {hasOut && <><line x1={a.x} y1={a.y} x2={a.outX} y2={a.outY} stroke={guide} vectorEffect="non-scaling-stroke" pointerEvents="none" /><circle data-part="out" data-pi={pi} data-ai={ai} cx={a.outX} cy={a.outY} r={px(4)} fill="white" stroke={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: 'move' }} /></>}
                <rect data-part="anchor" data-pi={pi} data-ai={ai} x={a.x - px(4)} y={a.y - px(4)} width={px(8)} height={px(8)} fill={on ? guide : 'white'} stroke={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: 'move' }} data-testid={`anchor-${pi}-${ai}`} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

const boxOf = (a: Pt, b: Pt): Box => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) });
const square = (a: Pt, b: Pt): Pt => { const s = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)); return { x: a.x + Math.sign(b.x - a.x || 1) * s, y: a.y + Math.sign(b.y - a.y || 1) * s }; };
