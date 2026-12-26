import { blush, BoManh, CoVe, Ctx, feather, group, hex, Khung, line, paint, pick, R, rr, shadow } from './co-ve';

// Nông trại: gà (hai màu), vịt, cây chuối, đống rơm, nhà, nền trời đất, khung chữ
type Mau = { than: string[]; canh: string[]; canh2: string[]; dau: string[]; co: string[]; gan: string; vay: string[]; bong: string; duoi: [number, number, number, string, string, string][] };
const MAU: Record<'tre' | 'bac', Mau> = {
  tre: { than: ['#f6c43c', '#cf8420', '#ffe98c'], canh: ['#e89a2e', '#a85a18', '#ffcf68'], canh2: ['#fbd257', '#d18a24', '#fff0a4'], dau: ['#f9cc46', '#d38b24', '#fff0a0'], co: ['#d98a22', '#ffe27a', '#fff1a8', '#c4701c', '#f2b536'], gan: '#8f4a14', vay: ['#c67a1d', '#d9952c'], bong: '#c9731c',
    duoi: [[232, 215, 46, '#b5562a', '#7c3218', '#e08a48'], [214, 235, 48, '#3f8f86', '#1f5d5c', '#7cc0ac'], [196, 215, 46, '#cf6a2c', '#93401a', '#f0a052'], [178, 190, 44, '#2f7f7a', '#184f50', '#69b3a2'], [246, 165, 38, '#d9822f', '#9c4d18', '#f7b862']] },
  bac: { than: ['#c65a30', '#8a3218', '#ee9560'], canh: ['#8e3c22', '#571f10', '#c56a42'], canh2: ['#b14c28', '#74290f', '#e08a58'], dau: ['#e08f42', '#a9561c', '#ffca84'], co: ['#e08a34', '#ffc268', '#b8541e', '#ffd88e', '#cf6a24'], gan: '#45170b', vay: ['#8a3218', '#74290f'], bong: '#6d2411',
    duoi: [[240, 270, 54, '#2d7a68', '#13453d', '#6dbd9f'], [224, 300, 56, '#1f5f63', '#0f393e', '#5aa6a2'], [208, 290, 54, '#37866a', '#174b3b', '#86cba4'], [192, 250, 50, '#8f4a26', '#54240f', '#cf8450'], [176, 205, 46, '#245f58', '#113a36', '#5fae9b'], [254, 200, 42, '#a9552a', '#672b12', '#e09458']] },
};
const O = ([c, dk, lt]: string[], o: Partial<CoVe>): CoVe => ({ c, dk, lt, ...o });
export const manhChung: BoManh = {};
const them = (ten: string, khung: Khung, k: number, ve: (x: Ctx) => void) => {
  manhChung[ten] = { khung, k, ve };
};

function rom(x: Ctx) {
  paint(x, 'M-215 0 C-196 -160 -90 -226 5 -226 C108 -226 196 -146 215 0Z', { c: '#ecc05a', dk: '#b07c2a', lt: '#fff0ac', dir: (px, py) => 90 + px * 0.24, len: 74, w: 2.8, den: 34, amp: 3 });
  for (let i = 0; i < 60; i++) { const a = rr(-1.5, 1.5), px = Math.sin(a) * 200, py = -Math.cos(a * 0.98) * 215 + 8; line(x, `M${px} ${py + 14} l${Math.sin(a) * rr(16, 34) + rr(-8, 8)} ${-rr(12, 34)}`, pick(['#c08c34', '#e3b24c', '#a87428']), rr(2, 3.6), 0.8); }
}


for (const [n, m] of Object.entries(MAU)) {
  them('ga_' + n + '_duoi', [-440, -330, 20, 150], 1.35, (x) => m.duoi.forEach(([a, l, w, c, dk, lt]) => group(x, -92, 52, 1, a, () => { paint(x, feather(l, w), { c, dk, lt, dir: -6, len: 44, w: 2, den: 38, bend: 0.12 }); line(x, `M8 ${w * 0.4} C${l * 0.3} ${w * 0.1} ${l * 0.7} ${-w * 0.35} ${l * 0.93} ${w * 0.35}`, dk, 2.4, 0.6); })));
  them('ga_' + n + '_than', [-170, -220, 200, 260], 1.35, (x) => {
    [-28, 52].forEach((l) => { paint(x, `M${l - 8} 175 L${l + 9} 175 L${l + 7} 226 C${l + 34} 226 ${l + 46} 234 ${l + 46} 240 L${l - 34} 240 C${l - 32} 232 ${l - 18} 228 ${l - 7} 227Z`, { c: '#e9923a', dk: '#b45f1c', lt: '#f9c06c', dir: 90, len: 12, w: 1.8, den: 22, amp: 0.7 }); [190, 202, 214].forEach((y) => line(x, `M${l - 6} ${y} q7 4 13 0`, '#a9561a', 1.8, 0.6)); });
    paint(x, 'M-140 34 C-165 140 -60 214 34 204 C126 194 170 108 152 18 C143 -40 152 -110 166 -168 L58 -196 C52 -124 28 -52 -22 -22 C-62 2 -112 4 -140 34Z', O(m.than, { dir: (px, py) => (py < -40 ? 100 : 165 - (px + 140) * 0.28), len: 30, w: 2.6, den: 34, shade: [10, 230, 170, 0.55, m.bong] }));
    for (let i = 0; i < 46; i++) line(x, `M${rr(-60, 125)} ${rr(20, 165)} q10 13 22 0`, pick(m.vay), 2, 0.42);
  });
  them('ga_' + n + '_canh', [-225, -20, 80, 185], 1.35, (x) => {
    paint(x, 'M62 34 C22 -22 -62 -14 -122 36 C-170 72 -196 108 -206 136 C-170 132 -158 138 -158 150 C-122 146 -104 152 -96 166 C-10 164 72 116 62 34Z', O(m.canh, { dir: 155, len: 40, w: 2.6, den: 30 }));
    ['M-6 128 C-60 142 -120 138 -156 148', 'M16 100 C-50 116 -130 110 -196 132', 'M30 72 C-40 84 -110 76 -160 96'].forEach((d) => line(x, d, m.gan, 3.4, 0.6));
    paint(x, 'M62 32 C28 -16 -40 -12 -88 22 C-74 28 -78 40 -90 50 C-62 48 -56 58 -62 72 C-34 66 -22 74 -20 88 C24 88 66 70 62 32Z', O(m.canh2, { dir: 150, len: 24, w: 2.3, den: 26 }));
  });
  them('ga_' + n + '_co', [30, -190, 190, 40], 1.35, (x) => { x.lineCap = 'round'; for (let i = 0; i < 260; i++) { const t = R(), px = 60 + t * 100 + rr(-4, 4), py = rr(-172, -28), l = rr(24, 50); x.strokeStyle = hex(pick(m.co), rr(0.35, 0.8)); x.lineWidth = rr(1.6, 4); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + rr(-6, 6), py + l * 0.5, px + (t - 0.55) * 22 - 6, py + l); x.stroke(); } });
  // Đầu: gốc toạ độ ở giữa đầu
  them('ga_' + n + '_dau', [-100, -150, 90, 110], 1.45, (x) => {
    group(x, 0, n === 'bac' ? 14 : 0, n === 'bac' ? 1.25 : 1, 0, () => paint(x, 'M-52 -34 C-80 -76 -46 -102 -27 -76 C-30 -124 12 -128 13 -86 C28 -120 62 -106 48 -64 C68 -68 66 -44 46 -34 C16 -56 -22 -56 -52 -34Z', { c: '#e2452f', dk: '#a3211c', lt: '#ff8a68', dir: 80, len: 20, w: 2.2, den: 24 }));
    paint(x, 'M-60 6 C-64 -38 -34 -64 4 -62 C42 -60 64 -32 62 0 C60 40 32 62 -4 62 C-38 62 -58 42 -60 6Z', O(m.dau, { dir: (px, py) => (Math.atan2(py, px - 50) * 180) / Math.PI, len: 20, w: 2.2, den: 24 }));
    paint(x, n === 'bac' ? 'M40 30 C74 44 74 104 44 104 C16 102 20 52 40 30Z' : 'M42 30 C70 44 68 92 44 92 C22 90 26 50 42 30Z', { c: '#e2452f', dk: '#a3211c', lt: '#ff8a68', dir: 90, len: 16, w: 2, den: 22, amp: 1 });
  });
}
them('mo_trong', [40, -40, 125, 50], 1.45, (x) => { paint(x, 'M48 -14 L112 -20 L98 34 L46 26Z', { c: '#a52a26', dk: '#6d1414', lt: '#c94a3e', den: 40, len: 12 }); paint(x, 'M56 16 C70 4 86 8 92 18 C80 26 66 28 56 24Z', { c: '#f08a86', dk: '#cf5a5a', lt: '#ffb9b0', den: 40, len: 8, amp: 0.6 }); });
them('mo_duoi', [35, 5, 120, 50], 1.45, (x) => paint(x, 'M50 14 C72 16 94 24 110 38 C86 44 62 38 44 28Z', { c: '#e08126', dk: '#a9561a', lt: '#f7b45c', dir: 15, len: 16, w: 1.8, den: 22, amp: 0.8 }));
them('mo_tren', [40, -45, 145, 10], 1.45, (x) => { paint(x, 'M48 -26 C78 -38 110 -34 134 -20 C108 -12 80 -4 52 0Z', { c: '#f2a03a', dk: '#b9641c', lt: '#ffd07c', dir: 5, len: 20, w: 1.8, den: 20, amp: 0.8 }); line(x, 'M76 -24 q8 -2 12 1', '#8f4a14', 3, 0.8); });
them('ma', [-40, -40, 40, 40], 1.2, (x) => blush(x, 0, 0, 36, '#e8542c', 0.75));
them('bong', [-215, -34, 215, 34], 1, (x) => shadow(x, 0, 0, 175, 15));

them('vit_than', [-115, -25, 105, 128], 1.35, (x) => {
  [-22, 24].forEach((l) => paint(x, `M${l - 6} 84 L${l + 6} 84 L${l + 6} 108 C${l + 26} 108 ${l + 34} 114 ${l + 32} 120 L${l - 14} 120 C${l - 14} 113 ${l - 8} 110 ${l - 6} 108Z`, { c: '#ef9238', dk: '#b9601c', lt: '#ffc272', den: 22, len: 9, w: 1.6, amp: 0.6 }));
  paint(x, 'M-98 -8 C-86 8 -62 12 -30 6 C0 0 20 -14 44 -10 C92 -2 100 44 78 74 C54 104 -36 108 -70 80 C-98 56 -108 24 -98 -8Z', { c: '#fdf8ea', dk: '#a9b6c4', lt: '#ffffff', dir: (px) => 160 - px * 0.2, len: 24, w: 2, den: 34, edge: 0.55, shade: [-10, 112, 90, 0.6, '#9fb0c4'] });
  paint(x, 'M34 26 C2 8 -44 16 -72 34 C-60 40 -62 48 -68 54 C-46 54 -44 62 -46 70 C-6 80 40 66 34 26Z', { c: '#f3efe2', dk: '#8fa0b4', lt: '#ffffff', dir: 160, len: 26, w: 2, den: 26, edge: 0.6 });
});
them('vit_dau', [-65, -90, 65, 62], 1.35, (x) => {
  paint(x, 'M-52 2 C-54 -34 -28 -54 2 -54 C34 -54 54 -30 52 0 C50 34 28 52 -2 52 C-34 52 -50 32 -52 2Z', { c: '#fffaf0', dk: '#aebac6', lt: '#ffffff', dir: (px, py) => (Math.atan2(py, px - 40) * 180) / Math.PI, len: 16, w: 1.9, den: 28, edge: 0.5 });
  [[-6, -50, -14, -74], [2, -52, 2, -80], [8, -50, 18, -72]].forEach(([a, b, c, d]) => line(x, `M${a} ${b} Q${(a + c) / 2 - 5} ${(b + d) / 2} ${c} ${d}`, '#8fa0b4', 4, 0.8)); blush(x, 4, 14, 19, '#ee7a62', 0.6);
});
them('vit_trong', [30, -15, 92, 34], 1.35, (x) => paint(x, 'M38 -2 L84 -6 L74 26 L36 20Z', { c: '#a8322c', dk: '#6d1414', lt: '#c94a3e', den: 40, len: 9 }));
them('vit_mo_duoi', [25, 5, 95, 45], 1.35, (x) => paint(x, 'M36 12 C58 14 74 20 84 30 C66 38 46 32 32 22Z', { c: '#e2862a', dk: '#a9561a', lt: '#f9ba66', dir: 15, len: 12, w: 1.6, den: 20, amp: 0.7 }));
them('vit_mo_tren', [30, -30, 105, 14], 1.35, (x) => paint(x, 'M38 -14 C58 -24 82 -20 96 -8 C78 0 58 4 40 6Z', { c: '#f4a540', dk: '#bb691e', lt: '#ffd488', dir: 5, len: 14, w: 1.6, den: 18, amp: 0.7 }));

const laChuoi = (x: Ctx, rot: number, s: number, c: string, dk: string, lt: string) => group(x, 0, -10, s, rot, () => { paint(x, 'M0 0 C60 -62 205 -74 305 6 C214 44 76 46 0 0Z', { c, dk, lt, dir: (px) => 62 + px * 0.05, len: 40, w: 2.4, den: 40, amp: 2.4 }); line(x, 'M8 -1 C100 -18 200 -20 288 2', '#e3efb0', 5, 0.7); });
them('chuoi_sau', [-290, -90, 290, 190], 1.15, (x) => { laChuoi(x, 160, 0.85, '#5b9a4c', '#2f6a35', '#9acb78'); laChuoi(x, 24, 0.8, '#5b9a4c', '#2f6a35', '#9acb78'); });
them('chuoi_than', [-60, -25, 70, 385], 1.15, (x) => paint(x, 'M-34 372 C-46 210 -40 90 -20 -10 L34 -10 C26 110 32 230 46 372Z', { c: '#b7c77c', dk: '#7c8f49', lt: '#e4ebb4', dir: 90, len: 60, w: 2.6, den: 40 }));
them('chuoi_truoc', [-330, -350, 330, 60], 1.15, (x) => { laChuoi(x, -150, 1, '#74b35c', '#3d7c3d', '#b7dc8c'); laChuoi(x, -32, 0.95, '#6bab55', '#387738', '#aed684'); laChuoi(x, -94, 1.05, '#86c169', '#4a8a45', '#c8e6a0'); });
them('rom', [-265, -260, 265, 25], 1.25, (x) => rom(x));

const FULL: Khung = [0, 0, 1920, 1080];
them('troi', FULL, 1, (x) => paint(x, 'M-20 -20 H1940 V1100 H-20Z', { c: '#bfe3ee', dk: '#7fbcd6', lt: '#fff6da', dir: 4, len: 90, w: 3, den: 1100, edge: 0, wash: 1.5, soft: true }));
them('mat_troi', [-430, -430, 430, 430], 1, (x) => { const g = x.createRadialGradient(0, 0, 40, 0, 0, 420); g.addColorStop(0, 'rgba(255,214,110,.95)'); g.addColorStop(1, 'rgba(255,226,150,0)'); x.fillStyle = g; x.fillRect(-430, -430, 860, 860); paint(x, 'M-105 0 a105 105 0 1 0 210 0 a105 105 0 1 0 -210 0Z', { c: '#fbc443', dk: '#e8932a', lt: '#ffec9c', dir: 35, len: 30, den: 40, amp: 2.4 }); });
them('may', [-20, -20, 240, 110], 1, (x) => paint(x, 'M10 92 C-30 60 14 24 50 40 C62 -10 138 -10 150 34 C190 10 236 44 212 92Z', { c: '#ffffff', dk: '#b9d6e2', lt: '#ffffff', dir: 5, len: 30, den: 120, amp: 3 }));
them('doi', FULL, 1, (x) => {
  paint(x, 'M-20 560 C140 420 300 500 430 470 C620 400 760 480 930 440 C1160 380 1330 470 1500 420 C1680 380 1800 440 1940 430 V760 H-20Z', { amp: 3, c: '#a9cfc0', dk: '#6fa79c', lt: '#d8ecd4', dir: 70, len: 34, den: 260, wash: 1.6 });
  paint(x, 'M-20 600 C300 490 560 550 900 530 C1300 505 1600 480 1940 560 V1100 H-20Z', { amp: 3, c: '#b5d873', dk: '#7fb04c', lt: '#e6f2a6', dir: 80, len: 30, den: 200, wash: 1.7 });
});
them('nha', [500, 270, 950, 620], 1.1, (x) => group(x, 400, 40, 1, 0, () => {
  paint(x, 'M160 380 H486 V566 H160Z', { c: '#f8e6c4', dk: '#d3b07c', lt: '#fff8e6', dir: 88, len: 34, den: 70 });
  paint(x, 'M112 390 C190 330 270 280 322 244 C380 284 460 334 534 390Z', { c: '#cf6547', dk: '#93372a', lt: '#ef9d78', dir: 62, len: 30, w: 3, den: 34 });
  for (let j = 0; j < 4; j++) for (let i = -j * 2 - 1; i <= j * 2 + 1; i++) line(x, `M${322 + i * 26 - 13} ${290 + j * 26} q13 14 26 0`, '#8c3426', 2.6, 0.5);
  paint(x, 'M288 456 H362 V566 H288Z', { c: '#96643c', dk: '#5f3a1e', lt: '#c4925e', dir: 90, len: 40, den: 28 });
  [[190, 440], [396, 440]].forEach(([a, b]) => { paint(x, `M${a - 7} ${b - 7} h72 v70 h-72Z`, { c: '#a8713f', dk: '#6a4322', lt: '#cf9c66', den: 40 }); paint(x, `M${a} ${b} h58 v56 h-58Z`, { c: '#a9d8ea', dk: '#6aaecb', lt: '#eafaff', den: 60, len: 18 }); line(x, `M${a + 29} ${b} v56 M${a} ${b + 28} h58`, '#8a5a34', 5, 0.9); });
}));
them('dat', FULL, 1, (x) => {
  paint(x, 'M-20 672 C400 600 900 640 1940 622 V1100 H-20Z', { amp: 3, c: '#8fc65c', dk: '#558f3c', lt: '#cde888', dir: 82, len: 34, w: 2.6, den: 120, wash: 1.6 });
  const co = (cx: number, cy: number, s: number) => { for (let i = 0; i < 12; i++) { const a = rr(-0.9, 0.9), l = rr(26, 58) * s; line(x, `M${cx + a * 26} ${cy} Q${cx + a * 30} ${cy - l * 0.6} ${cx + a * 56} ${cy - l}`, pick(['#4f8f3a', '#6fb04a', '#a6d26a', '#3f7a34']), rr(2.5, 5) * s, 0.8); } };
  const hoa = (cx: number, cy: number, c: string, s = 1) => group(x, cx, cy, s, rr(-20, 20), () => { for (let i = 0; i < 5; i++) group(x, 0, 0, 1, i * 72, () => paint(x, 'M0 0 C-12 -10 -10 -26 0 -28 C10 -26 12 -10 0 0Z', { c, dk: '#b3302c', lt: '#ffc2b0', den: 18, len: 9, w: 1.6, amp: 0.8 })); paint(x, 'M-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0Z', { c: '#f8d34e', dk: '#cf942a', lt: '#fff0a0', den: 20, len: 5, amp: 0.4 }); });
  [[520, 742, 0.7], [1085, 706, 0.6], [1340, 700, 0.6], [1630, 730, 0.7], [560, 868, 1.1], [1010, 880, 1.1], [1640, 878, 1.2], [90, 880, 1.2]].forEach(([a, b, s]) => co(a, b, s));
  hoa(520, 838, '#ee6a58'); hoa(585, 846, '#f28a74', 0.8); hoa(1650, 846, '#ee6a58', 0.95); hoa(1595, 862, '#f6b04c', 0.75); hoa(120, 850, '#f28a74', 0.9);
});
const GIAY = { c: '#fff9ea', dk: '#d8c49a', lt: '#ffffff', dir: 3, len: 60, den: 420, edge: 0.6 };
them('giay', [-5, -5, 1665, 155], 1, (x) => paint(x, 'M8 8 C500 0 1200 2 1652 8 C1662 50 1660 100 1650 142 C1200 150 500 150 10 142 C0 100 0 50 8 8Z', GIAY));
them('giay_vang', [-5, -5, 1665, 155], 1, (x) => paint(x, 'M8 8 C500 0 1200 2 1652 8 C1662 50 1660 100 1650 142 C1200 150 500 150 10 142 C0 100 0 50 8 8Z', { ...GIAY, c: '#ffedb0', dk: '#dcae52', lt: '#fff8da' }));
const bongNoi = (k: number) => (x: Ctx) => group(x, 0, 0, [k, 1], 0, () => paint(x, 'M-190 -50 C-150 -90 130 -92 176 -46 C214 0 188 62 120 74 C40 82 -30 80 -84 74 C-116 100 -150 116 -196 124 C-170 104 -152 84 -150 62 C-216 40 -224 -14 -190 -50Z', { ...GIAY, c: '#fffdf6', len: 40, den: 300 }));
them('loi_trai', [-225, -100, 225, 135], 1.15, bongNoi(1)); them('loi_phai', [-225, -100, 225, 135], 1.15, bongNoi(-1));
them('lich', [-145, -155, 145, 155], 1.1, (x) => { paint(x, 'M-130 -138 C-40 -142 60 -142 130 -138 C134 -40 134 60 130 140 C40 144 -50 144 -130 140 C-134 40 -134 -60 -130 -138Z', { ...GIAY, c: '#fffdf4', len: 30, den: 260 }); paint(x, 'M-132 -140 C-40 -144 60 -144 132 -140 C133 -118 133 -94 131 -74 C40 -70 -50 -70 -131 -74 C-133 -96 -133 -118 -132 -140Z', { c: '#e2452f', dk: '#a3211c', lt: '#ff8a68', dir: 5, len: 30, den: 30 }); });
them('tay', [-40, -110, 365, 85], 1.2, (x) => { paint(x, 'M-10 -50 C90 -100 240 -70 345 5 C312 12 308 28 280 34 C268 50 246 50 225 48 C130 62 40 62 0 40 C-22 20 -25 -25 -10 -50Z', O(MAU.bac.canh, { dir: 12, len: 40, w: 2.6, den: 28 })); ['M70 30 C150 36 210 24 280 32', 'M60 4 C160 8 250 -2 330 6', 'M60 -24 C130 -34 200 -30 270 -12'].forEach((d) => line(x, d, MAU.bac.gan, 3.4, 0.55)); });
them('van_giay', [0, 0, 1920, 1080], 1, (x) => { const im = x.createImageData(1920, 1080), d = im.data, n = Float32Array.from({ length: 1920 * 1081 }, R); for (let i = 0; i < 1920 * 1080; i++) { const v = (n[i] + n[i + 1] + n[i + 1919] + n[i + 1920]) / 4 - 0.5; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v > 0 ? 255 : 70; d[i * 4 + 3] = Math.min(60, Math.abs(v) * 150); } x.putImageData(im, 0, 0); });
