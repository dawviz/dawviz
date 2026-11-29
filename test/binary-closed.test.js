import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readBinary, validateSchema, matchSchema, parseBinaryWithSchema, globMatch } from '@dawviz/parser-binary';
import { parseProject, detectFormat } from '@dawviz/parser';
import { zip, assertAstInvariants } from './helpers.mjs';

// T-150 (REQ-BIN-07): transform xorKeystream, scan, find, uint, schema chỉ theo magic, container.zip, rtfText.
const S = (root, extra = {}) => ({ schemaVersion: 1, id: 't', name: 't', endian: 'little', root: { fields: root }, ...extra });
const read = (root, buf, extra, opts) => readBinary(Buffer.from(buf), S(root, extra), opts).root;
const code = (fn, c) => assert.throws(fn, { code: c });

// ---------- modInv256 + rtfText ----------
test('modInv256: i nhỏ nhất, -1 khi không có nghiệm', () => {
  const r = read([{ name: 'a', type: 'computed', expr: 'modInv256(11, 151)' }, { name: 'b', type: 'computed', expr: 'modInv256(2, 1)' }, { name: 'c', type: 'computed', expr: 'modInv256(53, 0)' }, { name: 'd', type: 'computed', expr: 'modInv256("x", 1)' }], []);
  assert.equal(r.a, 37); assert.equal(r.b, -1); assert.equal(r.c, 0); assert.equal(r.d, -1);
});
test('rtfText: chữ cuối của RTF Cocoa, bỏ control word, cắt 256', () => {
  const rtf = "{\\rtf1\\ansi\\cocoartf2761\n{\\fonttbl\\f0\\fswiss Helvetica;}{\\colortbl;\\red255\\green255\\blue255;}\n\\pard\\f0\\fs24 \\cf0 Verse \\'e9 1 \\{x\\}}";
  const r = read([{ name: 'rtf', type: 'ascii', length: rtf.length }, { name: 't', type: 'computed', expr: 'rtfText(rtf)' }, { name: 'e', type: 'computed', expr: 'rtfText("")' }, { name: 'n', type: 'computed', expr: 'rtfText(5)' }], rtf);
  assert.equal(r.t, 'Verse é 1 {x}'); assert.equal(r.e, ''); assert.equal(r.n, '');
  const long = '{\\rtf1 ' + 'a'.repeat(1000) + '}';
  assert.equal(read([{ name: 's', type: 'ascii', length: long.length }, { name: 't', type: 'computed', expr: 'len(rtfText(s))' }], long).t, 256);
});

// ---------- uint ----------
test('uint: 1–6 byte LE/BE, 0 -> 0, kẹp ngoài khoảng, vượt vùng -> lỗi', () => {
  const b = [1, 2, 3, 4, 5, 6, 7, 8];
  const r = read([
    { name: 'le3', type: 'uint', bytes: 3 }, { name: 'be3', type: 'uint', bytes: 3, endian: 'big' }, { name: 'z', type: 'uint', bytes: 0 },
    { name: 'big', type: 'uint', bytes: 99, endian: 'little' },
  ], b.slice(0, 3).concat(b.slice(0, 3), [0xff, 0xff, 0xff, 0xff, 0xff, 0xff]));
  assert.equal(r.le3, 0x030201); assert.equal(r.be3, 0x010203); assert.equal(r.z, 0); assert.equal(r.big, 2 ** 48 - 1);
  assert.equal(read([{ name: 'a', type: 'uint', bytes: -3 }, { name: 'b', type: 'u8' }], [9]).a, 0);
  assert.equal(read([{ name: 'n', type: 'u8' }, { name: 'v', type: 'uint', bytes: 'n', endian: 'big' }], [2, 1, 2]).v, 0x0102);
  code(() => read([{ name: 'v', type: 'uint', bytes: 4 }], [1, 2, 3]), 'ERR_AST_INVALID');
  code(() => validateSchema(S([{ name: 'v', type: 'uint' }])), 'ERR_SCHEMA_INVALID');
});

// ---------- find ----------
test('find: vị trí đầu tiên, -1, clamp ngoài vùng, mẫu sai, ngân sách', () => {
  const buf = [0, 1, 0xaa, 0xbb, 2, 0xaa, 0xbb, 3];
  const r = read([
    { name: 'a', type: 'computed', expr: 'find("aabb", 0, 8)' }, { name: 'b', type: 'computed', expr: 'find("aabb", 3, 8)' },
    { name: 'c', type: 'computed', expr: 'find("aabb", 0, 3)' }, { name: 'd', type: 'computed', expr: 'find("aabb", -50, 9999)' },
    { name: 'e', type: 'computed', expr: 'find("aabb", 100, 200)' }, { name: 'f', type: 'computed', expr: 'find("aabb", 6, 2)' },
    { name: 'g', type: 'computed', expr: 'find("03", 7, 8)' }, { name: 'h', type: 'computed', expr: 'find("aabb", 0.5, 8)' },
  ], buf);
  assert.deepEqual([r.a, r.b, r.c, r.d, r.e, r.f, r.g, r.h], [2, 5, -1, 2, -1, -1, 7, -1]);
  code(() => validateSchema(S([{ name: 'a', type: 'computed', expr: 'find("zz", 0, 1)' }])), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([{ name: 'a', type: 'computed', expr: 'find("", 0, 1)' }])), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([{ name: 'a', type: 'computed', expr: 'find("' + '00'.repeat(33) + '", 0, 1)' }])), 'ERR_SCHEMA_INVALID');
});
test('find: dùng bộ đệm đã giải transform; ngân sách phép tính bị trừ theo số byte quét', () => {
  // header 1 byte k; từ byte 1 XOR theo byte với delta = k. Mẫu "aabb" chỉ xuất hiện sau khi giải.
  const plain = [7, 0, 0xaa, 0xbb, 0], delta = 3;
  const enc = plain.map((v, i) => (i >= 1 ? v ^ ((i & 0xff) * delta & 0xff) : v));
  const s = S([{ name: 'p', type: 'computed', expr: 'find("aabb", 0, 5)' }], { header: { fields: [{ name: 'k', type: 'u8' }] }, transform: { type: 'xorKeystream', from: 1, delta: 'header.k - 4', keyIndex: 'byte' } });
  assert.equal(readBinary(Buffer.from(enc.map((v, i) => (i >= 1 ? plain[i] ^ ((i * (7 - 4)) & 0xff) : v))), s).root.p, 2);
  const big = Buffer.alloc(2e6);
  assert.throws(() => readBinary(big, S([{ name: 'a', type: 'array', of: { type: 'computed', expr: 'find("01", 0, 2000000)' }, count: 40 }])), { code: 'ERR_AST_TOO_LARGE' });
});

// ---------- transform ----------
test('transform xorKeystream: key[k]=(k*delta)&FF, chỉ số theo byte hoặc page4k, bắt đầu từ "from"', () => {
  const N = 9000, plain = Buffer.alloc(N); for (let i = 0; i < N; i++) plain[i] = (i * 7 + 1) & 0xff;
  for (const keyIndex of ['byte', 'page4k']) {
    const enc = Buffer.from(plain), from = 5, delta = 0x2b;
    for (let o = from; o < N; o++) enc[o] ^= ((keyIndex === 'page4k' ? (o >> 12) & 0xff : o & 0xff) * delta) & 0xff;
    enc[0] = delta; // header 1 byte: delta
    plain[0] = delta;
    const s = S([{ type: 'skip', length: 0 }, { name: 'all', type: 'bytes', length: N }], { header: { fields: [{ name: 'd', type: 'u8' }] }, transform: { type: 'xorKeystream', from, delta: 'header.d', keyIndex } });
    const r = readBinary(enc, s).root;
    assert.deepEqual(Buffer.from(r.all), plain, keyIndex);
    assert.equal(r.header.d, delta);
    assert.notDeepEqual(Buffer.from(enc.subarray(from)), Buffer.from(plain.subarray(from))); // bản gốc không bị sửa tại chỗ
  }
});
test('transform keyIndexOn: chọn byte/page4k theo trường header; giá trị lạ -> ERR_AST_INVALID', () => {
  const N = 9000, plain = Buffer.alloc(N); for (let i = 0; i < N; i++) plain[i] = (i * 5 + 3) & 0xff;
  for (const kind of [1, 5]) {
    const enc = Buffer.from(plain), delta = 0x2b;
    for (let o = 2; o < N; o++) enc[o] ^= ((kind === 5 ? (o >> 12) & 0xff : o & 0xff) * delta) & 0xff;
    enc[0] = kind; enc[1] = delta; const exp = Buffer.from(plain); exp[0] = kind; exp[1] = delta;
    const s = S([{ type: 'skip', length: 0 }, { name: 'all', type: 'bytes', length: N }], { header: { fields: [{ name: 'k', type: 'u8' }, { name: 'd', type: 'u8' }] }, transform: { type: 'xorKeystream', from: 2, delta: 'header.d', keyIndexOn: "header.k == 5 ? 'page4k' : 'byte'" } });
    assert.deepEqual(Buffer.from(readBinary(enc, s).root.all), exp, 'kiểu ' + kind);
  }
  const bad = S([], { header: { fields: [{ name: 'k', type: 'u8' }] }, transform: { type: 'xorKeystream', delta: 1, keyIndexOn: "'word'" } });
  code(() => readBinary(Buffer.alloc(8), bad), 'ERR_AST_INVALID');
  code(() => validateSchema(S([], { header: { fields: [{ name: 'k', type: 'u8' }] }, transform: { type: 'xorKeystream', delta: 1, keyIndexOn: '1 +' } })), 'ERR_SCHEMA_INVALID');
});
test('transform: schema thiếu header hoặc sai tham số -> ERR_SCHEMA_INVALID; dữ liệu sai -> ERR_AST_INVALID', () => {
  const tr = { type: 'xorKeystream', from: 1, delta: 5 };
  const h = { fields: [{ name: 'd', type: 'u8' }] };
  code(() => validateSchema(S([], { transform: tr })), 'ERR_SCHEMA_INVALID');
  code(() => readBinary(Buffer.alloc(8), S([], { transform: tr })), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([], { header: h, transform: { ...tr, type: 'eval' } })), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([], { header: h, transform: { type: 'xorKeystream', from: 1 } })), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([], { header: h, transform: { ...tr, keyIndex: 'word' } })), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([], { header: { nofields: 1 }, transform: tr })), 'ERR_SCHEMA_INVALID');
  code(() => readBinary(Buffer.alloc(0), S([], { header: h, transform: tr })), 'ERR_AST_INVALID'); // header cụt
  code(() => readBinary(Buffer.alloc(4), S([], { header: h, transform: { ...tr, from: 99 } })), 'ERR_AST_INVALID');
  code(() => readBinary(Buffer.alloc(4), S([], { header: h, transform: { ...tr, delta: '1.5' } })), 'ERR_AST_INVALID');
  code(() => readBinary(Buffer.alloc(4), S([], { header: h, transform: { ...tr, delta: 'nope' } })), 'ERR_AST_INVALID');
  code(() => readBinary(Buffer.alloc(200), S([], { header: h, transform: tr }), { limits: { maxFileBytes: 100 } }), 'ERR_FILE_TOO_LARGE');
});

// ---------- scan ----------
const SCAN_ITEM = { type: 'struct', fields: [{ type: 'skip', length: 1 }, { name: 'len', type: 'u8' }, { name: 'v', type: 'bytes', length: 'len' }] };
test('scan: khớp lead + check, nhảy qua phần tử, bỏ qua vị trí hụt, skip đầu vùng', () => {
  // 5A len data; 5A với len>8 bị check loại (giả); byte rác xen giữa
  const buf = [0x11, 0x5a, 2, 0xaa, 0xbb, 0x22, 0x5a, 0xff, 0x33, 0x5a, 1, 0xcc];
  const field = (scan) => ({ name: 'xs', type: 'array', of: SCAN_ITEM, scan });
  const r = read([field({ lead: '5a', check: '$peek[1] < 8 && $remaining >= $peek[1] + 2' })], buf);
  assert.deepEqual(r.xs.map((x) => [x.len, [...x.v]]), [[2, [0xaa, 0xbb]], [1, [0xcc]]]);
  // dữ liệu phần tử chứa 5A không bị quét lại (nhảy qua)
  assert.equal(read([field({ lead: '5a', check: '$peek[1] < 8 && $remaining >= $peek[1] + 2' })], [0x5a, 2, 0x5a, 1]).xs.length, 1);
  const r2 = read([field({ lead: '5a', skip: 3, check: '$peek[1] < 8' })], buf);
  assert.equal(r2.xs.length, 1); assert.equal(r2.xs[0].len, 1); // skip 3 bỏ qua phần tử đầu
  assert.equal(read([field({ lead: '5a0102' })], [0, 0x5a, 1, 2]).xs.length, 1); // lead nhiều byte
  assert.equal(read([field({ lead: '5a0103' })], [0, 0x5a, 1, 2]).xs.length, 0);
});
test('scan: phạm vi theo length, $peek ≤ 16 byte, lead nhiều byte', () => {
  const buf = [9, 9, 0xde, 0xad, 1, 2, 0xde, 0xad, 5, 6, 0xde, 0xad, 7];
  const s = [{ name: 'a', type: 'array', length: 7, of: { type: 'struct', fields: [{ type: 'skip', length: 2 }, { name: 'x', type: 'u8' }] }, scan: { lead: 'dead', check: 'len($peek) <= 16 && $peek[2] > 0' } }, { name: 'rest', type: 'u8' }];
  const r = read(s, buf);
  assert.deepEqual(r.a.map((o) => o.x), [1]); // vùng 7 byte: lead ở vị trí 6 không đủ chỗ, bị bỏ
  assert.equal(r.rest, 0xad); // con trỏ nhảy tới cuối vùng
});
test('scan an toàn: phần tử không tiến, lố vùng, quá nhiều vị trí thử, cú pháp sai', () => {
  const zero = { type: 'struct', fields: [] };
  code(() => read([{ name: 'a', type: 'array', of: zero, scan: { lead: '00' } }], [0, 0]), 'ERR_AST_INVALID');
  const over = { type: 'struct', fields: [{ type: 'skip', length: 10 }] };
  code(() => read([{ name: 'a', type: 'array', of: over, scan: { lead: '01' } }], [1, 2, 3]), 'ERR_AST_INVALID'); // phần tử vượt vùng cha
  code(() => read([{ name: 'a', type: 'array', length: 2, of: { type: 'struct', fields: [{ type: 'skip', length: 3 }] }, scan: { lead: '01' } }], [1, 2, 3, 4]), 'ERR_AST_INVALID');
  // mọi vị trí hụt đều tính vào maxBinaryNodes
  assert.throws(() => readBinary(Buffer.alloc(1000), S([{ name: 'a', type: 'array', of: 'u8', scan: { lead: 'ff' } }]), { limits: { maxBinaryNodes: 100 } }), { code: 'ERR_AST_TOO_LARGE' });
  assert.deepEqual(read([{ name: 'a', type: 'array', of: 'u8', scan: { lead: 'ff' } }], Buffer.alloc(1000)).a, []);
  code(() => validateSchema(S([{ name: 'a', type: 'array', of: 'u8', scan: { lead: 'xyz' } }])), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([{ name: 'a', type: 'array', of: 'u8', scan: { lead: '00'.repeat(33) } }])), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([{ name: 'a', type: 'array', of: 'u8', scan: { lead: '00', check: '1 +' } }])), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([{ name: 'a', type: 'array', of: 'u8', count: 1, scan: { lead: '00' } }])), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema(S([{ name: 'a', type: 'array', of: 'u8', scan: 5 }])), 'ERR_SCHEMA_INVALID');
});

// ---------- schema chỉ theo magic ----------
test('matchSchema: extensions rỗng/vắng vẫn chọn được theo magic; khớp đuôi được ưu tiên; không magic -> không chọn', () => {
  const mk = (id, extra) => ({ ...S([], { id }), ...extra });
  const magicOnly = mk('m', { magic: { hex: '2347c0ab' } }), emptyExt = mk('e', { extensions: [], magic: { hex: '2347c0ab' } });
  const byExt = mk('x', { extensions: ['bin'], magic: { hex: '2347c0ab' } }), none = mk('n', { extensions: [] });
  const buf = Buffer.from([0x23, 0x47, 0xc0, 0xab, 0]);
  assert.equal(matchSchema('ProjectData', buf, [magicOnly]).id, 'm');
  assert.equal(matchSchema('whatever.zzz', buf, [emptyExt]).id, 'e');
  assert.equal(matchSchema('a.bin', buf, [magicOnly, byExt]).id, 'x');
  assert.equal(matchSchema('a.bin', Buffer.from([1, 2, 3, 4, 5]), [magicOnly, byExt]), null);
  assert.equal(matchSchema('a.bin', buf, [none]), null);
  // detectFormat: schema người dùng (kể cả chỉ theo magic) thắng schema dựng sẵn
  const d = detectFormat('ProjectData', buf, { schemas: [magicOnly] });
  assert.equal(d.format, 'binary'); assert.equal(d.schema.id, 'm');
});

// ---------- container.zip ----------
test('globMatch: *, **, "**/", không regex, đường dẫn dài bị loại', () => {
  assert.ok(globMatch('**/ProjectData', 'A.logicx/Alternatives/000/ProjectData'));
  assert.ok(globMatch('**/ProjectData', 'ProjectData'));
  assert.ok(globMatch('*.als', 'a.als')); assert.ok(!globMatch('*.als', 'x/a.als'));
  assert.ok(globMatch('**/Alternatives/*/ProjectData', 'A.logicx/Alternatives/000/ProjectData'));
  assert.ok(!globMatch('**/Alternatives/*/ProjectData', 'A.logicx/Alternatives/000/Project File Backups/00/ProjectData'));
  assert.ok(globMatch('**/Project File Backups/**', 'A.logicx/Alternatives/000/Project File Backups/00/ProjectData'));
  assert.ok(globMatch('a?b', 'a?b')); assert.ok(!globMatch('a?b', 'axb'));
  assert.ok(!globMatch('**/x', 'a/'.repeat(600) + 'x'));
});
const LOGIC = (zipSpec, extra = {}) => S([{ name: 'magic', type: 'u32' }, { name: 'tail', type: 'u8' }, { name: 'v', type: 'cstring' }], {
  extensions: ['logicx'], magic: { hex: '01000000' }, container: { zip: zipSpec },
  ast: { title: '"t"', tempo: { each: 'range(1)', as: 'q', bpm: '100' }, tracks: { each: 'range(1)', as: 'x', name: 'root.v', notes: { each: 'range(1)', as: 'n', pitch: '60', startTick: '0', durationTick: '10' } }, warnings: [{ when: '$containerMatches > 1', code: 'WARN_CONTAINER_MULTI', message: 'nhiều' }] }, ...extra });
const body = (txt) => Buffer.concat([Buffer.from([1, 0, 0, 0, 9]), Buffer.from(txt + '\0')]);
test('container.zip: chọn đúng entry, loại exclude, chỉ giải nén entry đó', async () => {
  const z = zip({ 'A.logicx/Alternatives/000/ProjectData': body('main'), 'A.logicx/Alternatives/000/Project File Backups/00/ProjectData': body('backup'), 'A.logicx/Resources/x.plist': 'junk' });
  const sch = LOGIC({ match: '**/ProjectData', exclude: ['**/Project File Backups/**'] });
  const r = await parseBinaryWithSchema(z, sch);
  assert.equal(r.ast.tracks[0].name, 'main'); assert.equal(r.warnings.length, 0);
  assertAstInvariants(assert, r.ast);
  // qua parseProject: đuôi .logicx (schema người dùng), ZIP bên ngoài
  const p = await parseProject('A.logicx.zip', z, { schemas: [{ ...sch, extensions: ['zip'] }] });
  assert.equal(p.format, 'binary'); assert.equal(p.ast.tracks[0].name, 'main');
  // tệp thô (không ZIP) vẫn đọc trực tiếp
  assert.equal((await parseBinaryWithSchema(body('raw'), sch)).ast.tracks[0].name, 'raw');
  // chỉ-theo-magic + ZIP: chọn khi có entry khớp mẫu
  const mo = { ...sch, extensions: [] };
  assert.equal(matchSchema('proj.zip', z, [mo]), mo);
  assert.equal(matchSchema('proj.zip', zip({ 'a.txt': 'x' }), [mo]), null);
});
test('container.zip: nhiều entry khớp -> pick first|shortest + $containerMatches; không khớp -> ERR_UNSUPPORTED_FORMAT', async () => {
  const z = zip({ 'A/Alternatives/001/ProjectData': body('long-name-first'), 'B/ProjectData': body('short'), 'C/Alt/ProjectData': body('third') });
  const first = await parseBinaryWithSchema(z, LOGIC({ match: '**/ProjectData' }));
  assert.equal(first.ast.tracks[0].name, 'long-name-first');
  assert.deepEqual(first.warnings.map((w) => w.code), ['WARN_CONTAINER_MULTI']);
  const short = await parseBinaryWithSchema(z, LOGIC({ match: '**/ProjectData', pick: 'shortest' }));
  assert.equal(short.ast.tracks[0].name, 'short');
  await assert.rejects(parseBinaryWithSchema(zip({ 'a.txt': 'x' }), LOGIC({ match: '**/ProjectData' })), { code: 'ERR_UNSUPPORTED_FORMAT' });
  await assert.rejects(parseBinaryWithSchema(zip({ 'B/ProjectData': 'not-magic-data' }), LOGIC({ match: '**/ProjectData' })), { code: 'ERR_UNSUPPORTED_FORMAT' }); // magic của tệp bên trong sai
  // giới hạn ZIP hiện có vẫn áp dụng
  await assert.rejects(parseBinaryWithSchema(zip({ 'B/ProjectData': Buffer.alloc(60e6, 1) }), LOGIC({ match: '**/ProjectData' }), { limits: { maxUnzippedBytes: 5e6 } }), { code: 'ERR_ARCHIVE_TOO_LARGE' });
  await assert.rejects(parseBinaryWithSchema(zip({ '../evil/ProjectData': body('x') }), LOGIC({ match: '**/ProjectData' })), { code: 'ERR_ARCHIVE_INVALID' });
  for (const bad of [{ match: '' }, { match: 'a', pick: 'last' }, { match: 'a', exclude: 'x' }, { zip: 1 }, 5]) code(() => validateSchema(LOGIC(bad)), 'ERR_SCHEMA_INVALID');
  code(() => validateSchema({ ...LOGIC({ match: 'a' }), container: { zip: undefined } }), 'ERR_SCHEMA_INVALID');
});

// ---------- tổng hợp kiểu Pro Tools ----------
test('Pro Tools tổng hợp: header 20 byte + XOR page4k + khối 5A lồng nhau + MdNLB 35 byte (u40)', async () => {
  const EPOCH = 0xe8d4a51000;
  const u40 = (n) => { const b = Buffer.alloc(5); b.writeUIntLE(n, 0, 5); return b; };
  const rec = (pos, pitch, len, vel) => Buffer.concat([u40(EPOCH + pos), Buffer.alloc(3), Buffer.from([pitch]), u40(len), Buffer.alloc(3), Buffer.from([vel]), Buffer.alloc(17)]);
  assert.equal(rec(0, 60, 1, 100).length, 35);
  const chunk = Buffer.concat([Buffer.from('MdNLB'), Buffer.alloc(6), Buffer.from([2, 0, 0, 0]), rec(0, 60, 960000, 100), rec(960000, 64, 480000, 90)]);
  const block = (btype, ctype, content) => { const h = Buffer.alloc(9); h[0] = 0x5a; h.writeUInt16LE(btype, 1); h.writeUInt32LE(2 + content.length, 3); h.writeUInt16LE(ctype, 7); return Buffer.concat([h, content]); };
  const kid = block(0x0002, 0x1057, Buffer.from('Piano'));
  const outer = block(0x0001, 0x2000, Buffer.concat([kid, Buffer.from([0x5a, 0xff, 0xff]), chunk]));
  const seed = (37 * 11) & 0xff, delta = -37 & 0xff;
  const head = Buffer.concat([Buffer.from([3]), Buffer.from('0110011001100110'), Buffer.from([0, 5, seed])]);
  assert.equal(head.length, 20);
  const plain = Buffer.concat([head, Buffer.alloc(4200), outer]); // outer nằm ở trang 4 KiB thứ 2
  const enc = Buffer.from(plain);
  for (let o = 20; o < enc.length; o++) enc[o] ^= (((o >> 12) & 0xff) * delta) & 0xff;
  assert.notDeepEqual(enc.subarray(plain.length - 30), plain.subarray(plain.length - 30));
  const CHECK = '$peek[2] == 0 && ($peek[1] == 1 || $peek[1] == 2) && $remaining >= 9 && ($peek[3] | $peek[4] << 8) >= 2 && $peek[5] == 0 && ($peek[3] | $peek[4] << 8) + 7 <= $remaining';
  const schema = {
    schemaVersion: 1, id: 'pt-test', name: 'pt-test', endian: 'little', magic: { hex: '03' },
    header: { fields: [{ name: 'lead', type: 'u8' }, { name: 'bits', type: 'ascii', length: 16 }, { name: 'bigEndian', type: 'u8' }, { name: 'xorType', type: 'u8' }, { name: 'seed', type: 'u8' }] },
    transform: { type: 'xorKeystream', from: 20, delta: 'header.xorType == 5 ? (-modInv256(11, header.seed)) & 255 : modInv256(53, header.seed)', keyIndex: 'page4k' },
    types: {
      Block: { fields: [{ type: 'skip', length: 1 }, { name: 'btype', type: 'u16' }, { name: 'bsize', type: 'u32' }, { name: 'ctype', type: 'u16' }, { name: 'body', type: 'Body', length: 'bsize - 2' }] },
      Body: { fields: [
        { name: 'mpos', type: 'computed', expr: 'find("4d644e4c42", $pos, $pos + $remaining)' },
        { name: 'txt', type: 'ascii', length: 'min($remaining, 5)', offset: '$pos', peek: true },
        { name: 'n', type: 'u32', offset: 'mpos + 11', peek: true, when: 'mpos >= 0' },
        { name: 'recs', type: 'array', of: 'Rec', count: 'n', offset: 'mpos + 15', peek: true, when: 'mpos >= 0' },
        { name: 'kids', type: 'array', of: 'Block', scan: { lead: '5a', check: CHECK } },
      ] },
      Rec: { fields: [{ name: 'pos', type: 'uint', bytes: 5 }, { type: 'skip', length: 3 }, { name: 'pitch', type: 'u8' }, { name: 'len', type: 'uint', bytes: 5 }, { type: 'skip', length: 3 }, { name: 'vel', type: 'u8' }, { type: 'skip', length: 17 }] },
    },
    root: { fields: [{ type: 'skip', length: 20 }, { name: 'blocks', type: 'array', of: 'Block', scan: { lead: '5a', check: CHECK } }] },
    ast: {
      sourceFormat: 'pt_test', ppq: 960,
      tracks: { each: 'blocks', as: 'b', filter: 'b.body.mpos >= 0', name: 'b.body.kids[0].body.txt',
        notes: { each: 'b.body.recs', as: 'r', pitch: 'r.pitch', startTick: '(r.pos - 0xE8D4A51000) / 1000', durationTick: 'r.len / 1000', velocity: 'r.vel' } },
      warnings: [{ when: 'true', code: 'WARN_PTX_TEMPO_UNKNOWN', message: 'tempo' }],
    },
  };
  const { root } = readBinary(enc, schema);
  assert.equal(root.header.seed, seed);
  assert.equal(root.blocks.length, 1);
  assert.equal(root.blocks[0].btype, 1);
  assert.equal(root.blocks[0].body.kids.length, 1); // khối lồng; 5A giả (check hụt) và dữ liệu MdNLB không thành khối
  assert.equal(root.blocks[0].body.kids[0].body.txt, 'Piano');
  const r = await parseBinaryWithSchema(enc, schema);
  assert.equal(r.ast.tracks.length, 1);
  assert.equal(r.ast.tracks[0].name, 'Piano');
  assert.deepEqual(r.ast.tracks[0].notes.map((n) => [n.pitch, n.startTick, n.durationTick, n.velocity]), [[60, 0, 960, 100], [64, 960, 480, 90]]);
  assert.equal(r.ast.meta.tempoSource, 'fallback');
  assertAstInvariants(assert, r.ast);
  // tệp cụt giữa khối: lỗi có mã, không treo
  await assert.rejects(parseBinaryWithSchema(enc.subarray(0, plain.length - 20), schema), (e) => /^ERR_/.test(e.code));
  await assert.rejects(parseBinaryWithSchema(enc.subarray(0, 10), schema), (e) => /^ERR_/.test(e.code));
});

// ---------- bổ sung cho T-151 (Logic): until + $item, container pick "name", ast.markers ----------
test('array until: $item là phần tử vừa đọc (điều kiện dừng theo dữ liệu)', () => {
  const r = read([{ name: 'a', type: 'array', of: 'u8', until: '$item == 0' }, { name: 'b', type: 'u8' }], [1, 2, 0, 5]);
  assert.deepEqual(r.a, [1, 2, 0]); assert.equal(r.b, 5);
  const ev = read([{ name: 'e', type: 'array', of: { type: 'struct', fields: [{ name: 'u', type: 'array', of: 'u8', until: '$item < 128' }] }, until: 'end' }], [0x81, 0x82, 3, 4, 0x85, 6]);
  assert.deepEqual(ev.e.map((x) => x.u), [[0x81, 0x82, 3], [4], [0x85, 6]]);
  assert.equal(read([{ name: 'a', type: 'array', of: 'u8', until: '$index == 1' }], [9, 9, 9]).a.length, 2);
});
test('container.zip: pick "name" lấy tên nhỏ nhất bất kể thứ tự trong ZIP', async () => {
  const z = zip({ 'A/Alternatives/002/ProjectData': body('c'), 'A/Alternatives/000/ProjectData': body('a'), 'A/Alternatives/001/ProjectData': body('b') });
  const r = await parseBinaryWithSchema(z, LOGIC({ match: '**/ProjectData', pick: 'name' }));
  assert.equal(r.ast.tracks[0].name, 'a'); assert.deepEqual(r.warnings.map((w) => w.code), ['WARN_CONTAINER_MULTI']);
});
test('ast.markers: each/inner/filter, đổi theo ppq, lọc tick âm và tên rỗng; thiếu tick/name → ERR_SCHEMA_INVALID', async () => {
  const base = (markers) => S([{ name: 'n', type: 'u8' }, { name: 'ms', type: 'array', of: { type: 'struct', fields: [{ name: 't', type: 'u16' }, { name: 'k', type: 'u8' }] }, count: 'n' }], {
    ast: { ppq: 480, title: '"t"', tempo: { each: 'range(1)', as: 'q', bpm: '120' }, tracks: { each: 'range(1)', as: 'x', name: '"a"', notes: { each: 'range(1)', as: 'n', pitch: '60', startTick: '0', durationTick: '10' } }, markers },
  });
  const buf = Buffer.from([4, 240, 0, 1, 0, 0, 2, 100, 0, 1, 0xff, 0xff, 1]);
  const r = await parseBinaryWithSchema(buf, base({ each: 'ms', as: 'm', filter: 'm.k == 1', tick: 'm.t', name: "'M' + m.t" }));
  assert.deepEqual(r.ast.meta.markers.map((m) => [m.tick, m.name]), [[200, 'M100'], [480, 'M240'], [131070, 'M65535']], 'sắp theo tick, ppq 480 → 960');
  const r2 = await parseBinaryWithSchema(buf, base({ each: 'ms', as: 'm', tick: 'm.t - 100', name: "m.k == 2 ? '' : 'x'" }));
  assert.ok(r2.ast.meta.markers.every((m) => m.tick >= 0 && m.name === 'x'));
  code(() => validateSchema(base({ each: 'ms', as: 'm', tick: 'm.t' })), 'ERR_SCHEMA_INVALID');
});

// find tính ngân sách theo số vị trí đã quét thật (T-153): chuỗi find nối tiếp từng kết quả chỉ tốn cỡ tệp, không phải cỡ tệp × số kết quả.
test('find: ngân sách theo vị trí đã quét; chuỗi nhiều lần find trên tệp lớn không vượt ngân sách', () => {
  const buf = Buffer.alloc(400000, 0x11); for (let i = 0; i < 400000; i += 200) { buf[i] = 0xaa; buf[i + 1] = 0xbb; } // 2000 điểm khớp
  const chain = [{ name: 'xs', type: 'array', of: 'H', count: 2001 }];
  const types = { H: { fields: [{ name: 'p', type: 'computed', expr: '$index == 0 ? find("aabb", 0, 99999999) : ($last.p < 0 ? -1 : find("aabb", $last.p + 1, 99999999))' }] } };
  const r = readBinary(buf, S(chain, { types })).root;
  assert.equal(r.xs[1999].p, 399800); assert.equal(r.xs[2000].p, -1);
  // quét một lần hết cỡ tệp rồi lặp quá nhiều lần vẫn bị chặn bằng mã lỗi
  const many = [{ name: 'xs', type: 'array', of: 'N', count: 200 }];
  code(() => readBinary(Buffer.alloc(1e6, 0x11), S(many, { types: { N: { fields: [{ name: 'p', type: 'computed', expr: 'find("aabb", 0, 99999999)' }] } } })), 'ERR_AST_TOO_LARGE');
});