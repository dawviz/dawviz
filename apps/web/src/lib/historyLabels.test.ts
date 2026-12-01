// T-07 bước 2b: nhãn danh sách lịch sử dựng lúc hiển thị từ loại lệnh + tham số, qua locales/; đổi ngôn ngữ thì nhãn đổi theo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createI18n } from '@dawviz/i18n';
import { DEFAULT_BRIGHTNESS, DEFAULT_TEXT_STYLES, defaultScene } from '@dawviz/render-core';
import { createStore } from './store.ts';
import * as C from './commands.ts';
import { describeCommand, historyItems } from './historyLabels.ts';
import { videoStyleBase, sceneForStyle, noteStylePreset } from './videoScenes.ts';

const cat = (c: string) => JSON.parse(fs.readFileSync(new URL(`../../../../locales/${c}.json`, import.meta.url), 'utf8'));
const i18n = createI18n({ locale: 'en', fallback: 'en', catalogs: { en: cat('en'), vi: cat('vi') } });
const names: Record<string, string> = { a: 'Lead', b: 'Bass' };
const ctx = { i18n, trackName: (id: string) => names[id] ?? id };
const doc = (): C.Doc => ({ videoStyle: 'paper', scene: sceneForStyle('paper', { base: videoStyleBase('paper'), tracks: {} }, {}), brightness: { a: { ...DEFAULT_BRIGHTNESS } }, order: ['a', 'b'], hidden: [], solo: [] });
const base = (d: C.Doc) => C.pianoOf(d.scene)!.properties.noteStyle.base;

test('nhãn kiểu "trước → sau" theo ngôn ngữ: Opacity 0.70 → 0.85 / Độ đục 0,70 → 0,85', () => {
  let t = 0; const s = createStore<C.Doc>(doc(), { now: () => (t += 5000) }); // cách nhau > 600 ms nên không gộp
  s.dispatch(C.patchNoteStyle(s.get(), { ...base(s.get()), opacity: 0.7 }));
  s.dispatch(C.patchNoteStyle(s.get(), { ...base(s.get()), opacity: 0.85 }));
  const [first, second] = s.state().history.timeline;
  i18n.setLocale('en');
  assert.equal(describeCommand(first, ctx), 'Opacity 1 → 0.70'); // số nguyên không thêm .00
  assert.equal(describeCommand(second, ctx), 'Opacity 0.70 → 0.85');
  i18n.setLocale('vi');
  assert.equal(describeCommand(second, ctx), 'Độ đục 0,70 → 0,85');
  i18n.setLocale('en');
});

test('mọi loại lệnh có nhãn đã dịch (en và vi), không lộ khoá thô, không "undefined"', () => {
  const s = createStore<C.Doc>(doc());
  const go = (f: (d: C.Doc) => C.Cmd | null) => s.dispatch(f(s.get()));
  go((d) => C.patchNoteStyle(d, { ...base(d), opacity: 0.5, glow: 0.2 }));            // nhiều trường
  go((d) => C.patchNoteStyle(d, { ...base(d), colorMode: 'pitch' }));                  // giá trị chữ dịch được
  go((d) => C.applyNotePreset(d, noteStylePreset('neon'), 'neon'));
  go((d) => C.patchKeyboard(d, { ...C.pianoOf(d.scene)!.properties.keyboard, enabled: true }));
  go((d) => C.patchTrackStyle(d, 'a', { opacity: 0.4 })); go((d) => C.patchTrackStyle(d, 'a', null));
  go((d) => C.patchBrightness(d, 'a', { ...d.brightness.a, source: 'volume' } as any));
  go((d) => C.toggleHidden(d, 'a')); go((d) => C.toggleHidden(d, 'a')); go((d) => C.toggleSolo(d, 'b')); go((d) => C.toggleSolo(d, 'b'));
  go((d) => C.setAllHidden(d, true)); go((d) => C.setAllHidden(d, false)); go((d) => C.moveTrack(d, 'a', 1));
  go((d) => C.setVideoStyle(d, 'default')); go((d) => C.loadPreset(d, defaultScene('9:16'))); go((d) => C.setVideoStyle(d, 'paper'));
  go((d) => C.patchLayout(d, 'piano-roll', { x: 100, width: 300 })); go((d) => C.patchLayout(d, 'piano-roll', { x: 120 }));
  go((d) => C.patchWidgetProps(d, 'piano-roll', { lookaheadSeconds: 5 })); go((d) => C.setWidgetVisible(d, 'track-info', false)); go((d) => C.setWidgetTracks(d, 'track-info', 'MANUAL', [0])); go((d) => C.renameWidget(d, 'track-info', 'Tiêu đề')); go((d) => C.reorderZ(d, 'piano-roll', 'front'));
  go((d) => C.moveLayer(d, C.layerOrder(d.scene).at(-1)!, 0)); go((d) => C.toggleSolo(d, 'b')); go((d) => C.clearSolo(d));
  go((d) => C.toggleAllWidgetsVisible(d)); go((d) => C.toggleAllWidgetsVisible(d));
  go((d) => C.patchSnapping(d, { gridSize: 16 }));
  // T-126: kiểu chữ chép từ thư viện, đổi tên, xoá
  go((d) => C.setTextStyles(d, { ...(d.scene.textStyles ?? DEFAULT_TEXT_STYLES), mine: { ...DEFAULT_TEXT_STYLES.title, name: 'Mine' } }, 'track-info', 'titleStyle', { styleId: 'mine' }, 'library'));
  go((d) => C.renameTextStyle(d, 'mine', 'Mine 2')); go((d) => C.deleteTextStyle(d, 'mine'));
  const tl = s.state().history.timeline;
  assert.ok(tl.length >= 22);
  const en: string[] = [], vi: string[] = [];
  for (const c of tl) { i18n.setLocale('en'); en.push(describeCommand(c, ctx)); i18n.setLocale('vi'); vi.push(describeCommand(c, ctx)); }
  i18n.setLocale('en');
  for (const [i, c] of tl.entries()) for (const [loc, text] of [['en', en[i]], ['vi', vi[i]]]) {
    assert.ok(text && !/undefined|\{|\}|\bweb\.|\bNaN\b/.test(text), `${c.type}/${loc}: "${text}"`);
  }
  assert.equal(en[0], 'Note style: 2 changes'); assert.equal(vi[0], 'Kiểu nốt: 2 thay đổi');
  assert.match(en[1], /^Color pitch|^Colour|^Color/i); assert.notEqual(en[1], vi[1]);
  assert.equal(en[2], 'Note style set: Neon');
  assert.equal(en.find((t) => /Lead/.test(t) && /Hide/.test(t)), 'Hide Lead'); assert.ok(vi.includes('Ẩn Lead'));
  assert.ok(en.includes('Move Lead: position 1 → 2'));
  assert.ok(en.some((t) => /^Video style: Paper → Dark$|^Video style: .+ → .+$/.test(t)));
  const differing = en.filter((t, i) => t !== vi[i]).length;
  assert.ok(differing >= en.length - 4, `chỉ ${differing}/${en.length} nhãn đổi theo ngôn ngữ`);
});

test('danh sách: mới nhất ở trên, mốc đầu "Mở dự án" ở cuối, các bước làm lại đánh dấu mờ', () => {
  const s = createStore<C.Doc>(doc());
  for (const id of ['a', 'b', 'a']) s.dispatch(C.toggleHidden(s.get(), id));
  s.jumpTo(1);
  const h = s.state().history;
  const items = historyItems(h, (i) => describeCommand(h.timeline[i], ctx), i18n.t('web.hist.origin'));
  assert.deepEqual(items.map((i) => [i.position, i.redo]), [[3, true], [2, true], [1, false], [0, false]]);
  assert.deepEqual(items.map((i) => i.label), ['Show Lead', 'Hide Bass', 'Hide Lead', 'Open project']);
  i18n.setLocale('vi');
  assert.equal(historyItems(h, (i) => describeCommand(h.timeline[i], ctx), i18n.t('web.hist.origin')).at(-1)!.label, 'Mở dự án');
  i18n.setLocale('en');
});

test('vạch phát (T-71): kẹp 0,05–0,95, kéo liên tiếp gộp một bước, nhãn theo phần trăm', () => {
  let t = 0; const s = createStore<C.Doc>(doc(), { now: () => (t += 100) }); // cách nhau < 600 ms: gộp
  s.dispatch(C.setPlayheadRatio(s.get(), 0.4));
  s.dispatch(C.setPlayheadRatio(s.get(), 2));
  assert.equal(C.pianoOf(s.get().scene)!.properties.playheadPositionRatio, 0.95);
  assert.equal(C.setPlayheadRatio(s.get(), 0.95), null); // không đổi → không ghi lịch sử
  const items = s.state().history.timeline;
  assert.equal(items.length, 1);
  const before = Math.round(C.pianoOf(doc().scene)!.properties.playheadPositionRatio * 100);
  i18n.setLocale('en'); assert.equal(describeCommand(items[0], ctx), `Playhead position (%) ${before}% → 95%`);
  i18n.setLocale('vi'); assert.equal(describeCommand(items[0], ctx), `Vị trí vạch phát (%) ${before}% → 95%`);
  i18n.setLocale('en');
  s.undo(); assert.equal(C.pianoOf(s.get().scene)!.properties.playheadPositionRatio, before / 100);
});

test('ẩn/hiện vạch phát: một bước hoàn tác, nhãn bật/tắt theo ngôn ngữ', () => {
  const s = createStore<C.Doc>(doc());
  assert.equal(C.setPlayheadVisible(s.get(), true), null); // mặc định đang hiện
  s.dispatch(C.setPlayheadVisible(s.get(), false));
  assert.equal(C.pianoOf(s.get().scene)!.properties.playheadVisible, false);
  const [item] = s.state().history.timeline;
  i18n.setLocale('vi'); assert.match(describeCommand(item, ctx), /^Hiện vạch phát .+ → .+$/);
  i18n.setLocale('en'); assert.match(describeCommand(item, ctx), /^Show playhead .+ → .+$/);
  s.undo(); assert.equal(C.pianoOf(s.get().scene)!.properties.playheadVisible, true);
});

test('patchLayouts: nhãn theo thao tác (dời, đổi cỡ, xoay, điểm neo tên chuẩn), tên widget theo ngôn ngữ, không JSON', () => {
  let t = 0; const s = createStore<C.Doc>(doc(), { now: () => (t += 5000) });
  const id = C.pianoOf(s.get().scene)!.id, L = () => C.pianoOf(s.get().scene)!.layout;
  const wctx = { ...ctx, widgetName: (w: string) => (w === id ? 'Piano roll' : w) };
  s.dispatch(C.patchLayouts(s.get(), { [id]: { x: 130, y: 168 } }));
  s.dispatch(C.patchLayouts(s.get(), { [id]: { width: 690, height: 400 } }));
  s.dispatch(C.patchLayouts(s.get(), { [id]: { rotation: 30 } }));
  s.dispatch(C.patchLayouts(s.get(), { [id]: { anchor: { x: 0, y: 0.5 }, x: L().x + 3 } }));
  s.dispatch(C.patchLayouts(s.get(), { [id]: { anchor: { x: 0.25, y: 0.5 } } }));
  const other = s.get().scene.widgets.find((w) => w.id !== id);
  if (other) s.dispatch(C.patchLayouts(s.get(), { [id]: { rotation: 45 }, [other.id]: { rotation: 15 } }));
  const tl = s.state().history.timeline;
  i18n.setLocale('en');
  const en = tl.map((c) => describeCommand(c, wctx));
  assert.deepEqual(en.slice(0, 5), ['Move Piano roll to 130, 168', 'Resize Piano roll to 690 × 400', 'Rotate Piano roll 0° → 30°', 'Anchor of Piano roll: Middle left', 'Anchor of Piano roll: 25% · 50%']);
  if (other) assert.equal(en[5], 'Rotate 2 widgets');
  i18n.setLocale('vi');
  assert.equal(describeCommand(tl[0], wctx), 'Dời Piano roll tới 130, 168');
  assert.equal(describeCommand(tl[3], wctx), 'Điểm neo của Piano roll: Giữa trái');
  i18n.setLocale('en');
  // một lệnh cho nhiều widget là MỘT bước hoàn tác
  if (other) { const before = s.state().history.position; s.undo(); assert.equal(s.state().history.position, before - 1); }
});

test('dải cao độ: Fit/Custom, min ≤ max, kẹp 0–127, không đổi thì null, nhãn dùng tên nốt, hoàn tác được', () => {
  const s = createStore<C.Doc>(doc());
  const p0 = C.pitchRangeOf(C.pianoOf(s.get().scene)!.properties);
  assert.deepEqual(p0, { mode: 'CUSTOM', min: 21, max: 108 }); // mặc định: đủ 88 phím
  assert.equal(C.setPitchRange(s.get(), p0), null);
  s.dispatch(C.setPitchRange(s.get(), { mode: 'CUSTOM', min: 72, max: 36 })); // đảo → sắp lại
  assert.deepEqual(C.pitchRangeOf(C.pianoOf(s.get().scene)!.properties), { mode: 'CUSTOM', min: 36, max: 72 });
  s.dispatch(C.setPitchRange(s.get(), { mode: 'FIT_CONTENT', min: 36, max: 72 }));
  const items = s.state().history.timeline;
  i18n.setLocale('en'); assert.equal(describeCommand(items[items.length - 1], ctx), 'Pitch range A0–C8 → Fit content'); // hai lần chỉnh liên tiếp gộp một bước (mergeKey)
  assert.equal(items.length, 1);
  s.undo();
  assert.deepEqual(C.pitchRangeOf(C.pianoOf(s.get().scene)!.properties), p0);
});

test('cách nốt chạy và thời gian hiển thị: hoàn tác được, nhãn đủ thông tin, kẹp 0,5–60 s', () => {
  const s = createStore<C.Doc>(doc());
  assert.equal(C.pianoOf(s.get().scene)!.properties.scrollMode, 'SCROLL');
  assert.equal(C.setScrollMode(s.get(), 'SCROLL'), null);
  s.dispatch(C.setScrollMode(s.get(), 'PAGE'));
  s.dispatch(C.setVisibleSeconds(s.get(), 999));
  assert.equal(C.pianoOf(s.get().scene)!.properties.visibleSeconds, 60);
  const items = s.state().history.timeline;
  i18n.setLocale('en'); assert.equal(describeCommand(items[0], ctx), 'Note motion Scroll → Page');
  s.undo(); s.undo();
  assert.equal(C.pianoOf(s.get().scene)!.properties.scrollMode, 'SCROLL');
});

test('Đậm dần khi tới gần (revealFade): hoàn tác được, nhãn lịch sử, bật lại cùng giá trị thì null', () => {
  const s = createStore<C.Doc>(doc());
  assert.equal(C.pianoOf(s.get().scene)!.properties.revealFade, false);
  assert.equal(C.setPageProp(s.get(), 'revealFade', false), null);
  s.dispatch(C.setPageProp(s.get(), 'revealFade', true));
  assert.equal(C.pianoOf(s.get().scene)!.properties.revealFade, true);
  const items = s.state().history.timeline;
  i18n.setLocale('en'); assert.match(describeCommand(items[0], ctx), /Fade in as it nears/);
  s.undo();
  assert.equal(C.pianoOf(s.get().scene)!.properties.revealFade, false);
});

test('setAspect: khung đổi cỡ, widget và bố cục ↺ co giãn theo tỉ lệ, nhãn lịch sử, hoàn tác về đúng như cũ', () => {
  const d0 = doc(); const d: C.Doc = { ...d0, layoutRef: Object.fromEntries(d0.scene.widgets.map((w) => [w.id, w.layout])) }; const before = JSON.stringify(d);
  const s = createStore<C.Doc>(d);
  const [w0, h0] = [d.scene.canvas.designWidth, d.scene.canvas.designHeight];
  s.dispatch(C.setAspect(s.get(), '9:16'));
  const n = s.get(), [w1, h1] = [1080, 1920];
  assert.equal(n.scene.canvas.aspectRatio, '9:16');
  assert.deepEqual([n.scene.canvas.designWidth, n.scene.canvas.designHeight], [w1, h1]);
  const a = d.scene.widgets[0].layout, b = n.scene.widgets[0].layout;
  assert.ok(Math.abs(b.width - a.width * w1 / w0) < 0.01 && Math.abs(b.height - a.height * h1 / h0) < 0.01 && b.rotation === a.rotation);
  const id = d.scene.widgets[0].id;
  assert.ok(Math.abs(n.layoutRef[id].y - d.layoutRef[id].y * h1 / h0) < 0.01);
  assert.equal(describeCommand(s.state().history.timeline[0], ctx), 'Frame ratio 16:9 → 9:16');
  assert.equal(C.setAspect(n, '9:16'), null);   // đang đúng tỉ lệ đó: không ghi mục rỗng
  assert.equal(C.setAspect(n, '4:3'), null);    // tỉ lệ không có trong danh sách
  s.undo();
  assert.equal(JSON.stringify(s.get()), before);
});

test('setCanvasSize: cỡ tuỳ ý kẹp 256–4096, tỉ lệ rút gọn, trùng cỡ thì null, hoàn tác về đúng như cũ', () => {
  const d0 = doc(); const d: C.Doc = { ...d0, layoutRef: Object.fromEntries(d0.scene.widgets.map((w) => [w.id, w.layout])) }; const before = JSON.stringify(d);
  const s = createStore<C.Doc>(d);
  s.dispatch(C.setCanvasSize(s.get(), 1000, 1250));
  assert.deepEqual([s.get().scene.canvas.designWidth, s.get().scene.canvas.designHeight, s.get().scene.canvas.aspectRatio], [1000, 1250, '4:5']);
  s.dispatch(C.setCanvasSize(s.get(), 99999, 10));
  assert.deepEqual([s.get().scene.canvas.designWidth, s.get().scene.canvas.designHeight], [4096, 256]);
  assert.equal(C.setCanvasSize(s.get(), 4096, 256), null);
  assert.equal(C.setCanvasSize(s.get(), NaN, 500), null);
  s.undo(); s.undo();
  assert.equal(JSON.stringify(s.get()), before);
});

test('nhãn lịch sử của keyframe nói rõ việc đã làm (thêm/dời/giá trị/xoá), cả hai ngôn ngữ', () => {
  const s = createStore<C.Doc>(doc());
  const go = (f: (d: C.Doc) => C.Cmd | null) => s.dispatch(f(s.get()));
  const k = (...ks: [number, number][]) => ({ keys: ks.map(([sec, value]) => ({ at: { sec }, value })) });
  go((d) => C.editWidgetAnimation(d, { 'track-info': { animate: { 'layout.x': k([0, 75]), 'layout.y': k([0, 40]) } } }));
  go((d) => C.editWidgetAnimation(d, { 'track-info': { animate: { 'layout.x': k([0, 75], [2, 300]), 'layout.y': k([0, 40], [2, 90]) } } }));
  go((d) => C.editWidgetAnimation(d, { 'track-info': { animate: { 'layout.x': k([0, 75], [3, 300]), 'layout.y': k([0, 40], [3, 90]) } } }));
  go((d) => C.setWidgetAnimate(d, 'track-info', 'scale', k([1, 100])));
  go((d) => C.editWidgetAnimation(d, { 'track-info': { animate: { 'layout.x': null, 'layout.y': null } } }));
  const tl = s.state().history.timeline, text = (loc: string) => { i18n.setLocale(loc as never); return tl.map((c) => describeCommand(c, ctx)); };
  const en = text('en'), vi = text('vi'); i18n.setLocale('en');
  assert.match(en[0], /Position of .*: start|Animate/i);
  assert.match(en[1], /Position of .*: add keyframe at 0:02\.000 \(value 300, 90\)/);
  assert.match(vi[1], /Vị trí của .*: thêm keyframe tại 0:02\.000 \(giá trị 300, 90\)/);
  assert.match(en[2], /move keyframe 0:02\.000 → 0:03\.000/);
  assert.match(en[3], /Scale|scale/);
  assert.match(en[4], /Position|Stop animating/i);
  for (const t of [...en, ...vi]) assert.ok(t && !/undefined|\{|\}|\bweb\.|NaN/.test(t), t);
});

test('setCamera: nhãn bật/tắt camera, gộp các lần chỉnh cùng ô thành một bước, hoàn tác về đúng như cũ', () => {
  const s = createStore<C.Doc>(doc()), before = JSON.stringify(s.get());
  s.dispatch(C.setCamera(s.get(), { zoom: 1.2, x: 0, y: 0, rotation: 0, drift: null, shake: null }, 'zoom'));
  s.dispatch(C.setCamera(s.get(), { zoom: 1.3, x: 0, y: 0, rotation: 0, drift: null, shake: null }, 'zoom'));
  assert.equal(s.state().history.timeline.length, 1, 'cùng ô: một bước');
  assert.equal(s.get().scene.canvas.camera?.zoom, 1.3);
  i18n.setLocale('en'); assert.equal(describeCommand(s.state().history.timeline[0], ctx), 'Changed the camera');
  s.dispatch(C.setCamera(s.get(), null)); assert.equal(s.get().scene.canvas.camera, undefined);
  assert.equal(describeCommand(s.state().history.timeline.at(-1)!, ctx), 'Turned the camera off');
  assert.equal(C.setCamera(s.get(), null), null); // đã không có camera
  s.undo(); s.undo(); assert.equal(JSON.stringify(s.get()), before);
});

test('setWidgetEffects: nhãn bật/tắt, gộp cùng ô, giá trị trung tính thì bỏ hẳn trường, hoàn tác về đúng như cũ', () => {
  const s = createStore<C.Doc>(doc()), id = s.get().scene.widgets[0].id, before = JSON.stringify(s.get());
  const E = (o: object) => ({ blur: 0, brightness: 1, contrast: 1, saturate: 1, hue: 0, vignette: 0, flash: null, ...o }) as never;
  s.dispatch(C.setWidgetEffects(s.get(), id, E({ blur: 3 }), 'blur')); s.dispatch(C.setWidgetEffects(s.get(), id, E({ blur: 5 }), 'blur'));
  assert.equal(s.state().history.timeline.length, 1, 'cùng ô: một bước'); assert.equal(s.get().scene.widgets[0].effects?.blur, 5);
  i18n.setLocale('en'); assert.match(describeCommand(s.state().history.timeline[0], ctx), /^Set effects of /);
  s.dispatch(C.setWidgetEffects(s.get(), id, E({}))); assert.equal(s.get().scene.widgets[0].effects, undefined); assert.match(describeCommand(s.state().history.timeline.at(-1)!, ctx), /^Remove effects of /);
  s.dispatch(C.setWidgetEffects(s.get(), id, E({ reflect: { opacity: 0.2, length: 0.5, gap: 0 } }), 'reflect.opacity')); s.dispatch(C.setWidgetEffects(s.get(), id, E({ reflect: { opacity: 0.4, length: 0.5, gap: 0 } }), 'reflect.opacity'));
  assert.equal(s.get().scene.widgets[0].effects?.reflect?.opacity, 0.4); assert.equal(s.state().history.timeline.length, 3, 'phản chiếu cùng ô: gộp một bước');
  s.undo(); assert.equal(s.get().scene.widgets[0].effects, undefined);
  assert.equal(C.setWidgetEffects(s.get(), 'khong-co', E({ blur: 1 })), null); assert.equal(C.setWidgetEffects(s.get(), id, null), null);
  s.undo(); s.undo(); assert.equal(JSON.stringify(s.get()), before);
});
