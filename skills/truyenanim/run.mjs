#!/usr/bin/env node
// truyenanim: dựng video kể chuyện từ một bài đọc. Xem SKILL.md.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.dirname(fileURLToPath(import.meta.url));
const NHA = process.env.TRUYENANIM_HOME || path.join(os.homedir(), '.truyenanim');
const WIN = process.platform === 'win32';
const FPS = 30;
const thamSo = process.argv.slice(2);
const JSON_RA = thamSo.includes('--json');
const co = (ten) => { const i = thamSo.indexOf(ten); return i < 0 ? undefined : thamSo[i + 1]; };
const log = (...a) => console.error(...a);
const raStdout = console.log.bind(console);
console.log = log; // thư viện cũng in ra stdout; stdout chỉ dành cho JSON kết quả
const doc = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const ghi = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof d === 'string' || Buffer.isBuffer(d) ? d : JSON.stringify(d, null, 1)); };
const bam = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);
class Loi extends Error { constructor(m, them = {}) { super(m); this.them = them; } }

// ---------- môi trường
const cauHinh = () => { try { return doc(path.join(NHA, 'config.json')); } catch { return {}; } };
const thuVien = () => cauHinh().node_modules || path.join(NHA, 'studio', 'node_modules');
const pyTrong = (venv) => path.join(venv, WIN ? 'Scripts/python.exe' : 'bin/python');
const chayDuoc = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return r.status === 0 ? (r.stdout || r.stderr || '').split('\n')[0].trim() || 'có' : null; };

/** Máy đọc: VieNeu (chạy trên máy) nếu có, không thì edge-tts (gửi chữ lên Microsoft). */
function mayDoc(muon) {
  const ds = [process.env.TRUYENANIM_PYTHON, cauHinh().python, pyTrong(path.join(NHA, 'vieneu')), pyTrong(path.join(NHA, 'edge'))].filter((p) => p && fs.existsSync(p));
  for (const [may, mod] of [['vieneu', 'vieneu'], ['edge', 'edge_tts']]) {
    if (muon && muon !== may) continue;
    for (const python of ds) if (spawnSync(python, ['-c', `import importlib.util,sys;sys.exit(importlib.util.find_spec("${mod}") is None)`]).status === 0) return { may, python };
  }
  return null;
}

const coTrinhDuyet = () => fs.existsSync(path.join(thuVien(), '.remotion', 'chrome-headless-shell'));

function doctor() {
  const co_thu_vien = coTrinhDuyet() && fs.existsSync(path.join(thuVien(), '@remotion', 'renderer')) && fs.existsSync(path.join(thuVien(), '@remotion', 'bundler'));
  const giong = mayDoc();
  const ffmpeg = chayDuoc('ffmpeg', ['-version']);
  const thieu = [];
  if (!ffmpeg) thieu.push('ffmpeg (Windows: winget install Gyan.FFmpeg; macOS: brew install ffmpeg; Ubuntu: apt install ffmpeg)');
  return {
    state: !ffmpeg ? 'ask_user' : !co_thu_vien ? 'needs_setup' : 'ready',
    node: process.version, ffmpeg, remotion: co_thu_vien ? thuVien() : null, giong: giong ? giong.may : null, thieu,
    next: !ffmpeg ? 'Báo người dùng cài phần còn thiếu, rồi chạy lại doctor.' : !co_thu_vien ? 'Xin phép người dùng (tải khoảng 300 MB) rồi chạy: setup' : giong ? 'Tạo truyện: new <thư mục>' : 'Dựng được phim không tiếng. Muốn có giọng: hỏi người dùng rồi chạy setup --giong vieneu hoặc setup --giong edge.',
  };
}

async function setup() {
  const giong = co('--giong'), sanCo = co('--node-modules'), python = co('--python');
  if (python) {
    if (!fs.existsSync(python)) throw new Loi(`Không thấy ${python}`);
    ghi(path.join(NHA, 'config.json'), { ...cauHinh(), python: path.resolve(python) });
    return doctor();
  }
  if (sanCo) {
    const p = path.resolve(sanCo);
    if (!fs.existsSync(path.join(p, '@remotion', 'renderer'))) throw new Loi(`Không thấy @remotion/renderer trong ${p}`);
    ghi(path.join(NHA, 'config.json'), { ...cauHinh(), node_modules: p });
  } else if (giong) {
    if (!['vieneu', 'edge'].includes(giong)) throw new Loi('--giong nhận vieneu hoặc edge');
    const venv = path.join(NHA, giong), py = WIN ? ['py', '-3'] : ['python3'];
    const goi = chayDuoc(py[0], [...py.slice(1), '--version']) ? py : ['python'];
    log(`Tạo ${venv}…`);
    execFileSync(goi[0], [...goi.slice(1), '-m', 'venv', venv], { stdio: ['ignore', 2, 2] });
    execFileSync(pyTrong(venv), ['-m', 'pip', 'install', ...(giong === 'vieneu' ? ['vieneu==3.8.7', 'soundfile'] : ['edge-tts>=7'])], { stdio: ['ignore', 2, 2] });
  } else {
    const dich = path.join(NHA, 'studio');
    for (const f of ['package.json', 'package-lock.json']) ghi(path.join(dich, f), fs.readFileSync(path.join(GOC, 'studio', f)));
    log(`Cài Remotion vào ${dich}…`);
    execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: dich, stdio: ['ignore', 2, 2], shell: WIN });
  }
  if (!giong) { log('Trình duyệt dựng hình (tải khoảng 130 MB nếu chưa có)…'); await (await napRemotion()).R.ensureBrowser(); }
  return { ...doctor(), da_cai: sanCo ? 'node_modules có sẵn' : giong || 'remotion' };
}

// ---------- truyện
function thuMuc() {
  const a = thamSo.slice(1).find((x, i, ds) => !x.startsWith('--') && !['--giong', '--node-modules', '--python', '--giay', '--mau'].includes(ds[i - 1]));
  if (!a) throw new Loi('Thiếu thư mục truyện');
  return path.resolve(a);
}

function taoMoi() {
  const dir = thuMuc(), mau = co('--mau') || 'hat-ngo', nguon = path.join(GOC, 'examples', mau);
  if (!fs.existsSync(nguon)) throw new Loi(`Không có mẫu ${mau}`);
  if (fs.existsSync(path.join(dir, 'script.json'))) throw new Loi(`${dir} đã có truyện`);
  fs.cpSync(nguon, dir, { recursive: true });
  noiKieu(dir);
  return { dir, tep: ['script.json', 'manh.ts', 'canh.tsx'], next: 'Viết lại script.json cho bài đọc của người dùng, rồi chạy: validate <thư mục>' };
}

/** tsconfig để trình soạn thảo và validate hiểu 'truyenanim'. Đường dẫn theo máy nên tạo lại mỗi lần. */
function noiKieu(dir) {
  const S = path.join(GOC, 'studio', 'src').replaceAll('\\', '/'), N = thuVien().replaceAll('\\', '/');
  ghi(path.join(dir, 'tsconfig.json'), { compilerOptions: { target: 'es2022', module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, esModuleInterop: true, lib: ['es2022', 'dom', 'dom.iterable'], typeRoots: [`${N}/@types`], types: ['react'], paths: { truyenanim: [`${S}/truyenanim.ts`], '@truyen/*': ['./*'], 'react/*': [`${N}/@types/react/*`], '*': [`${N}/@types/*`, `${N}/*`] } }, files: ['./canh.tsx', './manh.ts', `${S}/index.tsx`] });
}

const LOAI_CANH = ['id', 'hinh', 'loi', 'tu_kho', 'hoi', 'hoi_truoc'];
export function kiemKichBan(k) {
  const loi = [], nhac = [], dem = (s) => s.trim().split(/\s+/).length;
  if (!/^[a-z0-9-]+$/.test(k.id || '')) loi.push('id: chỉ gồm chữ thường không dấu, số, gạch nối');
  if (!k.ten) loi.push('thiếu ten');
  if (!k.giong?.ke) loi.push('giong: phải có vai "ke" (người dẫn chuyện)');
  if (k.toc_do !== undefined && !(k.toc_do >= 0.5 && k.toc_do <= 1.5)) loi.push('toc_do: từ 0.5 đến 1.5');
  if (!Array.isArray(k.canh) || !k.canh.length) return { loi: [...loi, 'thiếu canh'], nhac };
  const da = new Set();
  let hoi = 0;
  for (const c of k.canh) {
    const o = `cảnh "${c.id}"`;
    if (!c.id || da.has(c.id)) loi.push(`${o}: id trống hoặc trùng`);
    da.add(c.id);
    for (const key of Object.keys(c)) if (!LOAI_CANH.includes(key)) loi.push(`${o}: không hiểu "${key}"`);
    if (!c.hinh) nhac.push(`${o}: nên ghi hinh (mô tả hình) để vẽ đúng ý`);
    if (!c.loi?.length && !c.hoi) loi.push(`${o}: chưa có lời`);
    for (const l of c.loi || []) {
      if (!Array.isArray(l) || l.length !== 2 || typeof l[1] !== 'string' || !l[1].trim()) { loi.push(`${o}: mỗi lời là ["vai", "câu"]`); continue; }
      if (!k.giong?.[l[0]]) loi.push(`${o}: vai "${l[0]}" chưa có trong giong`);
      if (dem(l[1]) > 32) nhac.push(`${o}: câu ${dem(l[1])} tiếng, phụ đề sẽ dài. Tách ở dấu câu nếu được: "${l[1].slice(0, 40)}…"`);
    }
    if (c.tu_kho) {
      if (!Array.isArray(c.tu_kho) || c.tu_kho.length !== 2) loi.push(`${o}: tu_kho là ["từ", "câu giải nghĩa"]`);
      else if (!(c.loi || []).some((l) => l[1]?.toLowerCase().includes(c.tu_kho[0].toLowerCase()))) nhac.push(`${o}: từ khó "${c.tu_kho[0]}" không có trong lời của cảnh`);
    }
    if (c.hoi) { hoi++; if (!c.hoi.cau) loi.push(`${o}: hoi thiếu cau`); }
  }
  if (!hoi) nhac.push('chưa có câu hỏi nào cho con dừng lại suy nghĩ');
  return { loi, nhac };
}

/** Các câu theo thứ tự đọc. doc_thay đổi chữ đưa cho máy đọc, phụ đề giữ nguyên. */
export function traiCau(k) {
  const thay = Object.entries(k.doc_thay || {});
  const cau = (loai, vai, chu, cho) => ({ loai, vai, chu, doc: thay.reduce((s, [a, b]) => s.replaceAll(a, b), chu), ...(cho && { cho }) });
  return k.canh.map((c) => {
    const ke = [...(c.loi || []).map(([v, t]) => cau('ke', v, t)), ...(c.tu_kho ? [cau('tu_kho', 'ke', c.tu_kho[1])] : [])];
    const hoi = c.hoi ? [cau('hoi', 'ke', c.hoi.cau, c.hoi.cho ?? 5), ...(c.hoi.goi_y ? [cau('goi_y', 'ke', c.hoi.goi_y)] : [])] : [];
    return { id: c.id, tu_kho: c.tu_kho?.[0] ?? null, cau: c.hoi_truoc ? [...hoi, ...ke] : [...ke, ...hoi] };
  });
}

/** Cùng công thức với studio/src/thoi-gian.ts */
export function lapLich(d) {
  let dau = 0;
  return d.canh.map((c, i) => {
    let t = 0.6;
    const cau = c.cau.map((x) => { const m = { ...x, tu: t, den: t + x.giay }; t = m.den + (x.cho ? x.cho + 0.4 : 0.45); return m; });
    const dai = Math.ceil((t + (i === d.canh.length - 1 ? 2 : 0.5)) * FPS);
    const r = { id: c.id, cau, dau, dai }; dau += dai; return r;
  });
}

function validate(dir) {
  const k = doc(path.join(dir, 'script.json'));
  const { loi, nhac } = kiemKichBan(k);
  if (loi.length) throw new Loi('script.json có lỗi', { loi, nhac });
  if (thamSo.includes('--kich-ban')) return { nhac, next: 'Gửi lời thoại cho người dùng duyệt, rồi viết manh.ts và canh.tsx.' };
  const canh = fs.readFileSync(path.join(dir, 'canh.tsx'), 'utf8');
  const thieu = k.canh.filter((c) => !new RegExp(`(^|[\\s{,])['"]?${c.id}['"]?\\s*[:(,]`, 'm').test(canh)).map((c) => c.id);
  if (thieu.length) loi.push(`canh.tsx thiếu cảnh: ${thieu.join(', ')}`);
  noiKieu(dir);
  const r = spawnSync(process.execPath, [path.join(thuVien(), 'typescript', 'bin', 'tsc'), '-p', dir, '--pretty', 'false'], { encoding: 'utf8', cwd: dir });
  if (r.status) loi.push(...r.stdout.trim().split('\n').slice(0, 20));
  if (loi.length) throw new Loi('Chưa dựng được', { loi, nhac });
  return { nhac, next: 'voice <thư mục>' };
}

// ---------- giọng
const doDai = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' });

function tiengTich() {
  const n = 2400, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin((i / 48000) * 2 * Math.PI * 1100) * Math.exp(-i / 380) * 22000), 44 + i * 2);
  return b;
}

const GIONG_EDGE = { nu: 'vi-VN-HoaiMyNeural', nam: 'vi-VN-NamMinhNeural' };
function voice(dir) {
  const k = doc(path.join(dir, 'script.json'));
  const { loi, nhac } = kiemKichBan(k);
  if (loi.length) throw new Loi('script.json có lỗi', { loi, nhac });
  const pub = path.join(dir, 'public'), muon = co('--giong'), canh = traiCau(k), tatCa = canh.flatMap((c) => c.cau);
  let may = null;
  if (muon !== 'none') {
    may = mayDoc(muon);
    if (!may) throw new Loi('Chưa có máy đọc', { next: 'Hỏi người dùng: setup --giong vieneu (chạy trên máy, tải khoảng 1 GB), setup --giong edge (nhẹ, gửi lời thoại lên Microsoft), hoặc voice --giong none (phim không tiếng).' });
    if (may.may === 'edge') log('edge-tts gửi lời thoại lên dịch vụ của Microsoft.');
  }
  fs.mkdirSync(path.join(pub, 'giong'), { recursive: true });
  const toc = k.toc_do ?? 0.85, cho = [];
  for (const c of tatCa) {
    if (!may) { c.tep = null; c.giay = +(0.4 + c.chu.split(/\s+/).length / 3.2).toFixed(2); continue; }
    const g = k.giong[c.vai], ten = may.may === 'edge' ? (/^vi-VN-/.test(g) ? g : GIONG_EDGE[k.giong_edge?.[c.vai] || 'nu']) : g;
    const goc = path.join(pub, 'giong', `${bam(`${may.may}|${ten}|${c.doc}`)}.${may.may === 'edge' ? 'mp3' : 'wav'}`);
    c.goc = goc; c.tep = `giong/${path.basename(goc).replace(/\..*/, '')}-${Math.round(toc * 100)}.wav`;
    if (!fs.existsSync(goc) && !cho.some((x) => x.ra === goc)) cho.push({ chu: c.doc, giong: ten, ra: goc });
  }
  if (cho.length) {
    const job = path.join(dir, 'out', 'giong.json'); ghi(job, { may: may.may, cau: cho });
    const r = spawnSync(may.python, [path.join(GOC, 'giong', 'tao_giong.py'), job], { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1' }, maxBuffer: 1 << 26 });
    if (r.status) throw new Loi('Máy đọc báo lỗi', { loi: r.stderr.trim().split('\n').slice(-12) });
  }
  if (may) for (const c of tatCa) {
    const ra = path.join(pub, c.tep);
    if (!fs.existsSync(ra)) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', c.goc, '-af', `atempo=${toc}`, '-ar', '48000', '-ac', '1', ra]);
    c.giay = +doDai(ra).toFixed(3);
  }
  const canhGon = canh.map((c) => ({ ...c, cau: c.cau.map(({ goc, doc: _, ...x }) => x) }));
  ghi(path.join(pub, 'du_lieu.json'), { id: k.id, ten: k.ten, noi_bat: k.noi_bat || [], canh: canhGon });
  ghi(path.join(pub, 'tich.wav'), tiengTich());
  fs.copyFileSync(path.join(GOC, 'studio', 'font', 'Baloo2.ttf'), path.join(pub, 'Baloo2.ttf'));
  const tong = lapLich({ canh: canhGon }).reduce((s, c) => s + c.dai, 0) / FPS;
  const nhanh = tatCa.filter((c) => c.tep && c.chu.split(/\s+/).length / c.giay > 4).map((c) => c.chu.slice(0, 50));
  if (nhanh.length) nhac.push(`đọc nhanh hơn 4 tiếng/giây: ${nhanh.join(' | ')}`);
  if (tong > 180) nhac.push('dài hơn 3 phút, học sinh nhỏ khó tập trung');
  return { may_doc: may?.may ?? 'none', giay: +tong.toFixed(1), tao_moi: cho.length, nhac, next: 'draw <thư mục>' };
}

// ---------- dựng
async function napRemotion() {
  const N = thuVien();
  if (!fs.existsSync(path.join(N, '@remotion', 'renderer'))) throw new Loi('Chưa cài Remotion', { next: 'setup' });
  // Remotion tìm (và tải) trình duyệt theo thư mục hiện tại, không theo nơi cài
  process.chdir(path.dirname(N));
  const req = createRequire(path.join(N, 'x.js'));
  const nap = async (m) => { const r = await import(pathToFileURL(req.resolve(m)).href); return r.bundle || r.renderStill ? r : r.default; };
  return { N, bundle: (await nap('@remotion/bundler')).bundle, R: await nap('@remotion/renderer') };
}

async function dongGoi(dir) {
  const { N, bundle, R } = await napRemotion();
  if (!coTrinhDuyet()) throw new Loi('Chưa có trình duyệt dựng hình', { next: 'setup' });
  const S = path.join(GOC, 'studio', 'src'), goi = path.join(dir, 'out', 'goi'), pub = path.join(dir, 'public');
  fs.mkdirSync(pub, { recursive: true });
  const ma = bam([...fs.readdirSync(S).map((f) => path.join(S, f)), ...fs.readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => path.join(dir, f))].map((f) => fs.readFileSync(f, 'utf8')).join('\0') + N);
  const dau = path.join(dir, 'out', 'goi.txt');
  if (!fs.existsSync(path.join(goi, 'index.html')) || !fs.existsSync(dau) || fs.readFileSync(dau, 'utf8') !== ma) {
    log('Đóng gói…');
    const rong = path.join(dir, 'out', 'rong'); fs.mkdirSync(rong, { recursive: true });
    await bundle({
      entryPoint: path.join(S, 'index.tsx'), outDir: goi, publicDir: rong, rootDir: path.dirname(N), enableCaching: true,
      webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, modules: [N, 'node_modules'], alias: { ...c.resolve?.alias, '@truyen': dir, truyenanim$: path.join(S, 'truyenanim.ts') } } }),
    });
    ghi(dau, ma);
  }
  fs.cpSync(pub, path.join(goi, 'public'), { recursive: true });
  return { R, goi, pub };
}
const songSong = async (viec, n, lam) => { const ds = [...viec.entries()]; await Promise.all(Array.from({ length: n }, async () => { for (let v; (v = ds.shift()); ) await lam(v[1], v[0]); })); };
const RAM = os.freemem() / 2 ** 30;
const LUONG = RAM < 2 ? 1 : RAM < 6 ? 2 : Math.min(4, Math.max(1, os.cpus().length - 2));

const moTrinhDuyet = (R) => R.openBrowser('chrome');

async function draw(dir) {
  const { R, goi, pub } = await dongGoi(dir), b = await moTrinhDuyet(R);
  try {
    const ds = (await R.selectComposition({ serveUrl: goi, id: 'DanhSach', puppeteerInstance: b, logLevel: 'error' })).props.ds;
    const ve = path.join(pub, 've'), so = path.join(ve, 'ma.json'), cu = fs.existsSync(so) ? doc(so) : {};
    const maChung = bam(['co-ve.ts', 'manh-chung.ts'].map((f) => fs.readFileSync(path.join(GOC, 'studio', 'src', f))).join('')), maRieng = bam(maChung + fs.readFileSync(path.join(dir, 'manh.ts')));
    const chung = new Set([...fs.readFileSync(path.join(GOC, 'studio', 'src', 'manh-chung.ts'), 'utf8').matchAll(/them\('([a-z_]+)'(?: \+ n \+ '([a-z_]+)')?/g)].flatMap((m) => (m[2] ? ['tre', 'bac'].map((n) => m[1] + n + m[2]) : [m[1]])));
    const rieng = fs.readFileSync(path.join(dir, 'manh.ts'), 'utf8');
    const maCua = (t) => (chung.has(t) && !new RegExp(`\\b${t}\\b`).test(rieng) ? maChung : maRieng);
    const can = ds.filter((t) => cu[t] !== maCua(t) || !fs.existsSync(path.join(ve, `${t}.png`)));
    fs.mkdirSync(ve, { recursive: true });
    await songSong(can, LUONG, async (ten) => {
      const inputProps = { ten }, composition = await R.selectComposition({ serveUrl: goi, id: 'Manh', inputProps, puppeteerInstance: b, logLevel: 'error' });
      await R.renderStill({ serveUrl: goi, composition, inputProps, puppeteerInstance: b, imageFormat: 'png', output: path.join(ve, `${ten}.png`), logLevel: 'error' });
      cu[ten] = maCua(ten); log('vẽ', ten);
    });
    ghi(so, cu);
    const moi = ds.filter((t) => !chung.has(t));
    return { manh: ds.length, ve_moi: can, rieng: moi.map((t) => path.join(ve, `${t}.png`)), next: 'Mở xem ảnh các mảnh riêng, rồi chạy: preview <thư mục>' };
  } finally { await b.close({ silent: true }); }
}

async function preview(dir) {
  const { R, goi, pub } = await dongGoi(dir);
  if (!fs.existsSync(path.join(pub, 'du_lieu.json'))) throw new Loi('Chưa có lời', { next: 'voice <thư mục>' });
  if (!fs.existsSync(path.join(pub, 've', 'ma.json'))) throw new Loi('Chưa vẽ mảnh', { next: 'draw <thư mục>' });
  const lich = lapLich(doc(path.join(pub, 'du_lieu.json'))), giay = co('--giay');
  const moc = giay ? giay.split(',').map((s) => ({ giay: +s, canh: lich.findLast((c) => c.dau / FPS <= +s)?.id })) : lich.flatMap((c) => c.cau.map((x) => ({ canh: c.id, giay: +(c.dau / FPS + x.tu + x.giay * 0.6).toFixed(2), chu: x.chu })));
  const xem = path.join(dir, 'out', 'xem'); fs.rmSync(xem, { recursive: true, force: true }); fs.mkdirSync(xem, { recursive: true });
  const b = await moTrinhDuyet(R);
  try {
    const composition = await R.selectComposition({ serveUrl: goi, id: 'Phim', puppeteerInstance: b, logLevel: 'error' });
    const tong = lich.reduce((s, c) => s + c.dai, 0);
    if (composition.durationInFrames !== tong) throw new Error(`Lịch lệch nhau: run.mjs ${tong}, thoi-gian.ts ${composition.durationInFrames} khung`);
    await songSong(moc, LUONG, async (m, i) => {
      await R.renderStill({ serveUrl: goi, composition, puppeteerInstance: b, frame: Math.min(composition.durationInFrames - 1, Math.round(m.giay * FPS)), scale: 0.5, imageFormat: 'png', output: path.join(xem, `${String(i).padStart(2, '0')}.png`), logLevel: 'error' });
    });
  } finally { await b.close({ silent: true }); }
  const bang = [];
  for (let i = 0; i < moc.length; i += 8) {
    const n = Math.min(8, moc.length - i), f = path.join(xem, `bang-${i / 8}.png`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-start_number', String(i), '-i', path.join(xem, '%02d.png'), '-frames:v', '1', '-vf', `tile=2x${Math.ceil(n / 2)}:nb_frames=${n}:padding=8:color=white`, f]);
    bang.push(f);
  }
  return { bang, khung: moc, next: 'Mở từng bảng, soát theo reference/ve-hinh.md mục "Soát hình". Sửa xong mới chạy: render <thư mục>' };
}

async function render(dir) {
  const { R, goi, pub } = await dongGoi(dir), d = doc(path.join(pub, 'du_lieu.json')), ra = path.join(dir, 'out', `${d.id}.mp4`), tam = path.join(dir, 'out', `${d.id}.tam.mp4`);
  const composition = await R.selectComposition({ serveUrl: goi, id: 'Phim', logLevel: 'error' });
  let cu = -1;
  await R.renderMedia({ serveUrl: goi, composition, codec: 'h264', crf: 21, concurrency: LUONG, outputLocation: tam, logLevel: 'error', onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== cu) log(`${(cu = p) * 10}%`); } });
  const giay = doDai(tam), dung = composition.durationInFrames / FPS;
  if (Math.abs(giay - dung) > 0.5) throw new Loi(`Phim dài ${giay}s, đáng lẽ ${dung}s`);
  fs.renameSync(tam, ra);
  const am = spawnSync('ffmpeg', ['-hide_banner', '-i', ra, '-af', 'volumedetect', '-vn', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/max_volume: (\S+) dB/)?.[1];
  return { video: ra, giay: +giay.toFixed(1), mb: +(fs.statSync(ra).size / 2 ** 20).toFixed(1), dinh_am_dB: am ? +am : null, next: 'Đưa đường dẫn cho người dùng. Nhờ họ nghe thử tên riêng, tiếng kêu và từ lạ vì bạn không nghe được.' };
}

const LENH = { doctor, setup, new: taoMoi, validate: () => validate(thuMuc()), voice: () => voice(thuMuc()), draw: () => draw(thuMuc()), preview: () => preview(thuMuc()), render: () => render(thuMuc()) };

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const lenh = LENH[thamSo[0]];
  if (!lenh) { log(`Cách dùng: node run.mjs <${Object.keys(LENH).join('|')}> [thư mục] [--json]`); process.exit(2); }
  const ra = (o) => raStdout(JSON_RA ? JSON.stringify(o) : JSON.stringify(o, null, 2));
  try { ra({ state: 'ok', ...(await lenh()) }); process.exit(0); } catch (e) { ra({ state: 'error', error: e.message, ...e.them }); if (!(e instanceof Loi)) log(e.stack); process.exit(1); }
}
