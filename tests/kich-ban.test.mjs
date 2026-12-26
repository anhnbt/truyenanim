import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { kiemKichBan, lapLich, traiCau } from '../skills/truyenanim/run.mjs';

const mau = () => JSON.parse(fs.readFileSync(new URL('../skills/truyenanim/examples/hat-ngo/script.json', import.meta.url), 'utf8'));

test('truyện mẫu hợp lệ', () => assert.deepEqual(kiemKichBan(mau()), { loi: [], nhac: [] }));

test('báo lỗi: vai lạ, id trùng, trường gõ sai, thiếu giọng kể', () => {
  const k = mau();
  k.canh[1].loi[0][0] = 'meo'; k.canh[2].id = 'mo'; k.canh[0].tukho = []; delete k.giong.ke;
  const { loi } = kiemKichBan(k);
  for (const s of ['"meo"', 'trùng', '"tukho"', 'giong']) assert.ok(loi.some((l) => l.includes(s)), s);
});

test('nhắc khi câu quá dài và khi không có câu hỏi', () => {
  const k = mau();
  k.canh.forEach((c) => delete c.hoi);
  k.canh[0].loi[0][1] = 'dài '.repeat(40);
  const { nhac } = kiemKichBan(k);
  assert.ok(nhac.some((l) => l.includes('40 tiếng')) && nhac.some((l) => l.includes('câu hỏi')));
});

test('thứ tự đọc, hoi_truoc và doc_thay', () => {
  const k = mau();
  k.doc_thay = { 'ùng ục': 'ùng, ục' };
  const c = traiCau(k);
  assert.deepEqual(c[2].cau.map((x) => x.loai), ['ke', 'ke', 'tu_kho', 'hoi', 'goi_y']);
  assert.deepEqual(c[3].cau.map((x) => x.loai), ['hoi', 'ke']);
  assert.ok(c[1].cau[1].doc.includes('ùng, ục') && c[1].cau[1].chu.includes('ùng ục'));
  assert.equal(c[2].cau[3].cho, 5);
});

test('lịch: chờ sau câu hỏi, cảnh nối liền nhau', () => {
  const [a, b] = lapLich({ canh: [{ id: 'a', cau: [{ giay: 2, cho: 5 }, { giay: 1 }] }, { id: 'b', cau: [{ giay: 1 }] }] });
  assert.ok(Math.abs(a.cau[1].tu - 8) < 1e-9);
  assert.equal(b.dau, a.dai);
});
