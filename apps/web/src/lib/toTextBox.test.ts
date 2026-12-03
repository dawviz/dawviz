// T-138 phần 2: Chuyển thành Ô chữ — giữ chỗ/cỡ/khoảng hiển thị, kiểu theo dòng, đổi chỗ giữ riêng sang chỗ giữ chung, loại không chuyển được có lý do.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWidget, defaultScene, layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION, type TextPrim, type WidgetSpec } from '@dawviz/render-core';
import { canOfferToTextBox, toTextBox } from './toTextBox.ts';
import { demoAst, previewOf, TEXT_TEMPLATES } from './textTemplates.ts';
import { replaceWidget, type Doc } from './commands.ts';

const scene = defaultScene();
const make = (type: WidgetSpec['type'], props: Record<string, unknown> = {}, extra: Partial<WidgetSpec> = {}): WidgetSpec => {
  const w = createWidget(scene, type);
  return { ...w, ...extra, properties: { ...(w.properties as object), ...props } };
};

test('chỉ widget chữ cũ có nút; loại có phần vẽ riêng có lý do', () => {
  assert.equal(canOfferToTextBox('TEXT'), false); assert.equal(canOfferToTextBox('PIANO_ROLL'), false);
  for (const t of ['TRACK_INFO', 'EVENT_COUNTER', 'SECTION', 'KEY_SCALE', 'TEMPO_INFO', 'TIME_BAR', 'LYRICS'] as const) assert.ok(canOfferToTextBox(t), t);
  for (const t of ['TIME_BAR', 'LIVE_TRIGGER', 'CHORD_DETECTION', 'LYRICS', 'BAR_BEAT'] as const) {
    const r = toTextBox(make(t), scene); assert.equal(r.ok, false); assert.equal(!r.ok && r.reason, t);
  }
  const tempo = toTextBox(make('TEMPO_INFO'), scene); assert.equal(!tempo.ok && tempo.reason, 'tempoCurve');
  const flat = toTextBox(make('TEMPO_INFO', { showCurve: false }), scene);
  assert.ok(flat.ok && flat.lost.includes('flash'));
});

test('Tên bài và nghệ sĩ: hai dòng, kiểu theo dòng, giữ id/chỗ/khoảng hiển thị/keyframe bố cục; keyframe thuộc tính riêng bỏ', () => {
  const w = make('TRACK_INFO', { titleText: '', artistText: 'by {artist}', artistStyle: { size: 30 } }, {
    id: 'ti', name: 'Tiêu đề', visibility: { ranges: [{ from: 2, to: 6 }] }, layout: { ...createWidget(scene, 'TRACK_INFO').layout, x: 11, y: 22, width: 333, height: 99 },
    animate: { 'layout.x': { kind: 'keys', keys: [] } as never, 'titleText': { kind: 'keys', keys: [] } as never },
  });
  const r = toTextBox(w, scene);
  assert.ok(r.ok);
  if (!r.ok) return;
  const p = r.widget.properties as Record<string, unknown>;
  assert.equal(r.widget.type, 'TEXT'); assert.equal(r.widget.id, 'ti'); assert.equal(r.widget.name, 'Tiêu đề');
  assert.deepEqual(r.widget.layout, w.layout); assert.deepEqual(r.widget.visibility, w.visibility);
  assert.equal(p.text, '{title}\nby {artist}');
  assert.deepEqual(p.style, { styleId: 'title' }); assert.deepEqual(p.lineStyles, [{}, { styleId: 'subtitle', size: 30 }]);
  assert.deepEqual(Object.keys(r.widget.animate ?? {}), ['layout.x']); assert.ok(r.lost.includes('keys'));
});

test('Bộ đếm: dòng bật thành dòng chữ, {pct} giữ "%" và số chữ số thập phân, khoảng cách dòng thành leading', () => {
  const w = make('EVENT_COUNTER', { decimals: 1, lineHeight: 2, lines: { played: { enabled: true, template: '{played}/{total} ({pct})' }, total: { enabled: false, template: 'x' }, progress: { enabled: true, template: 'P {events_pct}' }, tempo: { enabled: false, template: '' } } });
  const r = toTextBox(w, scene); assert.ok(r.ok);
  const p = r.ok ? r.widget.properties as Record<string, unknown> : {};
  assert.equal(p.text, '{played}/{total} ({pct:0.0}%)\nP {events_pct:0.0}%');
  assert.equal((p.style as { leading: number }).leading, 2);
});

test('Đoạn và Giọng: chỗ giữ riêng đổi sang chỗ giữ chung (giữ định dạng); bản sau khi đọc preset không có cảnh báo chỗ giữ lạ', () => {
  const sec = toTextBox(make('SECTION'), scene);
  assert.ok(sec.ok);
  const sp = sec.ok ? sec.widget.properties as Record<string, unknown> : {};
  assert.equal(sp.text, '{section}\nNext: {next_section} in {next_section_in:m:ss}'); assert.ok(sec.ok && sec.lost.includes('fade'));
  const key = toTextBox(make('KEY_SCALE'), scene);
  const kp = key.ok ? key.widget.properties as Record<string, unknown> : {};
  assert.equal(kp.text, '{key} {scale}\nConfidence {key_confidence}'); assert.ok(key.ok && key.lost.includes('noKey'));
  for (const r of [sec, key]) {
    if (!r.ok) continue;
    const out = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [r.widget] });
    assert.deepEqual(out.warnings.filter((x) => /placeholder|chỗ giữ/i.test(x.message)), [], JSON.stringify(out.warnings));
  }
});

test('chữ vẽ ra như widget cũ: Ô chữ thay Tên đoạn hiện cùng tên đoạn trên dự án mẫu', () => {
  const tpl = TEXT_TEMPLATES.find((t) => t.id === 'SECTION')!, pv = previewOf(tpl, scene), ast = demoAst();
  const old = pv.scene.widgets[0], conv = toTextBox(old, pv.scene);
  assert.ok(conv.ok);
  if (!conv.ok) return;
  const strs = (w: WidgetSpec) => layoutFrame({ ...pv.scene, widgets: [w] }, pv.derived, ast, 4.5)[0].prims.filter((p): p is TextPrim => p.kind === 'text').map((p) => p.text).join('|');
  assert.match(strs(conv.widget), /Chorus/); assert.match(strs(old), /Chorus/);
});

test('lệnh thay widget: một bước, giữ vị trí trong danh sách lớp, hoàn tác trả lớp cũ', () => {
  const a = make('TRACK_INFO', {}, { id: 'a' }), b = make('SECTION', {}, { id: 'b' }), c = make('TEXT', {}, { id: 'c' });
  const d = { scene: { ...scene, widgets: [a, b, c] }, propsRef: {} } as unknown as Doc;
  const r = toTextBox(b, d.scene); assert.ok(r.ok);
  const cmd = replaceWidget(d, r.ok ? r.widget : b)!;
  const d2 = cmd.redo(d);
  assert.deepEqual(d2.scene.widgets.map((w) => [w.id, w.type]), [['a', 'TRACK_INFO'], ['b', 'TEXT'], ['c', 'TEXT']]);
  assert.deepEqual(cmd.undo(d2).scene.widgets.map((w) => w.type), ['TRACK_INFO', 'SECTION', 'TEXT']);
});
