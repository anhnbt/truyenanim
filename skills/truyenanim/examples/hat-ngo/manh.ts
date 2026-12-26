import { BoManh, line, paint } from 'truyenanim';

const ngo = { c: '#f8c73c', dk: '#cf7f1e', lt: '#fff0a0', dir: 80, len: 18, w: 2, den: 22 };

/** Mảnh vẽ riêng của truyện này. Gốc toạ độ nên là điểm để xoay hoặc đặt mảnh. */
export const manh: BoManh = {
  ngo_trai: { khung: [-60, -75, 8, 75], k: 1.6, ve: (x) => { paint(x, 'M0 -62 C-34 -66 -56 -20 -48 16 C-42 46 -22 62 0 66 L4 30 L-5 2 L4 -30Z', { ...ngo, amp: 0.8 }); paint(x, 'M-22 40 C-16 56 -8 64 0 66 L3 40Z', { ...ngo, c: '#fff3cf', dk: '#d9b46a', lt: '#ffffff', amp: 0.6 }); line(x, 'M-34 -14 C-32 -34 -22 -46 -12 -50', '#fff6c8', 5, 0.8); } },
  ngo_phai: { khung: [-8, -75, 60, 75], k: 1.6, ve: (x) => { paint(x, 'M0 -62 C34 -66 56 -20 48 16 C42 46 22 62 0 66 L4 30 L-5 2 L4 -30Z', { ...ngo, amp: 0.8 }); paint(x, 'M22 40 C16 56 8 64 0 66 L3 40Z', { ...ngo, c: '#fff3cf', dk: '#d9b46a', lt: '#ffffff', amp: 0.6 }); } },
};
