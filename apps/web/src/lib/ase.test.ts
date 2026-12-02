import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAse, AseError } from './ase.ts';
import { parsePalette } from './palette.ts';

type Entry = { group: string } | { end: true } | { name: string; model: 'RGB ' | 'CMYK' | 'LAB ' | 'Gray'; v: number[] };
const u16 = (n: number) => [(n >> 8) & 255, n & 255];
const u32 = (n: number) => [(n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255];
const str = (s: string) => [...u16(s.length + 1), ...[...s].flatMap((c) => u16(c.charCodeAt(0))), 0, 0];
const f32 = (x: number) => { const b = new Uint8Array(4); new DataView(b.buffer).setFloat32(0, x); return [...b]; };
function writeAse(entries: Entry[]): Uint8Array {
  const out: number[] = [0x41, 0x53, 0x45, 0x46, ...u16(1), ...u16(0), ...u32(entries.length)];
  for (const e of entries) {
    let type: number, data: number[];
    if ('group' in e) { type = 0xc001; data = str(e.group); }
    else if ('end' in e) { type = 0xc002; data = []; }
    else { type = 1; data = [...str(e.name), ...[...e.model].map((c) => c.charCodeAt(0)), ...e.v.flatMap(f32), ...u16(2)]; }
    out.push(...u16(type), ...u32(data.length), ...data);
  }
  return Uint8Array.from(out);
}

test('ASE: RGB, Gray, CMYK, LAB', () => {
  const r = parseAse(writeAse([
    { name: 'a', model: 'RGB ', v: [1, 0, 0] },
    { name: 'b', model: 'Gray', v: [0.5] },
    { name: 'c', model: 'CMYK', v: [0, 0, 0, 0] },
    { name: 'd', model: 'CMYK', v: [1, 0, 0, 0] },
    { name: 'e', model: 'LAB ', v: [1, 0, 0] },
    { name: 'f', model: 'LAB ', v: [0, 0, 0] },
  ]));
  assert.equal(r.format, 'ase');
  assert.equal(r.skipped, 0);
  assert.deepEqual(r.colors.slice(0, 4).map((c) => c.toLowerCase()), ['#ff0000', '#808080', '#ffffff', '#00ffff']);
  assert.match(r.colors[4], /^#(fe|ff)(fe|ff)(fe|ff)$/i); // L=100 → trắng
  assert.equal(r.colors[5].toLowerCase(), '#000000');
});

test('ASE: LAB có sắc độ cho màu đỏ', () => {
  const [hex] = parseAse(writeAse([{ name: 'x', model: 'LAB ', v: [0.5, 60, 40] }])).colors;
  const n = parseInt(hex.slice(1, 7), 16);
  assert.ok((n >> 16) > 150 && ((n >> 8) & 255) < 100);
});

test('ASE: nhóm, tên bảng màu lấy từ nhóm đầu, giá trị ngoài khoảng bị cắt', () => {
  const r = parseAse(writeAse([{ group: 'Biển' }, { name: 'a', model: 'RGB ', v: [0, 1, 2] }, { end: true }, { group: 'Khác' }, { name: 'b', model: 'Gray', v: [-1] }, { end: true }]));
  assert.equal(r.name, 'Biển');
  assert.deepEqual(r.colors.map((c) => c.toLowerCase()), ['#00ffff', '#000000']);
});

test('ASE: mục hỏng được đếm, tệp cắt cụt không ném', () => {
  const ok = writeAse([{ name: 'a', model: 'RGB ', v: [1, 1, 1] }, { name: 'b', model: 'RGB ', v: [0, 0, 0] }]);
  const cut = parseAse(ok.slice(0, ok.length - 5));
  assert.equal(cut.colors.length, 1);
  assert.equal(cut.skipped, 1);
  const bad = writeAse([{ name: 'a', model: 'RGB ', v: [NaN, 0, 0] }, { name: 'b', model: 'RGB ', v: [1, 0, 0] }]);
  const r = parseAse(bad);
  assert.equal(r.colors.length, 1);
  assert.equal(r.skipped, 1);
  const unk = writeAse([{ name: 'a', model: 'Gray', v: [1] }]);
  const model = unk.slice(); const at = model.findIndex((_, i) => model[i] === 0x47 && model[i + 1] === 0x72 && model[i + 2] === 0x61); model[at] = 0x5a;
  assert.equal(parseAse(model).skipped, 1);
});

test('ASE: giới hạn số màu', () => {
  const r = parseAse(writeAse(Array.from({ length: 300 }, () => ({ name: 'x', model: 'Gray' as const, v: [0.2] }))));
  assert.equal(r.colors.length, 256);
  assert.equal(r.skipped, 44);
});

test('ASE: không phải ASE thì ném AseError', () => {
  assert.throws(() => parseAse(new TextEncoder().encode('GIMP Palette\n')), AseError);
  assert.throws(() => parseAse(new Uint8Array(3)), AseError);
  const v2 = writeAse([]); v2[5] = 2;
  assert.throws(() => parseAse(v2), AseError);
});

test('Coolors: URL các dạng, chuỗi gạch ngang, mảng nháy đơn', () => {
  const want = ['#264653', '#2a9d8f', '#e9c46a'];
  for (const s of ['https://coolors.co/palette/264653-2a9d8f-e9c46a', 'https://coolors.co/264653-2a9d8f-e9c46a', 'coolors.co/pal/264653-2a9d8f-e9c46a?x=1', 'http://www.coolors.co/palette/264653-2A9D8F-E9C46A/', '264653-2a9d8f-e9c46a', "['264653', '2a9d8f', 'e9c46a']"]) {
    const r = parsePalette(s);
    assert.equal(r.format, 'coolors', s);
    assert.deepEqual(r.colors.map((c) => c.toLowerCase()), want, s);
    assert.equal(r.skipped, 0);
  }
});

test('Coolors: mảng JSON, CSV, CSS vẫn đọc được', () => {
  assert.deepEqual(parsePalette('["264653","2a9d8f"]').colors.map((c) => c.toLowerCase()), ['#264653', '#2a9d8f']);
  assert.deepEqual(parsePalette('264653,2A9D8F,E9C46A').colors.length, 3);
  const css = parsePalette(':root { --charcoal: #264653; --persian-green: #2a9d8f; }');
  assert.equal(css.format, 'css'); assert.equal(css.colors.length, 2);
  assert.equal(parsePalette('hello world').format, 'list');
});
