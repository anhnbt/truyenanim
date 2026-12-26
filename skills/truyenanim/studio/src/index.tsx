import { canh as boCanh } from '@truyen/canh';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Composition, continueRender, delayRender, interpolate, registerRoot, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { datHat } from './co-ve';
import { Anh, INK, MANH } from './hinh';
import { CauMoc, DuLieu, FPS, lapLich } from './thoi-gian';

const CHU = "'Baloo 2 Truyen', 'Segoe UI', sans-serif";
const kep = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Font: React.FC = () => {
  const [cho] = useState(() => delayRender('phông chữ'));
  useLayoutEffect(() => {
    const f = new FontFace('Baloo 2 Truyen', `url(${staticFile('Baloo2.ttf')})`, { weight: '400 800' });
    f.load().then((x) => { document.fonts.add(x); continueRender(cho); });
  }, [cho]);
  return null;
};

const NHAN = { ke: '', tu_kho: 'Từ khó', hoi: 'Đố con!', goi_y: 'Trả lời' } as const;
const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PhuDe: React.FC<{ cau: CauMoc[]; t: number; noiBat: string[] }> = ({ cau, t, noiBat }) => {
  const i = cau.findIndex((x, j) => t >= x.tu - 0.15 && t < (cau[j + 1]?.tu ?? Infinity) - 0.15);
  if (i < 0) return null;
  const c = cau[i];
  const cho = c.cho && t > c.den + 0.2 ? Math.max(0, Math.ceil(c.den + 0.2 + c.cho - t)) : null;
  const tach = noiBat.length ? c.chu.split(new RegExp(`(${noiBat.map(thoat).join('|')})`, 'i')) : [c.chu];
  const vang = c.loai !== 'ke';
  return (
    <div style={{ position: 'absolute', left: 130, right: 130, bottom: 30, minHeight: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, backgroundImage: `url(${staticFile(vang ? 've/giay_vang.png' : 've/giay.png')})`, backgroundSize: '100% 100%', padding: '16px 44px', boxSizing: 'border-box' }}>
      {vang ? <span style={{ background: '#d5361f', color: '#fff', borderRadius: 22, padding: '6px 24px', fontSize: 42, whiteSpace: 'nowrap' }}>{NHAN[c.loai]}</span> : null}
      <span style={{ fontSize: c.chu.length > 95 ? 46 : 53, lineHeight: 1.15, textAlign: 'center', textWrap: 'balance' }}>
        {tach.map((p, k) => (k % 2 ? <span key={k} style={{ color: '#d5361f' }}>{p}</span> : p))}
      </span>
      {cho !== null ? <span style={{ flex: 'none', width: 104, height: 104, borderRadius: '50%', background: '#2f7f68', color: '#fff', fontSize: 68, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cho || '✓'}</span> : null}
    </div>
  );
};

const Canh: React.FC<{ c: ReturnType<typeof lapLich>[number]; d: DuLieu; dau: boolean }> = ({ c, d, dau }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const Hinh = boCanh[c.id];
  if (!Hinh) throw new Error(`canh.tsx chưa có cảnh "${c.id}"`);
  const mo = Math.min(dau ? 1 : interpolate(f, [0, 10], [0, 1], kep), interpolate(f, [c.dai - 8, c.dai], [1, 0], kep));
  return (
    <AbsoluteFill style={{ opacity: mo, fontFamily: CHU, fontWeight: 800, color: INK }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Hinh t={t} dai={c.dai / fps} ten={d.ten} m={(i) => c.cau[i]?.tu ?? 0} het={(i) => c.cau[i]?.den ?? 0} noi={(i) => t >= (c.cau[i]?.tu ?? Infinity) && t <= c.cau[i].den} />
        <Anh n="van_giay" o={0.8} />
        {/* Nạp sẵn nền phụ đề */}
        <g opacity={0}><Anh n="giay" /><Anh n="giay_vang" /></g>
      </svg>
      <PhuDe cau={c.cau} t={t} noiBat={[...d.noi_bat, ...(c.tu_kho ? [c.tu_kho] : [])]} />
      {c.cau.map((x, i) => (
        <React.Fragment key={i}>
          {x.tep ? <Sequence from={Math.round(x.tu * fps)}><Audio src={staticFile(x.tep)} /></Sequence> : null}
          {Array.from({ length: Math.floor(x.cho ?? 0) }, (_, k) => <Sequence key={k} from={Math.round((x.den + 0.2 + k) * fps)}><Audio src={staticFile('tich.wav')} volume={0.25} /></Sequence>)}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

const Phim: React.FC<{ d?: DuLieu }> = ({ d }) => (
  <AbsoluteFill style={{ background: '#fffaf0' }}>
    <Font />
    {d ? lapLich(d).map((c, i) => <Sequence key={c.id} from={c.dau} durationInFrames={c.dai}><Canh c={c} d={d} dau={i === 0} /></Sequence>) : null}
  </AbsoluteFill>
);

/** Vẽ một mảnh ra ảnh PNG nền trong. */
const VeManh: React.FC<{ ten: string }> = ({ ten }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const { khung, k = 1.3, ve } = MANH[ten];
    const x = ref.current!.getContext('2d', { willReadFrequently: true })!;
    x.setTransform(k, 0, 0, k, -khung[0] * k, -khung[1] * k);
    datHat(ten);
    ve(x);
  }, [ten]);
  return <canvas ref={ref} width={width} height={height} />;
};

registerRoot(() => (
  <>
    <Composition id="Phim" component={Phim} durationInFrames={300} fps={FPS} width={1920} height={1080} defaultProps={{}}
      calculateMetadata={async () => {
        const d: DuLieu = await (await fetch(staticFile('du_lieu.json'))).json();
        return { durationInFrames: lapLich(d).reduce((s, c) => s + c.dai, 0), props: { d } };
      }} />
    <Composition id="Manh" component={VeManh} durationInFrames={1} fps={FPS} width={100} height={100} defaultProps={{ ten: 'giay' }}
      calculateMetadata={({ props }) => {
        const { khung: [a, b, c, e], k = 1.3 } = MANH[props.ten];
        return { width: Math.round((c - a) * k), height: Math.round((e - b) * k) };
      }} />
    <Composition id="DanhSach" component={() => null} durationInFrames={1} fps={FPS} width={100} height={100} defaultProps={{ ds: [] as string[] }}
      calculateMetadata={() => ({ props: { ds: Object.keys(MANH) } })} />
  </>
));
