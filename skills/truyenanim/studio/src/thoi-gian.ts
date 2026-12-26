import { Easing, interpolate } from 'remotion';

export const FPS = 30;
export type Cau = { loai: 'ke' | 'tu_kho' | 'hoi' | 'goi_y'; vai: string; chu: string; tep: string | null; giay: number; cho?: number };
export type DuLieu = { id: string; ten: string; noi_bat: string[]; canh: { id: string; tu_kho: string | null; cau: Cau[] }[] };
export type CauMoc = Cau & { tu: number; den: number };

/** Mốc thời gian (giây) trong từng cảnh. Sau câu hỏi chờ `cho` giây. run.mjs có bản sao để chọn khung xem thử. */
export const lapLich = (d: DuLieu) => {
  let dau = 0;
  return d.canh.map((c, i) => {
    let t = 0.6;
    const cau: CauMoc[] = c.cau.map((x) => {
      const m = { ...x, tu: t, den: t + x.giay };
      t = m.den + (x.cho ? x.cho + 0.4 : 0.45);
      return m;
    });
    const dai = Math.ceil((t + (i === d.canh.length - 1 ? 2 : 0.5)) * FPS);
    const r = { ...c, cau, dau, dai };
    dau += dai;
    return r;
  });
};

/** Đạo cụ của một cảnh. t: giây từ đầu cảnh. */
export type CanhProps = {
  t: number;
  /** độ dài cảnh (giây) */
  dai: number;
  ten: string;
  /** giây bắt đầu, giây kết thúc của câu thứ i (đếm từ 0, theo thứ tự đọc) */
  m: (i: number) => number;
  het: (i: number) => number;
  /** câu thứ i đang được đọc */
  noi: (i: number) => boolean;
};
export type BoCanh = Record<string, React.FC<CanhProps>>;

/** Chuyển mềm từ giá trị `tu` sang `den` trong khoảng giây a..b. */
export const em = (t: number, a: number, b: number, tu: number, den: number) =>
  interpolate(t, [a, Math.max(b, a + 0.01)], [tu, den], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
/** Độ há miệng khi đang nói. */
export const nhip = (t: number, dangNoi: boolean) => (dangNoi ? 0.35 + 0.35 * Math.abs(Math.sin(t * 9)) : 0);
