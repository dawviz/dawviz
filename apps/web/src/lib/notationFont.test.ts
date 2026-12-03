// T-94: phông SMuFL của người dùng cho Bản nhạc: đọc bằng fontkit, kiểm glyph SMuFL, lỗi có mã, dựng bằng phông đó, gói mang theo tài nguyên.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fontkit from 'fontkit';
import { DEFAULT_NOTATION, type NotationProps, type TempoPoint } from '@dawviz/render-core';
import { readUserFont, registerUserFont, userFontFamily, UserFontError, SMUFL_REQUIRED } from './notation/userFont.ts';
import { buildNotation, tickToSecFn, type NotationNote } from './notation/buildNotation.ts';
import { notationFontId } from './notation/key.ts';
import { NOTATION_FONTS } from './notation/notationFonts.generated.ts';
import { glyphPath } from './notation/glyphTable.ts';
import { referencedAssets } from './sessionAssets.ts';

const vf = async (file: string, name: string): Promise<Uint8Array> => {
  const u = (await import(new URL(`../../../../node_modules/vexflow/build/esm/src/fonts/${file}`, import.meta.url).href))[name] as string; // phông SMuFL nhúng trong VexFlow (OFL)
  return new Uint8Array(Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
};
const ID = (c: string) => 'sha256:' + c.repeat(64);
const T: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120, timeSigNumerator: 4, timeSigDenominator: 4 }];
const N = (pitch: number, beat: number, len: number, i: number): NotationNote => {
  const toSec = tickToSecFn(T), s = Math.round(beat * 960), e = Math.round((beat + len) * 960);
  return { id: `n${i}`, pitch, startTick: s, endTick: e, startTimeSeconds: toSec(s), endTimeSeconds: toSec(e), velocity: 90, track: 0 };
};
const props = (o: Partial<NotationProps>) => { const p = { ...DEFAULT_NOTATION, ...o }; return { ...p } as never; };
const notes = [N(60, 0, 1, 0), N(64, 1, 0.5, 1), N(67, 1.5, 0.5, 2), N(48, 0, 2, 3), N(70, 2, 2, 4)];

test('đọc phông SMuFL (Petaluma) thành bảng glyph; đủ glyph tối thiểu; họ phông theo id', async () => {
  const r = readUserFont(fontkit, ID('b'), await vf('petaluma.js', 'Petaluma'));
  assert.equal(r.family, userFontFamily(ID('b')));
  assert.match(r.family, /^User-b{16}$/);
  for (const cp of Object.values(SMUFL_REQUIRED)) assert.ok(r.rec.glyphs[cp], cp.toString(16));
  // cùng đường viền như bảng sinh sẵn (cùng cách đổi đơn vị)
  assert.deepEqual(r.rec.glyphs[0xe0a4], NOTATION_FONTS.Petaluma.glyphs[0xe0a4]);
});

test('phông chữ thường → ERR_NOTATION_FONT_NOT_SMUFL (kèm tên glyph thiếu); tệp hỏng → ERR_NOTATION_FONT_DECODE', async () => {
  assert.throws(() => readUserFont(fontkit, ID('c'), new Uint8Array([1, 2, 3, 4, 5])), (e: unknown) => e instanceof UserFontError && e.code === 'ERR_NOTATION_FONT_DECODE');
  assert.throws(() => readUserFont(fontkit, ID('c'), new Uint8Array(0)), (e: unknown) => (e as UserFontError).code === 'ERR_NOTATION_FONT_DECODE');
  const academico = await vf('academico.js', 'Academico');
  assert.throws(() => readUserFont(fontkit, ID('c'), academico), (e: unknown) => e instanceof UserFontError && e.code === 'ERR_NOTATION_FONT_NOT_SMUFL' && (e.details?.missing as string[]).includes('gClef'));
});

test('dựng bằng phông người dùng: glyph theo phông đó, cảnh báo số đo Bravura; USER chưa nạp → Bravura + WARN_NOTATION_FONT_MISSING', async () => {
  const r = readUserFont(fontkit, ID('d'), await vf('petaluma.js', 'Petaluma'));
  registerUserFont(r);
  const user = buildNotation({ notes, tempoMap: T, props: props({ musicFont: 'USER', musicFontAsset: ID('d') }) }, { family: r.family, missing: r.missing.length });
  const peta = buildNotation({ notes, tempoMap: T, props: props({ musicFont: 'PETALUMA' }) });
  const brav = buildNotation({ notes, tempoMap: T, props: props({ musicFont: 'BRAVURA' }) });
  const codes = user.warnings.map((w) => w.code);
  assert.ok(codes.includes('WARN_NOTATION_FONT_METRICS'));
  assert.ok(!codes.includes('WARN_NOTATION_FONT_MISSING'));
  const has = (l: typeof user, d: number[]) => l.glyphs.some((g) => JSON.stringify(g) === JSON.stringify(d));
  const petaHead = glyphPath('Petaluma', 0xe0a4);
  assert.ok(has(user, petaHead) && has(peta, petaHead), 'đầu nốt đen lấy từ phông người dùng');
  assert.ok(!has(brav, petaHead));
  const missing = buildNotation({ notes, tempoMap: T, props: props({ musicFont: 'USER', musicFontAsset: ID('e') }) });
  assert.ok(missing.warnings.some((w) => w.code === 'WARN_NOTATION_FONT_MISSING'));
  assert.deepEqual(missing.glyphs, brav.glyphs, 'chưa nạp: vẽ như Bravura');
});

test('notationFontId và tài nguyên được gói mang theo: chỉ khi chọn USER và có id', () => {
  const ids = new Set([ID('f')]);
  assert.equal(notationFontId({ musicFont: 'USER', musicFontAsset: ID('f') }, ids), ID('f'));
  assert.equal(notationFontId({ musicFont: 'USER', musicFontAsset: ID('9') }, ids), '');
  assert.equal(notationFontId({ musicFont: 'BRAVURA', musicFontAsset: ID('f') }, ids), '');
  const scene = { widgets: [{ type: 'NOTATION', properties: { musicFont: 'USER', musicFontAsset: ID('f') } }, { type: 'NOTATION', properties: { musicFont: 'BRAVURA', musicFontAsset: ID('0') } }],
    comps: { c: { widgets: [{ type: 'IMAGE', properties: { asset: ID('1') } }] } } };
  assert.deepEqual(referencedAssets(scene).sort(), [ID('1'), ID('f')].sort());
});
