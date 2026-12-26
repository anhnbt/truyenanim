import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { manh as manhRieng } from '@truyen/manh';
import { BoManh } from './co-ve';
import { manhChung } from './manh-chung';

export const MANH: BoManh = { ...manhChung, ...manhRieng };
export const INK = '#3b2414';

/** Một mảnh vẽ. Chờ ảnh giải mã xong mới cho chụp khung hình. */
export const Anh: React.FC<{ n: string; o?: number }> = ({ n, o }) => {
  if (!MANH[n]) throw new Error(`Chưa có mảnh "${n}" trong manh.ts`);
  const [a, b, c, d] = MANH[n].khung;
  const ref = useRef<SVGImageElement>(null);
  const [cho] = useState(() => delayRender(`mảnh ${n}`));
  useEffect(() => {
    const anh = new Image();
    anh.src = staticFile(`ve/${n}.png`);
    const el = ref.current as (SVGImageElement & { decode?: () => Promise<void> }) | null;
    Promise.all([anh.decode(), el?.decode?.()]).then(() => continueRender(cho));
  }, [cho, n]);
  return <image ref={ref} href={staticFile(`ve/${n}.png`)} x={a} y={b} width={c - a} height={d - b} opacity={o} preserveAspectRatio="none" />;
};

export const Chuoi: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${Math.sin(t * 1.1) * 1.6})`}><Anh n="chuoi_sau" /></g>
    <Anh n="chuoi_than" />
    <g transform={`rotate(${Math.sin(t * 1.3) * 2})`}><Anh n="chuoi_truoc" /></g>
  </g>
);
export const Rom: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Anh n="rom" /></g>;

export const Nen: React.FC<{ t: number; matTroi?: number; toi?: number; nha?: boolean }> = ({ t, matTroi = 380, toi = 0, nha = true }) => (
  <g>
    <Anh n="troi" />
    <g transform={`translate(330 ${matTroi}) rotate(${Math.sin(t * 0.8) * 3}) scale(${1 + Math.sin(t * 2) * 0.012})`}><Anh n="mat_troi" /></g>
    <g transform={`translate(${600 + t * 6} 110)`}><Anh n="may" /></g>
    <g transform={`translate(${1180 - t * 5} 70) scale(0.8)`}><Anh n="may" /></g>
    <Anh n="doi" />
    {nha ? <Anh n="nha" /> : null}
    <Anh n="dat" />
    {toi ? <rect width={1920} height={1080} fill="#1d2b53" opacity={toi} /> : null}
  </g>
);

const net = { fill: 'none', stroke: '#3a2416', strokeWidth: 5.5, strokeLinecap: 'round' } as const;

/** mieng: 0 ngậm mỏ, 1 há to. nga: góc ngửa đầu. canh: góc vẫy cánh. */
export const GaTrong: React.FC<{
  x: number; y: number; s?: number; lat?: boolean; mieng?: number; nga?: number; canh?: number; mat?: 'cuoi' | 'mo' | 'buon'; do?: number; bac?: boolean; t: number;
}> = ({ x, y, s = 1, lat, mieng = 0, nga = 0, canh = 0, mat = 'cuoi', do: doMat = 0, bac, t }) => {
  const n = bac ? 'ga_bac' : 'ga_tre';
  const chop = mat !== 'cuoi' && t % 3.2 < 0.13;
  return (
    <g transform={`translate(${x} ${y}) scale(${lat ? -s : s} ${s}) translate(0 -238)`}>
      <g transform="translate(0 236)"><Anh n="bong" /></g>
      <g transform={`translate(0 238) scale(1 ${1 + Math.sin(t * 3) * 0.008}) translate(0 -238)`}>
        <g transform={`rotate(${Math.sin(t * 2.3) * 2.2 + canh * 0.08} -92 52)`}><Anh n={`${n}_duoi`} /></g>
        <Anh n={`${n}_than`} />
        <g transform={`rotate(${nga + Math.sin(t * 1.7) * 0.8} 100 -165) translate(118 -208) scale(1.08)`}>
          <g transform={`translate(0 ${4 - 4 * mieng}) translate(48 4) scale(1 ${mieng}) translate(-48 -4)`}><Anh n="mo_trong" /></g>
          <g transform={`translate(0 ${-13 * (1 - mieng)}) rotate(${-17 + 19 * mieng} 48 18)`}><Anh n="mo_duoi" /></g>
          <Anh n={`${n}_dau`} />
          <g transform={`rotate(${5 - 9 * mieng} 50 -10)`}><Anh n="mo_tren" /></g>
          <g transform={`translate(0 24) scale(${0.72 + doMat * 0.45})`}><Anh n="ma" o={0.6 + doMat * 0.4} /></g>
          {mat === 'cuoi' || chop ? (
            <path d={chop ? 'M5 -12 q15 7 31 0' : 'M4 -8 Q20 -32 37 -8'} {...net} />
          ) : (
            <>
              <ellipse cx={20} cy={-14} rx={17} ry={20} fill="#fffdf4" stroke="#b98a4a" strokeWidth={1.5} />
              <ellipse cx={mat === 'buon' ? 22 : 26} cy={mat === 'buon' ? -6 : -16} rx={9} ry={11} fill="#2b1c14" />
              <circle cx={mat === 'buon' ? 25 : 29} cy={mat === 'buon' ? -11 : -21} r={3.4} fill="#fff" />
              {mat === 'buon' ? <path d="M2 -16 Q20 -33 38 -22 L38 -40 L0 -40Z" fill={bac ? '#e08f42' : '#f3bd3c'} /> : null}
              <path d={mat === 'buon' ? 'M2 -16 Q20 -32 38 -22' : 'M4 -20 C8 -38 32 -40 37 -20'} {...net} strokeWidth={3.4} stroke="#7a4316" />
            </>
          )}
          <path d={mat === 'buon' ? 'M0 -38 Q16 -54 34 -56' : 'M0 -44 C10 -54 24 -54 34 -46'} {...net} strokeWidth={4} stroke="#a9621c" opacity={0.8} />
        </g>
        <Anh n={`${n}_co`} />
        <g transform={`rotate(${canh} 40 40)`}><Anh n={`${n}_canh`} /></g>
      </g>
    </g>
  );
};

export const Vit: React.FC<{ x: number; y: number; s?: number; lat?: boolean; cuoi?: number; t: number }> = ({ x, y, s = 1, lat, cuoi = 0, t }) => {
  const ha = cuoi * (0.7 + 0.3 * Math.sin(t * 14));
  return (
    <g transform={`translate(${x} ${y}) scale(${lat ? -s : s} ${s})`}>
      <g transform="scale(0.52)"><Anh n="bong" /></g>
      <g transform={`translate(0 ${-118 - Math.abs(Math.sin(t * 11)) * 12 * cuoi})`}>
        <Anh n="vit_than" />
        <g transform={`translate(52 -44) rotate(${-10 * cuoi + Math.sin(t * 2) * 1.5})`}>
          <g transform={`translate(38 6) scale(1 ${ha}) translate(-38 -6)`}><Anh n="vit_trong" /></g>
          <g transform={`translate(0 ${-9 * (1 - ha)}) rotate(${-15 + 16 * ha} 36 16)`}><Anh n="vit_mo_duoi" /></g>
          <Anh n="vit_dau" />
          <Anh n="vit_mo_tren" />
          <path d="M4 -12 Q16 -30 28 -12" {...net} strokeWidth={5} />
        </g>
      </g>
    </g>
  );
};

/** Bong bóng lời nói, w: bề rộng, duoi: -1 đuôi bên trái, 1 bên phải. */
export const LoiNoi: React.FC<{ x: number; y: number; chu: string; w?: number; hien?: number; duoi?: -1 | 1; co?: number }> = ({ x, y, chu, w = 420, hien = 1, duoi = -1, co = 86 }) => (
  <g transform={`translate(${x} ${y}) rotate(-4) scale(${hien})`}>
    <g transform={`scale(${w / 400} 1)`}><Anh n={duoi < 0 ? 'loi_trai' : 'loi_phai'} /></g>
    <text y={co * 0.28} textAnchor="middle" fontSize={co} fontWeight={800} fill="#d63c26">{chu}</text>
  </g>
);

/** Biển tên truyện ở cảnh mở đầu. */
export const TenTruyen: React.FC<{ chu: string; hien?: number; co?: number }> = ({ chu, hien = 1, co = 92 }) => (
  <g transform={`translate(960 210) scale(${hien})`}>
    <g transform="translate(-690 -105) scale(0.831 1.26)"><Anh n="giay" /></g>
    <text y={24} textAnchor="middle" fontSize={co} fontWeight={800} fill="#d5361f">{chu}</text>
  </g>
);
