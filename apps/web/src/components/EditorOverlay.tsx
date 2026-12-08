// Lớp tương tác của Editor (T-68, SRS 5.3 Edit Mode, REQ-GRAPHICS-02/03): khung chọn, 8 tay nắm co giãn, tay nắm xoay,
// điểm neo, đường gióng và dấu khoảng cách đều. Là SVG phủ lên canvas theo toạ độ thiết kế (pt); KHÔNG vẽ vào canvas của
// Render Core nên không bao giờ vào video xuất. Lớp chỉnh sửa dùng token `guide` (D-55); riêng khung chọn của widget đang chọn
// (và khung bao nhóm) là nét đứt màu nhấn (vai trò "vạch chọn", T-160 finish review).
// Mọi thay đổi đi qua `onLayouts` (một lệnh hoàn tác cho cả cử chỉ, lib/commands.ts patchLayouts).
import { useContext, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent } from 'react';
import { oppositeCorner, rotateAbout, rotateGroup, rotatedBounds, snap, snapAngle, toWidgetLocal, type Guide, type SceneDocument, type Spacing, type WidgetLayout } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { GestureContext } from '../lib/storeReact.ts';
import { isContextClick } from '../lib/contextMenu.ts';
import { HANDLES, hasCanvasFrame, hitTest, marqueeHits, pointerAngle, resizeShared, round, setAnchor, sharedEdges, snapEdge, snapResize, toCanvas, type Handle, type SharedEdge } from '../lib/editorGeometry.ts';

type Patches = Record<string, Partial<WidgetLayout>>;
interface Props {
  scene: SceneDocument;
  /** Bề rộng hiển thị của khung (CSS px): để tay nắm luôn cùng cỡ trên màn hình. */
  cssWidth: number;
  selected: readonly string[];
  locked: ReadonlySet<string>;
  onSelect(ids: string[]): void;
  onLayouts(p: Patches): void;
  /** Tên widget hiển thị (nhãn trợ năng và chip số đo). */
  name(id: string): string;
  /** Nâng cao: điểm neo kéo được trên khung. Ở Cơ bản điểm neo chỉ để nhìn, để cú nắm giữa widget luôn là "di chuyển". */
  advanced: boolean;
  /** Nhấp đúp một lớp: vào chế độ sửa điểm (lớp Hình vẽ bằng Bút/Cọ, T-135). Editor quyết định lớp nào sửa được. */
  onEditPoints?(id: string): void;
  /** Chuột phải lên lớp (T-138); `id` null = trên tay nắm: menu cho vùng đang chọn. */
  onLayerMenu?(id: string | null, at: { x: number; y: number }, from: HTMLElement): void;
}

type Drag =
  | { kind: 'move'; p0: Pt; primary: string; starts: Record<string, WidgetLayout>; moved: boolean }
  | { kind: 'resize'; handle: Handle; id: string; start: WidgetLayout }
  | { kind: 'rotate'; ids: string[]; starts: Record<string, WidgetLayout>; pivot: [number, number]; a0: number; /** Alt (một widget): xoay quanh góc đối diện góc gần chỗ bấm nhất (T-68). */ alt?: { pivot: [number, number]; a0: number } }
  | { kind: 'anchor'; id: string; start: WidgetLayout }
  /** Cạnh chung của hai widget đang chọn (D-79): kéo thì bên này to ra, bên kia nhỏ lại. */
  | { kind: 'edge'; edge: SharedEdge; a: WidgetLayout; b: WidgetLayout }
  /** Khung chọn (T-68): kéo trên chỗ trống; Shift cộng thêm vào vùng chọn đang có. Chỉ đổi vùng chọn, không vào lịch sử. */
  | { kind: 'marquee'; p0: Pt; base: string[] };
type Pt = { x: number; y: number };

/** Chip số đo nằm trên khung video (luôn theo preset, thường trắng) nên dùng màu cố định như đường gióng, không theo theme app:
 *  nền trắng, chữ mực #1C1C1A (17:1), viền `guide`. Chữ trắng trên nền `guide` chỉ đạt ~4:1 nên không dùng. */
const CHIP = 'pointer-events-none absolute rounded-sm font-medium tabular-nums ring-1 ring-guide';
const CHIP_COLORS = { background: '#FFFFFF', color: '#1C1C1A' } as const;
const HANDLE_ANGLE: Record<Handle, number> = { n: 0, ne: 45, e: 90, se: 135, s: 180, sw: 225, w: 270, nw: 315 };
const CURSORS = ['ns-resize', 'nesw-resize', 'ew-resize', 'nwse-resize'];
const cursorFor = (h: Handle, rot: number) => CURSORS[(((Math.round((HANDLE_ANGLE[h] + rot) / 45) % 4) + 4) % 4)];
const frac = (h: Handle): [number, number] => [h.includes('w') ? 0 : h.includes('e') ? 1 : 0.5, h.includes('n') ? 0 : h.includes('s') ? 1 : 0.5];
/** Neo hút về 9 điểm chuẩn (góc, cạnh giữa, tâm) khi cách dưới ngưỡng; Alt tắt. */
const snapFrac = (v: number, th: number) => { for (const k of [0, 0.5, 1]) if (Math.abs(v - k) <= th) return k; return v; };

export function EditorOverlay({ scene, cssWidth, selected, locked, onSelect, onLayouts, name, advanced, onEditPoints, onLayerMenu }: Props) {
  const { i18n } = useI18n();
  const gesture = useContext(GestureContext);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [guides, setGuides] = useState<{ g: Guide[]; s: Spacing[] }>({ g: [], s: [] });
  const [active, setActive] = useState<Drag['kind'] | null>(null);
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const { designWidth: W, designHeight: H, snapping } = scene.canvas;
  const k = cssWidth > 0 ? W / cssWidth : 1; // pt trên mỗi px màn hình
  // Widget bị ẩn khung (hạt "Tại nốt") không tham gia vẽ khung, bấm chọn, quét chọn, bắt dính hay tay nắm.
  const framed = useMemo(() => scene.widgets.filter(hasCanvasFrame), [scene.widgets]);
  const byId = useMemo(() => new Map(framed.map((w) => [w.id, w])), [framed]);
  const sel = selected.map((id) => byId.get(id)).filter((w): w is NonNullable<typeof w> => !!w);
  const single = sel.length === 1 ? sel[0] : null;

  const toPt = (e: { clientX: number; clientY: number }): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const begin = (d: Drag, e: PointerEvent) => {
    drag.current = d; setActive(d.kind);
    svg.current?.setPointerCapture(e.pointerId);
    gesture.begin();
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || isContextClick(e)) return;
    const p = toPt(e), t = e.target as Element;
    const handle = t.getAttribute('data-handle') as Handle | 'rotate' | 'anchor' | null;
    e.preventDefault();
    svg.current?.parentElement?.focus({ preventScroll: true });
    if (handle === 'rotate' && sel.length) {
      const ids = sel.map((w) => w.id), starts = Object.fromEntries(sel.map((w) => [w.id, w.layout]));
      const pivot: [number, number] = single ? toCanvas(single.layout, single.layout.anchor.x * single.layout.width, single.layout.anchor.y * single.layout.height) : groupCenter(sel.map((w) => w.layout));
      const oc = single ? oppositeCorner(single.layout, p) : null, altPivot: [number, number] | null = oc ? [oc.x, oc.y] : null;
      begin({ kind: 'rotate', ids, starts, pivot, a0: pointerAngle(pivot, p), ...(altPivot ? { alt: { pivot: altPivot, a0: pointerAngle(altPivot, p) } } : {}) }, e); return;
    }
    if (handle?.startsWith('edge:')) {
      const edge = shared[Number(handle.slice(5))], a = edge && byId.get(edge.a), b = edge && byId.get(edge.b);
      if (a && b) { begin({ kind: 'edge', edge, a: a.layout, b: b.layout }, e); return; }
    }
    if (handle === 'anchor' && single && advanced) { begin({ kind: 'anchor', id: single.id, start: single.layout }, e); return; }
    if (handle && single && single.type !== 'COMP') { begin({ kind: 'resize', handle: handle as Handle, id: single.id, start: single.layout }, e); return; }
    const hit = hitTest(framed, p, locked), add = e.shiftKey || e.ctrlKey || e.metaKey; // Shift hoặc Ctrl/⌘: cộng/bớt khỏi vùng chọn
    if (!hit) {
      if (!add) onSelect([]);
      drag.current = { kind: 'marquee', p0: p, base: add ? [...selected] : [] }; setActive('marquee'); setBox(null);
      svg.current?.setPointerCapture(e.pointerId); return;
    }
    if (add) { onSelect(selected.includes(hit.id) ? selected.filter((x) => x !== hit.id) : [...selected, hit.id]); return; }
    const ids = selected.includes(hit.id) ? selected.filter((id) => !locked.has(id)) : [hit.id];
    if (!selected.includes(hit.id)) onSelect(ids);
    begin({ kind: 'move', p0: p, primary: hit.id, starts: Object.fromEntries(ids.map((id) => [id, byId.get(id)!.layout])), moved: false }, e);
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const p = toPt(e), d = drag.current;
    if (!d) { const h = hitTest(framed, p, locked); setHover(h ? h.id : null); return; }
    if (d.kind === 'marquee') {
      const r = { x: Math.min(d.p0.x, p.x), y: Math.min(d.p0.y, p.y), width: Math.abs(p.x - d.p0.x), height: Math.abs(p.y - d.p0.y) };
      if (r.width < 3 * k && r.height < 3 * k) return;
      setBox(r);
      const hits = marqueeHits(framed, r, locked);
      onSelect([...new Set([...d.base, ...hits])]);
      return;
    }
    if (d.kind === 'move') {
      if (!d.moved && Math.hypot(p.x - d.p0.x, p.y - d.p0.y) < 3 * k) return; // nhấp không phải kéo
      d.moved = true;
      const s0 = d.starts[d.primary];
      const others = framed.filter((w) => w.visible && !(w.id in d.starts)).map((w) => w.layout);
      const r = snap({
        moving: s0, to: { x: s0.x + p.x - d.p0.x, y: s0.y + p.y - d.p0.y }, from: { x: s0.x, y: s0.y }, others, canvas: { width: W, height: H },
        grid: { enabled: snapping.gridEnabled, size: snapping.gridSize }, guides: snapping.smartGuidesEnabled, threshold: 5 * k, alt: e.altKey, shift: e.shiftKey,
      });
      const dx = Math.round(r.x) - s0.x, dy = Math.round(r.y) - s0.y;
      setGuides({ g: r.guides, s: r.spacings });
      onLayouts(Object.fromEntries(Object.entries(d.starts).map(([id, l]) => [id, { x: l.x + dx, y: l.y + dy }])));
    } else if (d.kind === 'resize') {
      // Bắt dính khi đổi cỡ: Alt đã là "co giãn quanh tâm" nên Ctrl/⌘ mới tắt tạm bắt dính.
      const others = framed.filter((w) => w.visible && w.id !== d.id).map((w) => w.layout);
      const r = snapResize(d.start, d.handle, p, { shift: e.shiftKey, alt: e.altKey }, {
        others, canvas: { width: W, height: H }, grid: { enabled: snapping.gridEnabled, size: snapping.gridSize }, guides: snapping.smartGuidesEnabled,
        threshold: 5 * k, off: e.ctrlKey || e.metaKey,
      });
      setGuides({ g: r.guides, s: [] });
      onLayouts({ [d.id]: r.layout });
    } else if (d.kind === 'edge') {
      // Hút vào mép/nửa khung video và widget khác (Ctrl/⌘ tắt tạm), như đổi cỡ một widget.
      const others = framed.filter((w) => w.visible && w.id !== d.edge.a && w.id !== d.edge.b).map((w) => w.layout);
      const raw = d.edge.axis === 'x' ? p.x : p.y;
      const s = snapEdge(d.edge.axis, raw, [d.edge.from, d.edge.to], { others, canvas: { width: W, height: H }, grid: { enabled: snapping.gridEnabled, size: snapping.gridSize }, guides: snapping.smartGuidesEnabled, threshold: 5 * k, off: e.ctrlKey || e.metaKey });
      const r = resizeShared(d.edge.axis, d.a, d.b, s.pos);
      setGuides({ g: s.guide ? [s.guide] : [], s: [] });
      onLayouts({ [d.edge.a]: r.a, [d.edge.b]: r.b });
    } else if (d.kind === 'rotate') {
      const raw = pointerAngle(d.pivot, p) - d.a0;
      if (d.ids.length === 1 && e.altKey && d.alt) { // Alt: quanh góc đối diện — góc đó đứng yên, tâm hình quay quanh nó
        const s = d.starts[d.ids[0]], rot = Math.round(snapAngle(s.rotation + pointerAngle(d.alt.pivot, p) - d.alt.a0, { shift: e.shiftKey }));
        const o = round(rotateAbout(s, { x: d.alt.pivot[0], y: d.alt.pivot[1] }, rot - s.rotation));
        onLayouts({ [d.ids[0]]: { x: o.x, y: o.y, rotation: o.rotation } });
      } else if (d.ids.length === 1) {
        const s = d.starts[d.ids[0]];
        onLayouts({ [d.ids[0]]: { rotation: Math.round(snapAngle(s.rotation + raw, { shift: e.shiftKey })) } });
      } else {
        const delta = Math.round(snapAngle(raw, { shift: e.shiftKey }));
        const out = rotateGroup(d.ids.map((id) => d.starts[id]), delta);
        onLayouts(Object.fromEntries(d.ids.map((id, i) => [id, round(out[i])])));
      }
    } else if (d.kind === 'anchor') {
      const s = d.start, th = e.altKey ? 0 : (8 * k) / Math.min(s.width, s.height);
      const loc = toWidgetLocal(s, p.x, p.y);
      onLayouts({ [d.id]: setAnchor(s, { x: snapFrac(loc.x / s.width, th), y: snapFrac(loc.y / s.height, th) }) });
    }
  };

  const end = () => {
    if (!drag.current) return;
    const wasMarquee = drag.current.kind === 'marquee';
    drag.current = null; setActive(null); setGuides({ g: [], s: [] }); setBox(null);
    if (!wasMarquee) gesture.end();
  };

  // Chuột phải: lớp trên cùng dưới con trỏ (lớp khoá chỉ khi không có lớp mở khoá nào, để mở khoá được). Chỗ trống giữ menu của trình duyệt.
  const onContextMenu = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!onLayerMenu) return;
    const onHandle = sel.length > 0 && !!(e.target as Element).getAttribute('data-handle');
    const p = toPt(e), hit = onHandle ? null : hitTest(framed, p, locked) ?? hitTest(framed, p);
    if (!hit && !onHandle) return;
    e.preventDefault();
    onLayerMenu(hit?.id ?? null, { x: e.clientX, y: e.clientY }, e.currentTarget);
  };

  // Bàn phím: mũi tên dịch 1 pt (Shift 10 pt), Esc bỏ chọn. Các lần bấm liên tiếp gộp thành một bước (MERGE_WINDOW_MS của store).
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && selected.length) { e.preventDefault(); onSelect([]); return; }
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!dir || !sel.length) return;
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    onLayouts(Object.fromEntries(sel.filter((w) => !locked.has(w.id)).map((w) => [w.id, { x: w.layout.x + dir[0] * step, y: w.layout.y + dir[1] * step }])));
  };

  const px = (n: number) => n * k;
  const transform = (l: WidgetLayout) => {
    const ax = l.anchor.x * l.width, ay = l.anchor.y * l.height;
    return `translate(${l.x + ax} ${l.y + ay}) rotate(${l.rotation}) translate(${-ax} ${-ay})`;
  };
  const shared = useMemo(() => sharedEdges(sel.filter((w) => !locked.has(w.id))), [sel, locked]);
  const groupBox = sel.length > 1 ? unionBounds(sel.map((w) => w.layout)) : null;
  const readout = single && active ? readoutFor(active, single.layout, i18n) : null;
  const chipAt = single ? rotatedBounds(single.layout) : groupBox;

  return (
    <div className="absolute inset-0 outline-none" tabIndex={0} role="group" aria-label={i18n.t('web.editor.canvas')} aria-describedby="editor-keys" onKeyDown={onKey} onContextMenu={onContextMenu} data-testid="editor-overlay">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full touch-none select-none overflow-visible"
        style={{ cursor: active === 'move' ? 'move' : active === 'rotate' ? 'grabbing' : hover ? 'move' : 'default' }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={end} onPointerCancel={end} onPointerLeave={() => { if (!drag.current) setHover(null); }}
        onDoubleClick={(e) => {
          const t = (e.target as Element).getAttribute('data-handle');
          if (t === 'rotate' && sel.length) { gesture.begin(); onLayouts(Object.fromEntries(sel.map((w) => [w.id, { rotation: 0 }]))); gesture.end(); return; }
          const hit = !t && onEditPoints ? hitTest(framed, toPt(e), locked) : null;
          if (hit) onEditPoints!(hit.id);
        }}>
        <g fill="none" stroke="rgb(var(--guide))" vectorEffect="non-scaling-stroke">
          {/* Cơ bản: sân khấu sạch (D-57), chỉ viền widget đang rê chuột và widget đang chọn. Nâng cao: khung chờ của mọi widget. */}
          {/* Khung chờ: chấm mảnh, nhạt; rê chuột thì nét liền. Widget khoá: nét liền rất nhạt, không bao giờ nổi khi rê. */}
          {framed.filter((w) => w.visible && !selected.includes(w.id) && (advanced || (w.id === hover && !active))).map((w) => {
            const hot = w.id === hover && !active, lk = locked.has(w.id);
            return <rect key={w.id} data-testid="idle-outline" transform={transform(w.layout)} width={w.layout.width} height={w.layout.height}
              strokeOpacity={hot ? 0.9 : lk ? 0.2 : 0.3} strokeWidth={hot ? 1.5 : 1} strokeDasharray={hot || lk ? undefined : '1 3'} strokeLinecap="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />;
          })}
          {box && <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="rgb(var(--guide))" fillOpacity={0.08} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" pointerEvents="none" data-testid="marquee" />}
          {groupBox && <rect x={groupBox.x} y={groupBox.y} width={groupBox.width} height={groupBox.height} stroke="rgb(var(--accent))" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" pointerEvents="none" data-testid="group-box" />}
          {sel.map((w) => <rect key={w.id} transform={transform(w.layout)} width={w.layout.width} height={w.layout.height} stroke="rgb(var(--accent))" strokeWidth={1.5} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" pointerEvents="none" data-testid="sel-frame" />)}
          {guides.g.map((g, i) => g.axis === 'x' // `rot`: đường dọc cạnh nghiêng của widget cùng góc (T-68), vẽ trong hệ xoay quanh gốc canvas
            ? <line key={`g${i}`} x1={g.pos} x2={g.pos} y1={g.from} y2={g.to} strokeWidth={1.5} vectorEffect="non-scaling-stroke" transform={g.rot ? `rotate(${g.rot})` : undefined} />
            : <line key={`g${i}`} y1={g.pos} y2={g.pos} x1={g.from} x2={g.to} strokeWidth={1.5} vectorEffect="non-scaling-stroke" transform={g.rot ? `rotate(${g.rot})` : undefined} />)}
          {guides.s.map((s, i) => s.gaps.map(([a, b], j) => s.axis === 'x'
            ? <path key={`s${i}${j}`} d={`M${a} ${s.at}H${b}M${a} ${s.at - px(4)}V${s.at + px(4)}M${b} ${s.at - px(4)}V${s.at + px(4)}`} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            : <path key={`s${i}${j}`} d={`M${s.at} ${a}V${b}M${s.at - px(4)} ${a}H${s.at + px(4)}M${s.at - px(4)} ${b}H${s.at + px(4)}`} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />))}
        </g>
        {single && !locked.has(single.id) && (
          <g transform={transform(single.layout)}>
            <line x1={single.layout.width / 2} x2={single.layout.width / 2} y1={0} y2={-px(22)} stroke="rgb(var(--guide))" vectorEffect="non-scaling-stroke" pointerEvents="none" />
            <circle data-handle="rotate" cx={single.layout.width / 2} cy={-px(22)} r={px(5)} fill="white" stroke="rgb(var(--guide))" strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: active === 'rotate' ? 'grabbing' : 'grab' }}>
              <title>{i18n.t('web.editor.rotateHandle')}</title>
            </circle>
            {/* Lớp precomp (D-69) luôn đúng cỡ khung: không có tay nắm đổi cỡ (phóng to/thu nhỏ bằng Tỉ lệ trên timeline). */}
            {single.type !== 'COMP' && HANDLES.map((h) => {
              const [fx, fy] = frac(h), s = px(8);
              return <rect key={h} data-handle={h} x={fx * single.layout.width - s / 2} y={fy * single.layout.height - s / 2} width={s} height={s}
                fill="white" stroke="rgb(var(--guide))" strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: cursorFor(h, single.layout.rotation) }} />;
            })}
            {/* Điểm neo: tâm xoay, kéo để đổi (hút về góc/cạnh/tâm, Alt tự do). */}
            <g transform={`translate(${single.layout.anchor.x * single.layout.width} ${single.layout.anchor.y * single.layout.height})`}>
              {advanced
                ? <circle data-handle="anchor" r={px(5)} fill="white" fillOpacity={0.85} stroke="rgb(var(--guide))" strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: 'crosshair' }}>
                    <title>{i18n.t('web.editor.anchorHandle')}</title>
                  </circle>
                : <circle r={px(2)} fill="rgb(var(--guide))" pointerEvents="none" />}
              {advanced && <path d={`M${-px(8)} 0H${px(8)}M0 ${-px(8)}V${px(8)}`} stroke="rgb(var(--guide))" vectorEffect="non-scaling-stroke" pointerEvents="none" />}
            </g>
          </g>
        )}
        {shared.map((s, i) => {
          const m = (s.from + s.to) / 2, hs = px(8), long = Math.min(px(28), (s.to - s.from) * 0.5);
          const x = s.axis === 'x' ? s.pos : m, y = s.axis === 'x' ? m : s.pos;
          return (
            <rect key={`edge${i}`} data-handle={`edge:${i}`} data-testid={`shared-edge-${i}`} x={x - (s.axis === 'x' ? hs / 2 : long / 2)} y={y - (s.axis === 'x' ? long / 2 : hs / 2)}
              width={s.axis === 'x' ? hs : long} height={s.axis === 'x' ? long : hs} rx={px(2)} fill="white" stroke="rgb(var(--guide))" strokeWidth={1.5} vectorEffect="non-scaling-stroke"
              style={{ cursor: s.axis === 'x' ? 'ew-resize' : 'ns-resize' }}><title>{i18n.t('web.editor.sharedEdge')}</title></rect>
          );
        })}
        {groupBox && (
          <g>
            <line x1={groupBox.x + groupBox.width / 2} x2={groupBox.x + groupBox.width / 2} y1={groupBox.y} y2={groupBox.y - px(22)} stroke="rgb(var(--guide))" vectorEffect="non-scaling-stroke" pointerEvents="none" />
            <circle data-handle="rotate" cx={groupBox.x + groupBox.width / 2} cy={groupBox.y - px(22)} r={px(5)} fill="white" stroke="rgb(var(--guide))" strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: 'grab' }}>
              <title>{i18n.t('web.editor.rotateGroup')}</title>
            </circle>
          </g>
        )}
      </svg>
      {/* Số đo khi kéo: chữ của giao diện (không phải của video), đặt ngay dưới khung bao. */}
      {readout && chipAt && (
        <span className={`${CHIP} z-10 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 text-xs`} style={{ ...CHIP_COLORS,
          left: `${((chipAt.x + chipAt.width / 2) / W) * 100}%`, top: `calc(${((chipAt.y + chipAt.height) / H) * 100}% + 8px)` }} data-testid="editor-readout">{readout}</span>
      )}
      {guides.s.map((s, i) => s.gaps.map(([a, b], j) => (
        <span key={`l${i}${j}`} className={`${CHIP} -translate-x-1/2 -translate-y-1/2 px-1 text-xs leading-4`}
          style={s.axis === 'x' ? { ...CHIP_COLORS, left: `${((a + b) / 2 / W) * 100}%`, top: `calc(${(s.at / H) * 100}% - 10px)` } : { ...CHIP_COLORS, left: `calc(${(s.at / W) * 100}% + 18px)`, top: `${((a + b) / 2 / H) * 100}%` }}>
          {i18n.number(Math.round(s.gap))}
        </span>
      )))}
      <span className="sr-only" aria-live="polite">{single ? i18n.t('web.editor.selectedOne', { name: name(single.id), x: i18n.number(single.layout.x), y: i18n.number(single.layout.y) }) : sel.length > 1 ? i18n.t('web.editor.selectedMany', { n: sel.length }) : ''}</span>
    </div>
  );
}

function unionBounds(ls: WidgetLayout[]) {
  const bs = ls.map(rotatedBounds);
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return { x, y, width: Math.max(...bs.map((b) => b.x + b.width)) - x, height: Math.max(...bs.map((b) => b.y + b.height)) - y };
}
function groupCenter(ls: WidgetLayout[]): [number, number] {
  const b = unionBounds(ls); return [b.x + b.width / 2, b.y + b.height / 2];
}
function readoutFor(kind: Drag['kind'], l: WidgetLayout, i18n: { number(n: number): string }): string {
  if (kind === 'rotate') return `${i18n.number(l.rotation)}°`;
  if (kind === 'resize') return `${i18n.number(l.width)} × ${i18n.number(l.height)}`;
  if (kind === 'anchor') return `${i18n.number(Math.round(l.anchor.x * 100))}% · ${i18n.number(Math.round(l.anchor.y * 100))}%`;
  return `${i18n.number(l.x)}, ${i18n.number(l.y)}`;
}
