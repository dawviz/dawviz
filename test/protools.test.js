// Avid Pro Tools (.ptx PT10+, .ptf PT7–9): schema JSON dựng sẵn schemas/protools.schema.json chạy trên engine nhị phân (D-80, T-152).
// Tệp trong test do mã test tự dựng theo đặc tả (không chép byte của tệp mẫu bên thứ ba); phần "tệp thật" tự bỏ qua khi thiếu tệp.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseProject, detectFormat, probeProject, BUILTIN_SCHEMAS, validateSchema, SUPPORTED } from '@dawviz/parser';
import { test, assertAstInvariants } from './helpers.mjs';

const EPOCH = 0xe8d4a51000;
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const u40 = (n) => { const b = Buffer.alloc(5); b.writeUIntLE(n, 0, 5); return b; };
const str = (s) => Buffer.concat([u32(Buffer.byteLength(s)), Buffer.from(s)]);
/** Khối PT: 5A, block_type, block_size (từ content type), content type, nội dung. */
const blk = (ct, ...parts) => { const c = Buffer.concat(parts); return Buffer.concat([Buffer.from([0x5a]), u16(1), u32(2 + c.length), u16(ct), c]); };
/** Bản ghi nốt 35 byte: vị trí u40 (+epoch), cao độ, độ dài u40, velocity. */
const rec = (pos, pitch, len, vel = 80, base = EPOCH) => Buffer.concat([u40(base + pos), Buffer.alloc(3), Buffer.from([pitch]), u40(len), Buffer.alloc(3), Buffer.from([vel]), Buffer.alloc(17)]);
/** Chunk MdNLB: dấu, 6 byte chưa giải nghĩa, u32 số nốt, rồi bản ghi. */
const chunk = (notes, base = EPOCH) => Buffer.concat([Buffer.from('MdNLB'), Buffer.from([3, 0, 0, 0, 0, 0]), u32(notes.length), ...notes.map((n) => rec(n[0], n[1], n[2], n[3], base))]);
/** Region MIDI: khối con (tên + mô tả 5 byte + giá trị đầu 5 byte + độ dài 3 byte) rồi u32 chỉ số chunk nằm ngay sau khối con. */
const region = (kidCt, wrapCt, name, chunkIdx, ofs = 0) => blk(wrapCt, blk(kidCt, str(name), Buffer.from([0, 0x51, 0x30, 0, 8]), u40(EPOCH + ofs), Buffer.from([0, 0x12, 0x7a])), u32(chunkIdx));
const place = (regionIdx, pos) => blk(0x1056, blk(0x104f, Buffer.alloc(2), u32(regionIdx), Buffer.from([0]), u40(EPOCH + pos), Buffer.alloc(4)));
const track = (name, places) => blk(0x1057, str(name), u32(places.length), ...places);
const verPtx = (v) => blk(0x2067, Buffer.alloc(18), u32(v), Buffer.alloc(8)); // phiên bản = u32 + 2
const verPtf = (v) => blk(3, Buffer.from([1]), str('Pro Tools LE'), u32(3), u32(v), Buffer.alloc(20));

/** Dựng tệp: header 20 byte + 11 byte đệm + các khối + XOR (kiểu 5: khoá theo trang 4 KiB; kiểu 1: theo byte). */
function pt({ type = 5, bigEndian = 0, ver, chunks = [], regions = [], regionListCt = 0x2634, tracks = [], pad = 5000, mark = true } = {}) {
  const i = 37, M = type === 5 ? 11 : 53;
  const seed = (i * M) & 0xff, delta = type === 5 ? -i & 0xff : i;
  const head = Buffer.concat([Buffer.from([3]), Buffer.from('0010111100101011'), Buffer.from([bigEndian, type, seed])]);
  const body = Buffer.concat([
    ver ?? (type === 5 ? verPtx(10) : verPtf(8)),
    Buffer.alloc(pad), // đẩy các khối sau sang trang 4 KiB khác
    blk(0x2000, Buffer.alloc(40), ...chunks),
    blk(regionListCt, u32(regions.length), ...regions),
    blk(0x1058, u32(tracks.length), ...tracks),
    blk(0x2718, Buffer.alloc(30)), // khối tempo: chưa đọc
  ]);
  const plain = Buffer.concat([head, Buffer.alloc(11), body]);
  if (!mark) plain[31] = 0;
  const enc = Buffer.from(plain);
  for (let o = 20; o < enc.length; o++) enc[o] ^= ((type === 5 ? (o >> 12) & 0xff : o & 0xff) * delta) & 0xff;
  return enc;
}
const sketch = (type = 5) => {
  const R = type === 5 ? [0x2628, 0x2633, 0x2634] : [0x1007, 0x2001, 0x2002];
  return pt({
    type, regionListCt: R[2],
    chunks: [chunk([[0, 60, 480000, 100], [480000, 64, 240000, 90]]), chunk([[0, 36, 960000, 127]])],
    regions: [region(R[0], R[1], 'MIDI 1-01', 1), region(R[0], R[1], 'MIDI 2-01', 0)],
    tracks: [track('Piano', [place(1, 0), place(1, 3840000)]), track('Bass', [place(0, 960000)])],
  });
};
const notesOf = (t) => t.notes.map((n) => [n.pitch, n.startTick, n.durationTick, n.velocity]);

test('Pro Tools .ptx (kiểu 5): track MIDI, region → chunk, placement; 960000 tick/phách → PPQ 960', async () => {
  const f = sketch(5);
  assert.equal(detectFormat('Song.ptx', f).format, 'protools');
  const r = await parseProject('Song.ptx', f);
  assert.equal(r.format, 'protools');
  const { ast } = r;
  assert.equal(ast.meta.sourceFormat, 'protools'); assert.equal(ast.meta.sourceVersion, 'PT12'); assert.equal(ast.meta.sourcePPQ, 960000);
  assert.deepEqual(ast.tracks.map((t) => t.name), ['Piano', 'Bass']);
  // Piano: region 1 → chunk 0 (2 nốt), đặt ở 0 và 3840000 tick PT; /1000 → tick DawViz
  assert.deepEqual(notesOf(ast.tracks[0]), [[60, 0, 480, 100], [64, 480, 240, 90], [60, 3840, 480, 100], [64, 4320, 240, 90]]);
  // Bass: region 0 → chunk 1, đặt ở 960000
  assert.deepEqual(notesOf(ast.tracks[1]), [[36, 960, 960, 127]]);
  assertAstInvariants(assert, ast);
});

test('Pro Tools: tempo chưa giải mã → tempo dự phòng + WARN_TEMPO_FALLBACK và WARN_PTX_TEMPO_UNKNOWN', async () => {
  const r = await parseProject('a.ptx', sketch(5));
  assert.equal(r.ast.meta.tempoSource, 'fallback');
  const codes = r.warnings.map((w) => w.code);
  assert.ok(codes.includes('WARN_TEMPO_FALLBACK') && codes.includes('WARN_PTX_TEMPO_UNKNOWN'), codes.join());
  assert.ok(!codes.includes('WARN_PTX_PLACEMENT_SKIPPED') && !codes.includes('WARN_PTX_NOTES_TRIMMED'));
  const u = await parseProject('a.ptx', sketch(5), { tempoOverride: 90 }); // người dùng nhập BPM thì dùng
  assert.equal(u.ast.meta.tempoSource, 'user'); assert.equal(u.ast.tempoMap[0].bpm, 90);
});

test('Pro Tools .ptf (kiểu 1, theo byte): khối 0x2002/0x1007, phiên bản đọc từ khối 0x0003', async () => {
  const f = sketch(1);
  assert.equal(detectFormat('Old.ptf', f).format, 'protools');
  const r = await parseProject('Old.ptf', f);
  assert.equal(r.ast.meta.sourceVersion, 'PT8');
  assert.deepEqual(notesOf(r.ast.tracks[1]), [[36, 960, 960, 127]]);
  assert.equal(r.ast.tracks[0].notes.length, 4);
});

test('Pro Tools: region có điểm đầu ≠ 0 trong chunk → vị trí theo region; nốt trước điểm đầu bị bỏ có cảnh báo', async () => {
  const base = EPOCH; // chunk lưu theo toạ độ gốc: nốt đầu ở 1000000, region bắt đầu từ 2000000
  const f = pt({
    chunks: [chunk([[1000000, 50, 100000, 80], [2000000, 52, 100000, 80], [2480000, 53, 120000, 70]], base)],
    regions: [region(0x2628, 0x2633, 'MIDI 1-01', 0, 2000000)],
    tracks: [track('Lead', [place(0, 960000)])],
  });
  const r = await parseProject('t.ptx', f);
  assert.deepEqual(notesOf(r.ast.tracks[0]), [[52, 960, 100, 80], [53, 1440, 120, 70]]);
  assert.ok(r.warnings.some((w) => w.code === 'WARN_PTX_NOTES_TRIMMED'));
});

test('Pro Tools: placement tới region không tồn tại hoặc vị trí âm → bỏ kèm WARN_PTX_PLACEMENT_SKIPPED, phần còn lại vẫn đọc', async () => {
  const f = pt({
    chunks: [chunk([[0, 60, 480000, 100]])],
    regions: [region(0x2628, 0x2633, 'MIDI 1-01', 0)],
    tracks: [track('A', [place(0, 0), place(7, 960000), place(0, -960000)])],
  });
  const r = await parseProject('t.ptx', f);
  assert.deepEqual(notesOf(r.ast.tracks[0]), [[60, 0, 480, 100]]);
  assert.ok(r.warnings.some((w) => w.code === 'WARN_PTX_PLACEMENT_SKIPPED'));
});

test('Pro Tools: tệp không có MIDI → ERR_NO_NOTES', async () => {
  await assert.rejects(parseProject('a.ptx', pt()), { code: 'ERR_NO_NOTES' });
});

test('Pro Tools: big-endian, kiểu XOR lạ, thiếu khối đầu, tệp cụt, độ dài khai khống, .pts, nội dung sai → lỗi có mã', async () => {
  await assert.rejects(parseProject('a.ptx', pt({ bigEndian: 1 })), (e) => e.code === 'ERR_AST_INVALID' && /big-endian/.test(e.message));
  const odd = sketch(5); odd[0x12] = 3;
  await assert.rejects(parseProject('a.ptx', odd), (e) => e.code === 'ERR_AST_INVALID' && /XOR/.test(e.message));
  await assert.rejects(parseProject('a.ptx', pt({ mark: false })), (e) => e.code === 'ERR_AST_INVALID');
  const good = sketch(5);
  for (const n of [10, 25, 40, good.length - 1500, good.length - 40]) await assert.rejects(parseProject('a.ptx', good.subarray(0, n)), (e) => /^ERR_/.test(e.code), 'cắt ở ' + n);
  // chunk khai số nốt khổng lồ, hoặc nhiều hơn số bản ghi còn trong khối: lỗi có mã, không cấp phát/không treo
  for (const n of [0xfffffff0, 1000]) {
    const liar = pt({ chunks: [Buffer.concat([chunk([[0, 60, 1, 100]]).subarray(0, 11), u32(n), rec(0, 60, 1)])], regions: [region(0x2628, 0x2633, 'R', 0)], tracks: [track('A', [place(0, 0)])] });
    await assert.rejects(parseProject('a.ptx', liar), (e) => e.code === 'ERR_AST_INVALID', 'n = ' + n);
  }
  await assert.rejects(parseProject('Old.pts', good), (e) => e.code === 'ERR_UNSUPPORTED_FORMAT' && /pts/.test(e.message));
  await assert.rejects(parseProject('a.ptx', Buffer.from('MThd....')), { code: 'ERR_UNSUPPORTED_FORMAT' });
  await assert.rejects(parseProject('a.ptx', Buffer.alloc(0)), (e) => /^ERR_/.test(e.code));
});

test('Pro Tools: tệp toàn byte 0x5A không làm engine treo hay vượt ngân sách vô hạn', async () => {
  const f = Buffer.concat([Buffer.from([3]), Buffer.from('0010111100101011'), Buffer.from([0, 5, 0]), Buffer.alloc(11), Buffer.alloc(300000, 0x5a)]);
  await assert.rejects(parseProject('a.ptx', f), (e) => /^ERR_/.test(e.code));
});

test('Pro Tools: schema dựng sẵn hợp lệ, JSON và module sinh ra khớp nhau, probeProject, SUPPORTED', () => {
  const json = JSON.parse(fs.readFileSync(new URL('../schemas/protools.schema.json', import.meta.url), 'utf8'));
  const built = BUILTIN_SCHEMAS.find((s) => s.id === 'protools');
  assert.deepEqual(built, json, 'chạy node scripts/gen-builtin-schemas.mjs');
  validateSchema(json);
  assert.deepEqual(probeProject('a.ptx', sketch(5)), { format: 'protools', needs: { externalMidi: [], schema: false } });
  assert.equal(probeProject('a.ptx', Buffer.from('xx')).needs.schema, false, 'tệp .ptx hỏng không mời nạp schema');
  assert.ok(SUPPORTED.some((s) => s.format === 'protools' && s.ext.includes('.ptx') && s.ext.includes('.ptf')));
});

// ---- tệp thật (tự bỏ qua khi thiếu): chép vào test/fixtures/third-party/ (đã gitignore). Mẫu của zamaudio/ptformat (LGPL) chỉ dùng thử cục bộ.
const TP = path.resolve(import.meta.dirname, 'fixtures/third-party');
const REAL = [
  ['bins_TestPTX.ptx', 'PT12', { 'MIDI 1': 9, 'MIDI 2': 16, 'MIDI 3': 4 }],
  ['bins_midi345x.ptf', 'PT8', { 'MIDI 1': 100, 'MIDI 2': 80, 'MIDI 3': 60 }],
];
for (const [name, ver, want] of REAL) {
  test('Pro Tools tệp thật ' + name + ' (bỏ qua nếu thiếu)', { skip: !fs.existsSync(path.join(TP, name)) }, async () => {
    const r = await parseProject(name.replace(/^bins_/, ''), fs.readFileSync(path.join(TP, name)));
    assert.equal(r.ast.meta.sourceVersion, ver);
    assert.deepEqual(Object.fromEntries(r.ast.tracks.map((t) => [t.name, t.notes.length])), want);
    assert.equal(r.ast.meta.tempoSource, 'fallback');
    assertAstInvariants(assert, r.ast);
  });
}
