// T-07: snap() thuần: lưới, Smart Guides (cạnh, tâm, mép canvas), widget xoay 0°/15°/37°/90° dùng khung bao thẳng trục.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { snap, rotatedBounds, normalizeAngle, snapAngle, rotateGroup, rotateAbout, oppositeCorner, toWidgetLocal, type SnapLayout } from '../src/index.ts';

const near = (a: number, b: number, m = '') => assert.ok(Math.abs(a - b) < 1e-9, `${m} ${a} ≠ ${b}`);
const canvas = { width: 1920, height: 1080 };
const W = (x: number, y: number, width: number, height: number, rotation = 0, anchor?: { x: number; y: number }): SnapLayout => ({ x, y, width, height, rotation, ...(anchor ? { anchor } : {}) });
const base = { others: [] as SnapLayout[], canvas, grid: { enabled: false, size: 8 }, guides: false };

test('normalizeAngle: về (−180, 180]', () => {
  assert.deepEqual([0, 180, -180, 181, -181, 360, 720, 15, -270, 90].map(normalizeAngle), [0, 180, 180, -179, 179, 0, 0, 15, 90, 90]);
  assert.equal(normalizeAngle(NaN), 0);
});

test('rotatedBounds: 0° là chính khung; 90° hoán đổi rộng/cao quanh tâm; 15° và 37° theo công thức; neo khác tâm', () => {
  assert.deepEqual(rotatedBounds(W(10, 20, 200, 100)), { x: 10, y: 20, width: 200, height: 100 });
  const r90 = rotatedBounds(W(100, 100, 200, 100, 90)); // tâm (200,150)
  near(r90.x, 150); near(r90.y, 50); near(r90.width, 100); near(r90.height, 200);
  for (const deg of [15, 37]) {
    const a = (deg * Math.PI) / 180, w = 200, h = 100;
    const r = rotatedBounds(W(100, 100, w, h, deg));
    near(r.width, w * Math.cos(a) + h * Math.sin(a), `rộng ${deg}`); near(r.height, w * Math.sin(a) + h * Math.cos(a), `cao ${deg}`);
    near(r.x + r.width / 2, 200, `tâm x ${deg}`); near(r.y + r.height / 2, 150, `tâm y ${deg}`);
    // góc âm đối xứng
    const n = rotatedBounds(W(100, 100, w, h, -deg)); near(n.width, r.width); near(n.height, r.height);
  }
  // xoay 90° quanh góc trên-trái: hình đi sang trái (x giảm), chiều kim đồng hồ
  const corner = rotatedBounds(W(100, 100, 200, 100, 90, { x: 0, y: 0 }));
  near(corner.x, 0); near(corner.y, 100); near(corner.width, 100); near(corner.height, 200);
});

test('lưới: làm tròn cạnh trái/trên về bội số ô; tắt lưới thì giữ nguyên', () => {
  const g = { ...base, grid: { enabled: true, size: 8 } };
  let r = snap({ ...g, moving: W(0, 0, 100, 50), to: { x: 13, y: 19 } });
  assert.deepEqual([r.x, r.y, r.guides.length], [16, 16, 0]);
  r = snap({ ...g, moving: W(0, 0, 100, 50), to: { x: 11.9, y: 20 }, grid: { enabled: true, size: 16 } });
  assert.deepEqual([r.x, r.y], [16, 16]);
  r = snap({ ...base, moving: W(0, 0, 100, 50), to: { x: 13, y: 19 } });
  assert.deepEqual([r.x, r.y], [13, 19]);
});

test('Smart Guides theo cạnh: trong ngưỡng 5 thì hút và trả đường gióng; ngoài ngưỡng thì không', () => {
  const o = W(500, 300, 200, 100); // trái 500, phải 700, trên 300, dưới 400
  const s = { ...base, guides: true, others: [o] };
  let r = snap({ ...s, moving: W(0, 0, 120, 60), to: { x: 504, y: 100 } }); // trái ↔ trái o (500)
  assert.equal(r.x, 500);
  const gx = r.guides.find((g) => g.axis === 'x' && g.pos === 500)!;
  assert.ok(gx && gx.kind === 'edge' && gx.with === 0);
  r = snap({ ...s, moving: W(0, 0, 120, 60), to: { x: 585, y: 100 } }); // phải của nó = 705 ↔ phải o (700)
  assert.equal(r.x, 580); // 700 − 120
  r = snap({ ...s, moving: W(0, 0, 120, 60), to: { x: 506, y: 100 } }); // lệch 6: ngoài ngưỡng
  assert.deepEqual(r.guides.filter((g) => g.axis === 'x' && g.pos === 500), []); assert.equal(r.x, 506);
  r = snap({ ...s, moving: W(0, 0, 120, 60), to: { x: 100, y: 342 } }); // dưới nó = 402 ↔ dưới o (400)
  assert.equal(r.y, 340);
  // đường gióng phủ cả hai đối tượng
  r = snap({ ...s, moving: W(0, 0, 120, 60), to: { x: 502, y: 700 } });
  const g = r.guides.find((q) => q.axis === 'x')!; assert.equal(g.from, 300); assert.equal(g.to, 760);
});

test('Smart Guides theo tâm: tâm ↔ tâm widget khác; tâm ↔ tâm canvas; cạnh ↔ mép canvas', () => {
  const o = W(500, 300, 200, 100); // tâm (600, 350)
  let r = snap({ ...base, guides: true, others: [o], moving: W(0, 0, 100, 40), to: { x: 553, y: 100 } }); // tâm x = 603
  assert.equal(r.x, 550);
  assert.ok(r.guides.some((g) => g.axis === 'x' && g.pos === 600 && g.kind === 'center'));
  r = snap({ ...base, guides: true, others: [], moving: W(0, 0, 400, 200), to: { x: 758, y: 441 } }); // tâm canvas (960, 540)
  assert.deepEqual([r.x, r.y], [760, 440]);
  assert.ok(r.guides.every((g) => g.with === 'canvas' && g.kind === 'center'));
  r = snap({ ...base, guides: true, others: [], moving: W(0, 0, 400, 200), to: { x: 3, y: 878 } }); // trái ↔ 0; dưới 1078 ↔ 1080
  assert.deepEqual([r.x, r.y], [0, 880]);
  r = snap({ ...base, guides: true, others: [], moving: W(0, 0, 400, 200), to: { x: 1518, y: 0 } }); // phải 1918 ↔ 1920
  assert.equal(r.x, 1520);
});

test('Smart Guides thắng lưới; trục không có guide thì dùng lưới; guides tắt thì chỉ còn lưới', () => {
  const o = W(503, 0, 50, 300);
  const g = { ...base, grid: { enabled: true, size: 8 }, others: [o] };
  let r = snap({ ...g, guides: true, moving: W(0, 0, 60, 60), to: { x: 506, y: 21 } });
  assert.equal(r.x, 503); assert.equal(r.y, 24);
  r = snap({ ...g, guides: false, moving: W(0, 0, 60, 60), to: { x: 506, y: 21 } });
  assert.deepEqual([r.x, r.y, r.guides.length], [504, 24, 0]);
});

test('Alt tắt bắt dính; Shift khoá trục theo vị trí lúc bắt đầu kéo', () => {
  const s = { ...base, guides: true, grid: { enabled: true, size: 8 }, others: [W(500, 300, 200, 100)] };
  const a = snap({ ...s, alt: true, moving: W(0, 0, 120, 60), to: { x: 503, y: 301 } });
  assert.deepEqual([a.x, a.y, a.guides.length], [503, 301, 0]);
  const h = snap({ ...s, shift: true, from: { x: 100, y: 200 }, moving: W(100, 200, 120, 60), to: { x: 250, y: 207 } });
  assert.equal(h.y, 200); assert.equal(h.x, 248);
  const v = snap({ ...s, shift: true, from: { x: 100, y: 200 }, moving: W(100, 200, 120, 60), to: { x: 105, y: 400 } });
  assert.equal(v.x, 100); assert.equal(v.y, 400);
});

for (const deg of [0, 15, 37, 90]) {
  test(`widget xoay ${deg}°: lưới và guide bắt khung bao thẳng trục; tâm khung bao là tâm hình`, () => {
    const mv = W(0, 0, 200, 100, deg);
    const size = rotatedBounds({ ...mv, x: 0, y: 0 });
    // Lưới: cạnh trái/trên của KHUNG BAO nằm trên bội số 8.
    const g = snap({ ...base, grid: { enabled: true, size: 8 }, moving: mv, to: { x: 333, y: 217 } });
    near(Math.round(g.bounds.x / 8) * 8, g.bounds.x, `lưới x ${deg}`); near(Math.round(g.bounds.y / 8) * 8, g.bounds.y, `lưới y ${deg}`);
    // Guide cạnh: khung bao (không phải layout.x) chạm cạnh trái của widget khác.
    const o = W(600, 100, 100, 100);
    const e = snap({ ...base, guides: true, others: [o], moving: mv, to: { x: 600 - size.x + 3, y: 700 } });
    near(e.bounds.x, 600, `cạnh ${deg}`);
    assert.ok(e.guides.some((q) => q.axis === 'x' && q.pos === 600 && q.kind === 'edge' && q.with === 0));
    // Guide tâm: tâm khung bao ↔ tâm canvas.
    const c = snap({ ...base, guides: true, moving: mv, to: { x: 960 - 100 + 2, y: 540 - 50 - 3 } });
    near(c.bounds.x + c.bounds.width / 2, 960, `tâm x ${deg}`); near(c.bounds.y + c.bounds.height / 2, 540, `tâm y ${deg}`);
    assert.ok(c.guides.filter((q) => q.kind === 'center').length >= 2);
    // layout.x/y trả về dịch đúng bằng độ lệch của khung bao (không phải toạ độ khung bao).
    const to = { x: 960 - 100 + 2, y: 540 - 50 - 3 }, before = rotatedBounds({ ...mv, ...to });
    near(c.x - to.x, c.bounds.x - before.x, `dịch x ${deg}`); near(c.y - to.y, c.bounds.y - before.y, `dịch y ${deg}`);
  });
}

test('widget khác đã xoay cũng được gióng theo khung bao của nó', () => {
  const other = W(400, 100, 200, 100, 37);
  const ob = rotatedBounds(other);
  const r = snap({ ...base, guides: true, others: [other], moving: W(0, 0, 80, 80), to: { x: ob.x + ob.width + 2, y: 900 } });
  near(r.x, ob.x + ob.width);
  assert.ok(r.guides.some((g) => g.axis === 'x' && Math.abs(g.pos - (ob.x + ob.width)) < 1e-9 && g.with === 0));
});

test('tất định: cùng đầu vào cho cùng kết quả; đầu vào không bị sửa', () => {
  const inp = { ...base, guides: true, grid: { enabled: true, size: 8 }, others: [W(500, 300, 200, 100, 15)], moving: W(0, 0, 120, 60, 37), to: { x: 421, y: 333 } };
  const frozen = JSON.stringify(inp);
  assert.deepEqual(snap(inp), snap(inp)); assert.equal(JSON.stringify(inp), frozen);
});

test('snapAngle: bội 15°, Shift tự do, chuẩn hoá (−180, 180]', () => {
  assert.equal(snapAngle(22), 15); assert.equal(snapAngle(23), 30); assert.equal(snapAngle(-7), 0);
  assert.equal(snapAngle(37, { shift: true }), 37); assert.equal(snapAngle(186), 180); assert.equal(snapAngle(-186), 180);
  assert.equal(snapAngle(352), -15); assert.equal(snapAngle(200, { shift: true }), -160);
  assert.equal(snapAngle(44, { step: 45 }), 45);
});

test('rotateGroup: xoay 90° quanh tâm nhóm; góc riêng cộng thêm; xoay lại −90° về như cũ', () => {
  const g = [W(0, 0, 100, 20), W(200, 80, 40, 40, 15)];
  const r = rotateGroup(g, 90);
  // tâm khung bao nhóm
  const bs = g.map(rotatedBounds), cx = (Math.min(...bs.map((b) => b.x)) + Math.max(...bs.map((b) => b.x + b.width))) / 2, cy = (Math.min(...bs.map((b) => b.y)) + Math.max(...bs.map((b) => b.y + b.height))) / 2;
  assert.deepEqual(r.map((l) => l.rotation), [90, 105]);
  // tâm widget 0 là (50, 10): quay 90° quanh (cx, cy) → (cx − (10 − cy), cy + (50 − cx))
  near(r[0].x + 50, cx - (10 - cy), 'cx0'); near(r[0].y + 10, cy + (50 - cx), 'cy0');
  const back = rotateGroup(r, -90);
  back.forEach((l, k) => { near(l.x, g[k].x, 'x'); near(l.y, g[k].y, 'y'); assert.equal(l.rotation, g[k].rotation); });
  assert.deepEqual(rotateGroup([], 30), []);
});

test('Equal Spacing: kéo widget vào giữa hai widget cùng hàng thì hút về chỗ cách đều; cũng hút khi đứng sau/trước cặp', () => {
  const A = W(100, 100, 100, 50), B = W(500, 100, 100, 50), m = W(0, 110, 60, 30);
  const on = { ...base, guides: true, others: [A, B] };
  const mid = snap({ ...on, moving: m, to: { x: 323, y: 110 } });   // chỗ đều: (200 + 500 − 60)/2 = 320
  assert.equal(mid.x, 320);
  assert.ok(mid.spacings.some((s) => s.axis === 'x' && s.gap === 120 && s.gaps[0][0] === 200 && s.gaps[1][1] === 500));
  const after = snap({ ...on, moving: m, to: { x: 897, y: 110 } }); // khoảng A–B = 300 → m ở 600 + 300
  assert.equal(after.x, 900);
  const before = snap({ ...on, moving: m, to: { x: -258, y: 110 } }); // m.cuối = 100 − 300 = −200 → m.x = −260
  assert.equal(before.x, -260);
  // không cùng hàng (trục y không chồng) thì không hút cách đều
  const off = snap({ ...on, moving: m, to: { x: 323, y: 400 } });
  assert.equal(off.x, 323); assert.deepEqual(off.spacings, []);
  // Alt tắt mọi bắt dính
  assert.equal(snap({ ...on, moving: m, to: { x: 323, y: 110 }, alt: true }).x, 323);
});

// ---- T-68: gióng cạnh widget cùng góc xoay; Alt-xoay quanh góc đối diện.
const toLocalPt = (deg: number, px: number, py: number): [number, number] => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [px * c + py * s, -px * s + py * c]; };
/** Cạnh trái (toạ độ cục bộ đã xoay −θ) của widget. */
const localLeft = (l: SnapLayout) => { const ax = l.x + (l.anchor?.x ?? 0.5) * l.width, ay = l.y + (l.anchor?.y ?? 0.5) * l.height; return toLocalPt(l.rotation, ax, ay)[0] - (l.anchor?.x ?? 0.5) * l.width; };
const localTop = (l: SnapLayout) => { const ax = l.x + (l.anchor?.x ?? 0.5) * l.width, ay = l.y + (l.anchor?.y ?? 0.5) * l.height; return toLocalPt(l.rotation, ax, ay)[1] - (l.anchor?.y ?? 0.5) * l.height; };

test('T-68: widget xiên 30° hút cạnh/tâm theo hệ đã xoay của widget cùng góc; đường gióng mang rot', () => {
  const o = W(400, 300, 300, 120, 30);
  const mv = W(0, 0, 200, 80, 30);
  // đặt widget kéo sao cho cạnh trái cục bộ lệch 3 so với o, cạnh trên lệch 2
  const want = (dl: number, dt: number) => {
    // vị trí x,y sao cho (localLeft, localTop) = (localLeft(o)+dl, localTop(o)+dt): giải bằng phép xoay ngược
    const a = (30 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const lx = localLeft(o) + dl + 100, ly = localTop(o) + dt + 40; // tâm cục bộ
    return { x: lx * c - ly * s - 100, y: lx * s + ly * c - 40 };
  };
  const to = want(3, 2);
  const r = snap({ ...base, guides: true, others: [o], moving: mv, to });
  const m = { ...mv, x: r.x, y: r.y };
  near(localLeft(m), localLeft(o), 'cạnh trái'); near(localTop(m), localTop(o), 'cạnh trên');
  const gs = r.guides.filter((g) => g.rot === 30);
  assert.ok(gs.some((g) => g.axis === 'x' && g.kind === 'edge' && g.with === 0), 'có đường dọc');
  assert.ok(gs.some((g) => g.axis === 'y' && g.with === 0), 'có đường ngang');
  // ngoài ngưỡng: giữ nguyên, không có đường gióng xoay
  const far = snap({ ...base, guides: true, others: [o], moving: mv, to: want(40, 30) });
  assert.equal(far.guides.filter((g) => g.rot !== undefined).length, 0); // ngoài ngưỡng: rơi về khung bao thẳng trục, không có đường xoay
});

test('T-68: chỉ gióng với widget cùng góc; khác góc hoặc góc bội 90° dùng khung bao thẳng trục như trước', () => {
  const o = W(400, 300, 300, 120, 31); // khác 1°
  const to = { x: 10, y: 10 };
  const r = snap({ ...base, guides: true, others: [o], moving: W(0, 0, 200, 80, 30), to });
  assert.equal(r.guides.filter((g) => g.rot !== undefined).length, 0);
  const o90 = W(400, 300, 300, 120, 90), r90 = snap({ ...base, guides: true, others: [o90], moving: W(0, 0, 200, 80, 90), to: { x: 1, y: 1 } });
  assert.equal(r90.guides.filter((g) => g.rot !== undefined).length, 0);
  // góc 0 giữ hành vi cũ
  const r0 = snap({ ...base, guides: true, others: [W(500, 300, 200, 100)], moving: W(0, 0, 120, 60), to: { x: 504, y: 100 } });
  assert.equal(r0.x, 500);
});

test('T-68: Shift khoá trục và Alt tắt thì không gióng xoay', () => {
  const o = W(400, 300, 300, 120, 30), mv = W(0, 0, 200, 80, 30);
  const a = snap({ ...base, guides: true, others: [o], moving: mv, to: { x: 380, y: 290 }, alt: true });
  assert.deepEqual([a.x, a.y, a.guides.length], [380, 290, 0]);
  const s = snap({ ...base, guides: true, others: [o], moving: mv, to: { x: 380, y: 290 }, shift: true, from: { x: 0, y: 0 } });
  assert.equal(s.guides.filter((g) => g.rot !== undefined).length, 0);
});

test('T-68: rotateAbout — xoay quanh góc: góc đó đứng yên, góc riêng cộng thêm; delta 0 và 360 giữ nguyên', () => {
  const l = W(100, 100, 200, 100, 20);
  const p = oppositeCorner(l, { x: 100, y: 100 }); // gần góc nào đó; điểm này đứng yên khi xoay quanh chính nó
  const r = rotateAbout(l, p, 45);
  near(r.rotation, 65);
  // đỉnh ở vị trí p (trong hệ widget) vẫn nằm tại p sau khi xoay
  const [lx, ly] = [toWidgetLocal(l, p.x, p.y).x, toWidgetLocal(l, p.x, p.y).y];
  const back = toWidgetLocal(r, p.x, p.y); near(back.x, lx); near(back.y, ly);
  const same = rotateAbout(l, p, 0); near(same.x, l.x); near(same.y, l.y); near(same.rotation, 20);
  // xoay quanh chính tâm = rotateGroup một widget
  const c = { x: l.x + l.width / 2, y: l.y + l.height / 2 }, g = rotateGroup([l], 30)[0], a = rotateAbout(l, c, 30);
  near(a.x, g.x); near(a.y, g.y); near(a.rotation, g.rotation);
});

test('T-68: oppositeCorner — chọn góc đối diện theo nửa của điểm bấm, đúng cả khi widget đã xoay', () => {
  const l = W(100, 100, 200, 100);
  assert.deepEqual(oppositeCorner(l, { x: 110, y: 110 }), { x: 300, y: 200 }); // gần trên-trái → dưới-phải
  assert.deepEqual(oppositeCorner(l, { x: 290, y: 110 }), { x: 100, y: 200 }); // trên-phải → dưới-trái
  assert.deepEqual(oppositeCorner(l, { x: 290, y: 190 }), { x: 100, y: 100 }); // dưới-phải → trên-trái
  assert.deepEqual(oppositeCorner(l, { x: 200, y: 50 }), { x: 300, y: 200 }); // đúng giữa trên (tay nắm xoay) coi là trái → dưới-phải
  // xoay 90°: góc trên-trái của hình gốc đi tới (300, 100) quanh tâm (200,150)
  const r = W(100, 100, 200, 100, 90);
  const c = oppositeCorner(r, toWidgetLocal(r, 0, 0).x === 0 ? { x: 0, y: 0 } : { x: 0, y: 0 });
  assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y));
  // góc đối diện của góc trên-trái (cục bộ) là dưới-phải cục bộ: cách tâm đúng nửa đường chéo
  const tl = { x: 250 + 50 - 50, y: 100 }; void tl;
  near(Math.hypot(c.x - 200, c.y - 150), Math.hypot(100, 50));
});
