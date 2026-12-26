// Cọ vẽ kiểu màu nước và bút chì màu trên canvas.
// Ý tưởng lớp loang, mép đọng màu, nét chì đứt quãng tham khảo buildwithhanif/claude-animation-skill (MIT).
export type Ctx = CanvasRenderingContext2D;
export type Khung = [x0: number, y0: number, x1: number, y1: number];
/** Một mảnh vẽ rời. khung: vùng vẽ theo toạ độ riêng của mảnh. k: độ nét (điểm ảnh trên mỗi đơn vị). */
export type Manh = { khung: Khung; k?: number; ve: (x: Ctx) => void };
export type BoManh = Record<string, Manh>;
export type CoVe = {
  /** màu nền, sắc đậm, sắc nhạt (#rrggbb) */
  c: string; dk: string; lt: string;
  /** hướng nét chì: độ, hoặc hàm theo vị trí */
  dir?: number | ((x: number, y: number) => number);
  /** dài nét, rộng nét, diện tích cho mỗi nét (nhỏ = dày nét) */
  len?: number; w?: number; den?: number;
  /** độ rung tay, độ đậm mép, độ loang, loang mềm (nền trời), độ cong nét */
  amp?: number; edge?: number; wash?: number; soft?: boolean; bend?: number;
  /** vùng tối: tâm x, tâm y, bán kính, độ đậm, màu */
  shade?: [number, number, number, number, string?];
};

let seed = 7;
/** Đặt hạt ngẫu nhiên theo tên để vẽ lại vẫn ra đúng hình cũ. */
export const datHat = (ten: string) => {
  seed = [...ten].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
};
export const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
export const rr = (a: number, b: number) => a + R() * (b - a);
export const pick = <T,>(a: T[]) => a[Math.floor(R() * a.length)];
const NS = 'http://www.w3.org/2000/svg';
export function hex(c: string, a = 1) { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// Lấy mẫu đường SVG, rung nhẹ cho giống tay người
function hand(d: string, amp: number) {
  const el = document.createElementNS(NS, 'path'); el.setAttribute('d', d);
  const L = el.getTotalLength(), n = Math.max(12, Math.round(L / 6)), a = rr(0, 9), b = rr(0, 9), p = new Path2D(), box = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) {
    const q = el.getPointAtLength((i / n) * L), t = (i / n) * Math.PI * 2;
    const x = q.x + amp * (Math.sin(t * 5 + a) + 0.22 * Math.sin(t * 17 + b)), y = q.y + amp * (Math.cos(t * 4 + b) + 0.22 * Math.sin(t * 19 + a));
    if (i) p.lineTo(x, y); else p.moveTo(x, y);
    box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
  }
  p.closePath(); return { p, box };
}

/** Tô một hình khép kín (đường SVG): nền, màu loang, nét chì theo chiều lông, mép đọng màu. */
export function paint(x: Ctx, d: string, { c, dk, lt, dir = 60, len = 26, w = 2.2, den = 95, amp = 1.6, edge = 0.4, wash = 1, soft = false, bend = 0.25, shade }: CoVe) {
  const { p, box } = hand(d, amp), [x0, y0, x1, y1] = box, W = x1 - x0, H = y1 - y0, S = Math.max(W, H);
  x.save(); x.fillStyle = c; x.fill(p); x.clip(p);
  const spots = Math.min(70, 14 + (W * H) / 5000);
  for (let i = 0; i < spots; i++) { // màu loang không đều
    const cx = rr(x0, x1), cy = rr(y0, y1), r = rr(0.08, 0.32) * S, g = x.createRadialGradient(cx, cy, r * 0.2, cx, cy, r), k = pick([dk, lt, lt]), a = rr(0.06, 0.2) * wash;
    g.addColorStop(0, hex(k, a)); if (soft) g.addColorStop(0.5, hex(k, a * 0.4)); else g.addColorStop(0.75, hex(k, a * 0.9)); g.addColorStop(1, hex(k, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  if (shade) { const [sx, sy, sr, sa, sc] = shade, g = x.createRadialGradient(sx, sy, 0, sx, sy, sr); g.addColorStop(0, hex(sc || dk, sa)); g.addColorStop(1, hex(sc || dk, 0)); x.fillStyle = g; x.fillRect(x0, y0, W, H); }
  x.lineCap = 'round';
  const n = Math.min(9000, (W * H) / den);
  for (let i = 0; i < n; i++) { // nét chì theo chiều lông
    const px = rr(x0, x1), py = rr(y0, y1), a = ((typeof dir === 'function' ? dir(px, py) : dir) + rr(-13, 13)) * Math.PI / 180, l = len * rr(0.5, 1.3), b = l * rr(-bend, bend);
    x.strokeStyle = hex(pick([dk, dk, lt, lt, c]), rr(0.16, 0.6)); x.lineWidth = w * rr(0.45, 1.25);
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l / 2 - Math.sin(a) * b, py + Math.sin(a) * l / 2 + Math.cos(a) * b, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  x.filter = 'blur(2.5px)'; x.strokeStyle = hex(dk, edge); x.lineWidth = 9; x.stroke(p); x.filter = 'none'; // mép đọng màu
  x.restore();
  return p;
}
/** Nét chì đơn, đậm nhạt theo lực tay. */
export function line(x: Ctx, d: string, color: string, w = 3, a = 0.75) {
  const p = new Path2D(d); x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = hex(color, a * 0.6); x.lineWidth = w; x.stroke(p);
  x.translate(rr(-1, 1), rr(-1, 1)); x.lineWidth = w * 0.5; x.strokeStyle = hex(color, a); x.setLineDash([rr(14, 30), rr(1, 4), rr(20, 44), rr(1, 5)]); x.stroke(p); x.restore();
}
/** Vẽ trong hệ toạ độ dời, co giãn, xoay (độ). */
export function group(x: Ctx, tx: number, ty: number, s: number | [number, number], rot: number, f: () => void) { x.save(); x.translate(tx, ty); x.rotate(rot * Math.PI / 180); if (Array.isArray(s)) x.scale(...s); else x.scale(s, s); f(); x.restore(); }
export function blush(x: Ctx, cx: number, cy: number, r: number, c = '#e8643c', a = 0.5) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, hex(c, a)); g.addColorStop(0.6, hex(c, a * 0.7)); g.addColorStop(1, hex(c, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
export function shadow(x: Ctx, cx: number, cy: number, rx: number, ry: number) { x.save(); x.globalCompositeOperation = 'multiply'; x.filter = 'blur(6px)'; x.fillStyle = 'rgba(70,110,60,.45)'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.restore(); }

export const feather = (l: number, w: number) => `M0 13 C${l * 0.25} ${-w * 0.4} ${l * 0.7} ${-w * 1.5} ${l} ${w * 0.5} C${l * 0.8} ${w * 0.35} ${l * 0.4} ${w} 0 ${w * 0.6}Z`;
