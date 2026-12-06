// D-66: trường, nhãn và dòng Timeline của khoá phần tử el:.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createI18n } from '@dawviz/i18n';
import { elField, elLabel, elPathFrom, fieldOf, staticValue } from './animateFields.ts';
import { rowLabel, timelineRows, groupLabelKey } from './timelineRows.ts';
import { pasteIntoWidget } from './timeline.ts';
import vi from '../../../../locales/vi.json' with { type: 'json' };
import en from '../../../../locales/en.json' with { type: 'json' };

test('elPathFrom: chỉ số nhập từ 1, khoảng ngược đảo, quá 256 phần tử cắt; Tất cả = *', () => {
  assert.equal(elPathFrom('bar', 'all', 1, 1, 'color'), 'el:bar[*].color');
  assert.equal(elPathFrom('char', 'one', 3, 0, 'dy'), 'el:char[2].dy');
  assert.equal(elPathFrom('word', 'range', 5, 2, 'scale'), 'el:word[1..4].scale');
  assert.equal(elPathFrom('line', 'range', 2, 2, 'rotate'), 'el:line[1].rotate');
  assert.equal(elPathFrom('track', 'range', 1, 999, 'opacity'), 'el:track[0..255].opacity');
  assert.equal(elPathFrom('bar', 'one', NaN, 0, 'dx'), 'el:bar[0].dx');
});

test('trường, giá trị trung tính, nhãn và dòng nhóm Phần tử', () => {
  assert.deepEqual(elField('el:bar[1].color')?.kind, 'color'); assert.equal(elField('el:bar[1].dy')?.kind, 'number'); assert.equal(elField('opacity'), null);
  assert.equal(fieldOf('TEXT', 'el:char[0].dx')?.path, 'el:char[0].dx'); assert.equal(fieldOf('TIME_BAR', 'el:char[0].dx'), undefined);
  assert.equal(staticValue({ layout: { x: 0, y: 0, width: 1, height: 1, rotation: 0 } as never, properties: {} }, 'el:bar[*].scale'), 100);
  const tv = createI18n({ locale: 'vi', catalogs: { vi, en } } as never), te = createI18n({ locale: 'en', catalogs: { vi, en } } as never);
  assert.equal(elLabel(tv, 'el:bar[2..7].color'), 'Cột 3–8 · Màu');
  assert.equal(elLabel(te, 'el:char[0].opacity'), 'Character 1 · Opacity');
  assert.equal(elLabel(tv, 'el:track[*].dy'), 'Mọi track · Dời dọc');
  const rows = timelineRows('AUDIO_SPECTRUM', { 'el:bar[2..7].color': { keys: [{ at: { sec: 0 }, value: '#ffffff' }] }, opacity: { keys: [{ at: { sec: 0 }, value: 1 }] } } as never);
  const el = rows.filter((r) => r.group === 'elements');
  assert.deepEqual(el.map((r) => r.id), ['el:bar[2..7].color']); assert.equal(rowLabel(tv, el[0]), 'Cột 3–8 · Màu');
  assert.equal(groupLabelKey('elements', () => false), 'web.timeline.group.elements');
  assert.equal(timelineRows('AUDIO_SPECTRUM', {}).some((r) => r.group === 'elements'), false);
});

test('dán keyframe vào widget: nhận khoá el: hợp loại widget, bỏ khoá loại khác', () => {
  const clip = { kind: {}, keys: [{ path: 'el:char[0].dy', dt: 0, key: { at: { sec: 0 }, value: 5 } }, { path: 'el:bar[0].dy', dt: 0, key: { at: { sec: 0 }, value: 5 } }] };
  const r = pasteIntoWidget({ type: 'TEXT', animate: {} }, clip as never, 1, 10);
  assert.ok(r.changes['el:char[0].dy']); assert.equal(r.changes['el:bar[0].dy'], undefined);
});
