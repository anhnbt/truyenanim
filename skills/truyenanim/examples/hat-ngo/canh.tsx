import { Anh, BoCanh, Chuoi, em, GaTrong, LoiNoi, Nen, nhip, Rom, TenTruyen, Vit } from 'truyenanim';

const San: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Nen t={t} />
    <Rom x={235} y={795} />
    <Chuoi x={1735} y={430} t={t} />
  </>
);

export const canh: BoCanh = {
  mo: ({ t, ten, noi }) => (
    <>
      <Nen t={t} nha={false} /><Rom x={235} y={795} /><Chuoi x={1735} y={430} t={t} />
      <GaTrong x={960} y={872} s={0.96} t={t} mat="mo" canh={Math.sin(t * 10) * 22 + 15} mieng={nhip(t, noi(0))} />
      <TenTruyen chu={ten} hien={em(t, 0, 0.5, 0.7, 1)} />
    </>
  ),
  'nhat-ngo': ({ t, m, noi }) => (
    <>
      <San t={t} />
      <GaTrong x={em(t, 0, 2, 420, 640)} y={870} s={0.95} t={t} mat="mo" nga={t < m(1) ? em(t, 2, 2.8, 0, 14) : em(t, m(1), m(1) + 0.8, 14, 0)} canh={t > 2.4 && t < m(1) ? Math.sin(t * 9) * 12 + 10 : 0} />
      <g transform="translate(985 815) rotate(24)"><Anh n="ngo_trai" /><Anh n="ngo_phai" /></g>
      <Vit x={em(t, m(1) - 0.3, m(1) + 1.8, 2100, 1330)} y={868} s={1.15} lat t={t} />
      {noi(1) && t > m(1) + 1.9 ? <LoiNoi x={1330} y={480} w={380} co={64} chu="ùng ục…" hien={em(t, m(1) + 1.9, m(1) + 2.2, 0, 1)} /> : null}
    </>
  ),
  'chia-doi': ({ t, m, het, noi }) => {
    const tach = em(t, m(0) + 0.8, m(0) + 1.6, 0, 1);
    const dua = em(t, m(0) + 1.8, het(0), 0, 1);
    const vui = t > het(1) ? 1 : 0;
    return (
      <>
        <San t={t} />
        <GaTrong x={640} y={870} s={0.95} t={t} mat={vui ? 'cuoi' : 'mo'} mieng={nhip(t, noi(1))} canh={vui ? Math.sin(t * 9) * 16 + 14 : 0} />
        <Vit x={1330} y={868} s={1.15} lat t={t} cuoi={vui} />
        <g transform={`translate(${985 - 26 * tach - 20 * dua} 815) rotate(${24 - 34 * tach})`}><Anh n="ngo_trai" /></g>
        <g transform={`translate(${985 + 26 * tach + 120 * dua} ${815 - Math.sin(dua * Math.PI) * 150}) rotate(${24 + 20 * tach + 180 * dua})`}><Anh n="ngo_phai" /></g>
      </>
    );
  },
  ket: ({ t, dai }) => (
    <>
      <San t={t} />
      <GaTrong x={720} y={870} s={1} t={t} mat="mo" canh={t > dai - 3 ? Math.sin(t * 10) * 25 + 20 : 0} />
      <Vit x={1200} y={868} s={1.2} lat t={t} cuoi={t > dai - 3 ? 1 : 0} />
    </>
  ),
};
