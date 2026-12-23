// Painel eletrico que se monta na rolagem e liga de verdade. Tudo modelado aqui, em codigo.
import * as T from './three.module.min.js';
const RED = matchMedia('(prefers-reduced-motion: reduce)').matches, CEL = innerWidth < 900;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const suave = x => { x = lim(x); return x * x * (3 - 2 * x); };
// chega com peso: passa um tico do ponto, encosta e para
const encaixa = x => { x = lim(x); if (x >= 1) return 1; return 1 - Math.pow(1 - x, 3) * Math.cos(x * 5.2); };
export const LOGO = {
  verde: ['M78 24H345L213 156H163V204L25 342V76ZM90 43V262L150 200V95H253L305 43Z', 'M355 26V293L304 347H33L174 206H222V158ZM337 60L284 114V221H180L122 280H337Z'],
  letra: ['M400 43H553V82H433L470 126V155H543V192H470L468 292H395Z', 'M640 43H773L821 292H745V277L677 212L655 292H578ZM707 66L680 193H731Z', 'M857 43H948L1028 250L1131 43H1211L1207 292H1140V187L1158 138L1082 292H980L905 118L916 180V292H856Z', 'M1314 43H1445L1491 292H1417L1349 226L1330 292H1256ZM1381 76L1349 205H1405Z']
};
function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.c = c; t.x = x; return t; }
function logo(x, X, Y, L, verde, letra) { x.save(); x.translate(X, Y); x.scale(L / 1500, L / 1500); x.fillStyle = verde; LOGO.verde.forEach(d => x.fill(new Path2D(d), 'evenodd')); x.fillStyle = letra; LOGO.letra.forEach(d => x.fill(new Path2D(d), 'evenodd')); x.restore(); }

/* ---------- geometria: junta tudo por material para desenhar pouco ---------- */
function caixa(w, h, d, r = .04, b = .018) { // caixa com canto e quina arredondados
  r = Math.min(r, w / 2 - .001, h / 2 - .001); const s = new T.Shape(), x = -w / 2 + b, y = -h / 2 + b, W = w - 2 * b, H = h - 2 * b, R = Math.max(.002, r - b);
  s.moveTo(x + R, y); s.lineTo(x + W - R, y); s.quadraticCurveTo(x + W, y, x + W, y + R); s.lineTo(x + W, y + H - R); s.quadraticCurveTo(x + W, y + H, x + W - R, y + H); s.lineTo(x + R, y + H); s.quadraticCurveTo(x, y + H, x, y + H - R); s.lineTo(x, y + R); s.quadraticCurveTo(x, y, x + R, y);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -d / 2 + b); return g;
}
const cil = (r, h, n = 24, r2 = r) => { const g = new T.CylinderGeometry(r2, r, h, n); g.rotateX(Math.PI / 2); return g; };
const M4 = new T.Matrix4(), EU = new T.Euler(), QU = new T.Quaternion();
class Peca {
  constructor() { this.l = new Map(); }
  p(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { g = g.index ? g.toNonIndexed() : g; M4.compose(new T.Vector3(x, y, z), QU.setFromEuler(EU.set(rx, ry, rz)), new T.Vector3(1, 1, 1)); g.applyMatrix4(M4); if (!this.l.has(mat)) this.l.set(mat, []); this.l.get(mat).push(g); return this; }
  fecha(sombra = true) {
    const G = new T.Group();
    this.l.forEach((gs, m) => {
      const n = gs.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let k = 0;
      gs.forEach(g => { P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; g.dispose(); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2));
      const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = sombra; G.add(o);
    }); return G;
  }
}

export function painel(cv, avisa) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = CEL ? T.PCFShadowMap : T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 2, 90);
  // estudio: paredes claras e duas caixas de luz viram reflexo no metal
  { const e = new T.Scene(), q = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color('#8d8f8c').multiplyScalar(.55); q('#ffffff', 7, 9, 5, -7, 9, 7); q('#fff6e6', 4, 3, 12, 11, 2, 5); q('#e8f0ff', 2.2, 16, 4, 0, 11, -5); q('#50524e', .5, 40, 40, 0, -11, 0);
    const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(e, .035).texture; pm.dispose(); }
  sc.environmentIntensity = .62;
  const sol = new T.DirectionalLight('#fffaf0', 2.5); sol.position.set(-4.5, 8, 11); sol.castShadow = true; sol.shadow.mapSize.set(CEL ? 1024 : 2048, CEL ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -6, near: 2, far: 28 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .025; sc.add(sol, sol.target);
  const ceu = new T.HemisphereLight('#ffffff', '#8b8d88', .5); sc.add(ceu);

  const mt = (c, rough, metal = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, ...o });
  // tinta epoxi com casca de laranja bem fina
  const casca = tela(256, 256, (x, w, h) => { const d = x.createImageData(w, h); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = 118 + s % 20; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); x.filter = 'blur(1.2px)'; x.drawImage(x.canvas, 0, 0); }); casca.colorSpace = T.NoColorSpace; casca.wrapS = casca.wrapT = T.RepeatWrapping;
  const ripas = tela(64, 256, (x, w, h) => { x.fillStyle = '#b4b6b5'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = '#4b4d4d'; x.fillRect(0, i * 32 + 10, w, 11); x.fillStyle = '#d3d5d3'; x.fillRect(0, i * 32 + 21, w, 2); } }); ripas.wrapS = ripas.wrapT = T.RepeatWrapping;
  const C = {
    bege: mt('#c9c4b2', .5, .08, { bumpMap: casca, bumpScale: .35 }), dentro: mt('#bdb8a6', .62, .05), laranja: mt('#e8641b', .46, .1), zinco: mt('#c3c8cb', .3, .95), cinza: mt('#aeb1b0', .7), grafite: mt('#2b2a2c', .48), preto: mt('#141416', .42), branco: mt('#eeeeea', .42), azulc: mt('#2f63b8', .45), verdeb: mt('#3f8f58', .5), latao: mt('#d2a044', .28, .9), cobre: mt('#c96f3b', .3, .92), borracha: mt('#1b1b1d', .85), amarelo: mt('#f6c915', .42), vermelho: mt('#cf2420', .34), cromo: mt('#dfe3e6', .14, 1), limao: mt('#a9cd47', .5), lado: mt('#a5a8a7', .7, 0, { map: ripas })
  };
  const tudo = new T.Group(); sc.add(tudo);
  const L = 6, A = 8, F = 2.2;                       // 600 x 800 x 220 mm
  /* caixa */
  const cx = new Peca(), e = .07;
  cx.p(C.bege, caixa(L, e, F, .02), 0, A / 2 - e / 2, 0).p(C.bege, caixa(L, e, F, .02), 0, -A / 2 + e / 2, 0).p(C.bege, caixa(e, A, F, .02), -L / 2 + e / 2, 0, 0).p(C.bege, caixa(e, A, F, .02), L / 2 - e / 2, 0, 0).p(C.dentro, caixa(L - .02, A - .02, e, .02), 0, 0, -F / 2 + e / 2);
  [[0, A / 2 - .16, L - .2, .09], [0, -A / 2 + .16, L - .2, .09]].forEach(q => cx.p(C.bege, caixa(q[2], q[3], .05, .02, .01), q[0], q[1], F / 2 - .03)); [-1, 1].forEach(s => cx.p(C.bege, caixa(.09, A - .24, .05, .02, .01), s * (L / 2 - .16), 0, F / 2 - .03));
  { const t = new T.Shape(); const a = L / 2 - .16, b = A / 2 - .16; t.moveTo(-a, -b); t.lineTo(a, -b); t.lineTo(a, b); t.lineTo(-a, b); t.closePath(); const h = new T.Path(); const c = a - .035, d = b - .035; h.moveTo(-c, -d); h.lineTo(-c, d); h.lineTo(c, d); h.lineTo(c, -d); h.closePath(); t.holes.push(h); cx.p(C.borracha, new T.ExtrudeGeometry(t, { depth: .04, bevelEnabled: false }), 0, 0, F / 2 - .01); }
  [-1.6, -.8, 0, .8, 1.6].forEach((x, i) => { const R = i === 2 ? .3 : .2; cx.p(C.grafite, cil(R, .22, 28), x, -A / 2 - .1, -.1, Math.PI / 2).p(C.grafite, cil(R * 1.18, .13, 6), x, -A / 2 - .09, -.1, Math.PI / 2).p(C.borracha, cil(R * .62, 1.7, 20), x, -A / 2 - .95, -.1, Math.PI / 2); });
  [-1, 1].forEach(s => [-1, 1].forEach(t => cx.p(C.zinco, caixa(.42, .5, .05, .1, .01), s * (L / 2 + .1), t * (A / 2 - .5), -F / 2 + .03)));
  [2.7, 0, -2.7].forEach(y => cx.p(C.grafite, cil(.07, .5, 16), -L / 2 - .02, y, F / 2 + .06, Math.PI / 2));
  const casco = cx.fecha(); tudo.add(casco);

  /* placa de montagem laranja, trilhos e canaletas */
  const PZ = -F / 2 + .34, itens = [];
  const poe = (o, x, y, z, t, de = [0, 0, 6], g = [0, 0, 0]) => { o.position.set(x, y, z); tudo.add(o); itens.push({ o, x, y, z, t, de, g }); return o; };
  { const p = new Peca(); p.p(C.laranja, caixa(5.45, 7.4, .06, .05, .012)); [-1, 1].forEach(s => [-1, 1].forEach(t => p.p(C.zinco, cil(.11, .1, 6), s * 2.55, t * 3.52, .06))); poe(p.fecha(), 0, 0, PZ, .175, [0, 0, 7.5]); }
  const canal = (w, h, n) => { const p = new Peca(), v = h > w; const g = caixa(w, h, .5, .02, .01); p.p(C.cinza, caixa(w - .03, h - .03, .44, .01, .005), 0, 0, 0); const tampa = caixa(w + .02, h, .06, .02, .01); p.p(C.cinza, tampa, 0, 0, .25);
    [-1, 1].forEach(s => { const q = new T.PlaneGeometry(v ? h : w, .42); const u = q.attributes.uv; for (let i = 0; i < u.count; i++) { const a = u.getX(i), b = u.getY(i); u.setXY(i, b, a * (v ? h : w) * .55); } q.rotateX(-Math.PI / 2); if (v) { q.rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2); p.p(C.lado, q, s * (w / 2 - .008), 0, 0); } else { if (s < 0) q.rotateZ(Math.PI); p.p(C.lado, q, 0, s * (h / 2 - .008), 0); } }); g.dispose(); return p.fecha(); };
  [[-2.42, 0, .42, 7.1], [2.42, 0, .42, 7.1]].forEach((q, i) => poe(canal(q[2], q[3]), q[0], q[1], PZ + .29, .215 + i * .012, [0, 0, 5.5]));
  [3.34, 1.42, -.72, -2.52].forEach((y, i) => poe(canal(4.4, .42), 0, y, PZ + .29, .235 + i * .013, [0, 0, 5.5]));
  const YR = [2.38, .42, -1.62, -3.14];
  YR.forEach((y, i) => { const p = new Peca(); p.p(C.zinco, caixa(4.3, .3, .03, .01, .004), 0, 0, .1).p(C.zinco, caixa(4.3, .05, .1, .01, .004), 0, .13, .06).p(C.zinco, caixa(4.3, .05, .1, .01, .004), 0, -.13, .06); poe(p.fecha(), 0, y, PZ + .02, .27 + i * .012, [-7, 0, 0]); });

  /* componentes */
  const eti = (txt, w = 128, h = 64, bg = '#f4f4f0', fg = '#1b1b1d', f = 40) => tela(w, h, x => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `700 ${f}px "Barlow Condensed",Arial Narrow,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 3); });
  const plaquinha = (txt, w, h, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: eti(txt, Math.round(w * 220), Math.round(h * 220), o.bg, o.fg, Math.round(h * 220 * (o.k || .66))), roughness: .5 })); m.receiveShadow = true; return m; };
  function disj(n) { const p = new Peca(), w = .29 * n; p.p(C.branco, caixa(w - .012, 1.16, .52, .02, .012), 0, 0, 0).p(C.branco, caixa(w - .012, .56, .34, .02, .012), 0, 0, .34); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .29; p.p(C.zinco, cil(.06, .04, 14), x, .43, .27).p(C.zinco, cil(.06, .04, 14), x, -.43, .27); } p.p(C.grafite, caixa(w * .62, .13, .2, .03, .01), 0, .09, .56, -.5); return p.fecha(); }
  function geral() { const p = new Peca(); p.p(C.grafite, caixa(1.12, 1.42, .72, .04, .02)).p(C.preto, caixa(.5, .5, .1, .03, .01), 0, 0, .4).p(C.cinza, caixa(.2, .34, .24, .04, .02), 0, .06, .54); [-1, 0, 1].forEach(i => p.p(C.latao, cil(.08, .06, 6), i * .33, .56, .37).p(C.latao, cil(.08, .06, 6), i * .33, -.56, .37)); return p.fecha(); }
  function contator() { const p = new Peca(); p.p(C.branco, caixa(.82, 1.02, .62, .04, .02), 0, .1, 0).p(C.grafite, caixa(.62, .5, .3, .04, .02), 0, .1, .44).p(C.azulc, caixa(.3, .16, .06, .02, .01), 0, .12, .61); [-1, 0, 1].forEach(i => p.p(C.latao, cil(.055, .05, 12), i * .24, .53, .31).p(C.latao, cil(.055, .05, 12), i * .24, -.31, .31)); p.p(C.grafite, caixa(.74, .44, .56, .03, .015), 0, -.63, 0).p(C.azulc, cil(.09, .06, 18), -.18, -.6, .3).p(C.vermelho, caixa(.1, .1, .05, .02, .01), .18, -.6, .3); return p.fecha(); }
  function clp() { const p = new Peca(); p.p(C.cinza, caixa(1.55, 1.2, .72, .05, .02)).p(C.grafite, caixa(1.5, .2, .1, .02, .01), 0, .47, .35).p(C.grafite, caixa(1.5, .2, .1, .02, .01), 0, -.47, .35); return p.fecha(); }
  function fonte() { const p = new Peca(); p.p(C.zinco, caixa(.82, 1.2, .8, .03, .02)).p(C.grafite, caixa(.7, .2, .1, .02, .01), 0, .44, .4).p(C.grafite, caixa(.7, .2, .1, .02, .01), 0, -.44, .4); for (let i = 0; i < 6; i++)p.p(C.preto, caixa(.56, .035, .02, .01, .004), 0, -.2 + i * .08, .41); return p.fecha(); }
  const ZC = PZ + .42, dt = (i, n) => .325 + i / n * .16; let k = 0; const NC = 17;
  poe(geral(), -1.52, YR[0], ZC + .02, dt(k++, NC), [0, 0, 6], [.5, .3, 0]);
  const DX = [-.52, .02, .56, 1.02, 1.36, 1.7]; [2, 1, 2, 1, 1, 1].forEach((n, i) => poe(disj(n), DX[i] - (n === 2 ? 0 : .02), YR[0], ZC - .06, dt(k++, NC), [0, 0, 6], [.7, 0, 0]));
  const KX = [-1.62, -.66, .3]; KX.forEach(x => poe(contator(), x, YR[1] + .18, ZC, dt(k++, NC), [0, 0, 6], [.7, 0, 0]));
  { const p = new Peca(); for (let i = 0; i < 3; i++) { const x = (i - 1) * .36; p.p(C.grafite, caixa(.32, .46, .4, .02, .01), x, 0, -.05).p(C.verdeb, caixa(.28, .4, .36, .03, .012), x, .02, .28); } poe(p.fecha(), 1.44, YR[1], ZC, dt(k++, NC), [0, 0, 6], [.7, 0, 0]); }
  poe(fonte(), -1.62, YR[2] , ZC + .06, dt(k++, NC), [0, 0, 6], [.7, 0, 0]);
  const plc = poe(clp(), -.28, YR[2], ZC + .02, dt(k++, NC), [0, 0, 6], [.7, 0, 0]);
  const LEDS = []; for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.PlaneGeometry(.06, .06), new T.MeshBasicMaterial({ color: '#2c332c' })); m.position.set(-.55 + (i % 6) * .13, .2 - (i / 6 | 0) * .13, .368); plc.add(m); LEDS.push(m); }
  poe(disj(3), 1.16, YR[2], ZC - .06, dt(k++, NC), [0, 0, 6], [.7, 0, 0]);
  { const p = new Peca(), cor = [C.cinza, C.cinza, C.azulc, C.verdeb]; for (let i = 0; i < 26; i++) { const x = (i - 12.5) * .155, m = i > 20 ? C.verdeb : i > 16 ? C.azulc : C.cinza; p.p(m, caixa(.142, .62, .42, .01, .006), x, 0, 0).p(C.zinco, cil(.04, .02, 10), x, .19, .215).p(C.zinco, cil(.04, .02, 10), x, -.19, .215).p(C.branco, caixa(.1, .1, .02, .005, .003), x, 0, .215); } poe(p.fecha(), 0, YR[3], ZC - .1, dt(k++, NC), [0, 0, 6], [.7, 0, 0]); }

  /* fiacao: cada fio corre da ponta ate o destino */
  const fios = [], cores = { p: C.preto, z: C.azulc, v: C.vermelho, m: mt('#6b3f22', .5), g: mt('#7fb93d', .5), l: mt('#e9731f', .5) };
  const fio = (pts, cor, esp = .034) => { const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), false, 'catmullrom', .35), n = CEL ? 22 : 34, g = new T.TubeGeometry(c, n, esp, 6, false), o = new T.Mesh(g, cores[cor]); o.castShadow = o.receiveShadow = true; tudo.add(o); fios.push({ o, n: g.index.count }); };
  const zf = ZC + .28, desce = (x, y0, y1, cor, d = 0, e) => fio([[x, y0, zf], [x, y0 - .1 * Math.sign(y0 - y1), zf + .13], [x + d * .5, (y0 + y1) / 2, zf + .12], [x + d, y1, PZ + .42]], cor, e);
  [-1, 0, 1].forEach((i, j) => { desce(-1.52 + i * .33, YR[0] + .56, 3.24, 'pvm'[j], 0, .058); desce(-1.52 + i * .33, YR[0] - .56, 1.54, 'pvm'[j], 0, .058); });
  DX.forEach((x, i) => { desce(x + .02, YR[0] + .43, 3.24, i % 3 === 1 ? 'z' : 'p', 0); desce(x + .02, YR[0] - .43, 1.54, i % 3 === 1 ? 'z' : 'v', .03); });
  KX.forEach(x => [-1, 0, 1].forEach((i, j) => { desce(x + i * .24, YR[1] + .71, 1.32, 'pvm'[j], 0, .04); desce(x + i * .24, YR[1] - .68, -.60, 'pvm'[j], 0, .04); }));
  [1.08, 1.44, 1.8].forEach((x, i) => { desce(x, YR[1] + .2, 1.32, 'l'); desce(x, YR[1] - .2, -.60, 'z'); });
  [-1.85, -1.62, -1.4].forEach((x, i) => desce(x, YR[2] + .5, -.84, 'pzg'[i])); for (let i = 0; i < 9; i++)desce(-.92 + i * .16, YR[2] - .47, -2.40, i % 2 ? 'z' : 'l', .02); for (let i = 0; i < 7; i++)desce(-.76 + i * .16, YR[2] + .47, -.84, i % 3 ? 'l' : 'v');
  [.87, 1.16, 1.45].forEach((x, i) => { desce(x, YR[2] + .43, -.84, 'pvm'[i], 0, .04); desce(x, YR[2] - .43, -2.40, 'pvm'[i], 0, .04); });
  for (let i = 0; i < 26; i++)desce((i - 12.5) * .155, YR[3] + .2, -2.64, i > 20 ? 'g' : i > 16 ? 'z' : 'pvm'[i % 3], 0, .032);

  /* identificacao dentro */
  const tag = []; const cola = (m, x, y, z, t) => { m.position.set(x, y, z); tudo.add(m); tag.push({ m, x, y, z, t }); };
  [['Q0', -1.52, 3.24], ['Q1', -.52, 3.24], ['Q2', .3, 3.24], ['Q3', 1.36, 3.24], ['K1', -1.62, 1.42], ['K2', -.66, 1.42], ['K3', .3, 1.42], ['R1', 1.44, 1.42], ['G1', -1.62, -.72], ['CLP', -.28, -.72], ['Q4', 1.16, -.72], ['X1', 0, -2.52]].forEach((q, i) => cola(plaquinha(q[0], q[0].length > 2 ? .6 : .46, .24, { bg: '#f7d21b' }), q[1], q[2] + (q[2] === 3.24 ? .1 : 0), PZ + .585, .655 + i * .0035));

  /* porta */
  const PT = new T.Group(); PT.position.set(-L / 2, 0, F / 2 + .1); tudo.add(PT);
  const por = new T.Group(); por.position.x = L / 2; PT.add(por);
  { const p = new Peca(); p.p(C.bege, caixa(L, A, .12, .06, .03)).p(C.bege, caixa(L - .3, A - .3, .06, .03, .01), 0, 0, -.07); [1.9, -1.9].forEach(y => p.p(C.grafite, cil(.17, .05, 28), L / 2 - .3, y, .07).p(C.cromo, cil(.1, .06, 20), L / 2 - .3, y, .08).p(C.preto, caixa(.13, .035, .02, .005, .003), L / 2 - .3, y, .112)); p.p(C.branco, caixa(2.6, 3.2, .02, .03, .005), .2, -1.6, -.11); por.add(p.fecha()); }
  // moldura dos comandos
  const chapinha = (txt, x, y, w = .92) => { const m = plaquinha(txt, w, .2, { bg: '#242325', fg: '#ffffff', k: .7 }); m.position.set(x, y, .067); por.add(m); return m; };
  const plate = new T.Mesh(new T.PlaneGeometry(2.5, .62), new T.MeshStandardMaterial({ roughness: .4, map: tela(900, 224, (x, w, h) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h); logo(x, 60, 8, 780, '#a9cd47', '#2c2a2b'); }) })); plate.position.set(0, 3.32, .068); por.add(plate);
  // tela da porta
  const ihm = tela(768, 432, () => { }), IH = new T.Mesh(new T.PlaneGeometry(2.3, 1.29), new T.MeshBasicMaterial({ map: ihm, toneMapped: false })); IH.position.set(-1.05, 2.1, .169); { const p = new Peca(); p.p(C.grafite, caixa(2.62, 1.62, .13, .08, .03), -1.05, 2.1, .1); por.add(p.fecha()); } por.add(IH);
  // sinaleiros de fase
  const lente = (c, x, y, R = .17) => { const p = new Peca(); p.p(C.cromo, cil(R + .055, .07, 32), x, y, .09); por.add(p.fecha()); const g = new T.SphereGeometry(R, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1, 1, .62); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: .22, emissive: c, emissiveIntensity: 0, transparent: true, opacity: .96 })); m.position.set(x, y, .115); por.add(m);
    const h = new T.Sprite(new T.SpriteMaterial({ map: HALO, color: c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); h.scale.setScalar(R * 7); h.position.set(x, y, .34); por.add(h); return { m, h, v: 0, a: 0 }; };
  const HALO = tela(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const FASE = [.72, 1.3, 1.88].map((x, i) => { chapinha('RST'[i], x, 2.78, .3); return lente('#f4f1de', x, 2.44); });
  // chave geral: placa amarela e punho vermelho
  { const p = new Peca(); p.p(C.amarelo, caixa(1.24, 1.24, .05, .06, .015), 1.3, 1.42, .08).p(C.grafite, cil(.44, .1, 40), 1.3, 1.42, .13); por.add(p.fecha()); }
  const punho = new T.Group(); { const p = new Peca(); p.p(C.vermelho, cil(.34, .14, 40), 0, 0, 0).p(C.vermelho, caixa(.2, .84, .26, .09, .04), 0, 0, .14).p(C.branco, caixa(.04, .24, .02, .01, .004), 0, .26, .275); punho.add(p.fecha()); punho.position.set(1.3, 1.42, .24); por.add(punho); }
  { const o = tela(300, 300, x => { x.clearRect(0, 0, 300, 300); x.fillStyle = '#1b1b1d'; x.font = '700 40px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.fillText('O', 26, 164); x.fillText('I', 150, 38); }), m = new T.Mesh(new T.PlaneGeometry(1.24, 1.24), new T.MeshBasicMaterial({ map: o, transparent: true })); m.position.set(1.3, 1.42, .108); por.add(m); chapinha('CHAVE GERAL', 1.3, .64, 1.24); }
  // tres linhas: liga, desliga, sinaleiro
  const botao = (cor, x, y, simb) => { const p = new Peca(); p.p(C.cromo, cil(.22, .07, 32), x, y, .09); por.add(p.fecha()); const q = new Peca(); q.p(cor, cil(.165, .12, 32)); const o = q.fecha(); o.position.set(x, y, .16); const s = new T.Mesh(new T.PlaneGeometry(.2, .2), new T.MeshBasicMaterial({ transparent: true, map: tela(64, 64, c => { c.fillStyle = '#fff'; if (simb === 'I') c.fillRect(27, 10, 10, 44); else { c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(32, 32, 19, 0, 7); c.stroke(); } }) })); s.position.z = .063; o.add(s); por.add(o); return { o, z: .16, d: 0, v: 0 }; };
  const NOMES = ['BOMBA', 'EXAUSTOR', 'ESTEIRA'], LIN = NOMES.map((n, i) => { const x = -1.9 + i * 1.22; chapinha(n, x, .3, 1.0); return { n, on: false, lamp: lente('#53d13f', x, -.12), liga: botao(mt('#2f9e44', .35), x, -.72, 'I'), desl: botao(C.vermelho, x, -1.32, 'O'), gira: 0 }; });
  // emergencia
  { const p = new Peca(); p.p(C.amarelo, cil(.52, .06, 48), 1.75, -.62, .09); por.add(p.fecha()); chapinha('EMERGÊNCIA', 1.75, .08, 1.2); }
  const soco = new T.Group(); { const p = new Peca(); p.p(C.cromo, cil(.17, .16, 28), 0, 0, -.08).p(C.vermelho, cil(.34, .1, 44, .3), 0, 0, .05).p(C.vermelho, cil(.3, .05, 44, .2), 0, 0, .12); soco.add(p.fecha()); soco.position.set(1.75, -.62, .25); por.add(soco); }
  // adesivos que chegam por ultimo
  const ades = []; const adesivo = (w, h, x, y, t, f, rz = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tela(Math.round(w * 260), Math.round(h * 260), f), transparent: true, roughness: .42 })); m.position.set(x, y, .068); m.rotation.z = rz; por.add(m); ades.push({ m, x, y, t, w }); };
  adesivo(1.15, 1.02, -1.75, -2.6, .775, (x, w, h) => { x.fillStyle = '#f6c915'; x.strokeStyle = '#1b1b1d'; x.lineJoin = 'round'; x.lineWidth = 20; x.beginPath(); x.moveTo(w / 2, 20); x.lineTo(w - 20, h - 20); x.lineTo(20, h - 20); x.closePath(); x.stroke(); x.fill(); x.fillStyle = '#1b1b1d'; x.beginPath(); x.moveTo(w * .53, h * .3); x.lineTo(w * .41, h * .62); x.lineTo(w * .5, h * .6); x.lineTo(w * .46, h * .84); x.lineTo(w * .6, h * .5); x.lineTo(w * .51, h * .52); x.closePath(); x.fill(); });
  adesivo(2.5, .9, .55, -2.6, .79, (x, w, h) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8211d'; x.fillRect(0, 0, w, h * .4); x.fillStyle = '#fff'; x.font = `700 ${h * .32}px "Barlow Condensed",sans-serif`; x.textAlign = 'center'; x.fillText('PERIGO', w / 2, h * .31); x.fillStyle = '#1b1b1d'; x.font = `600 ${h * .21}px "Barlow Condensed",sans-serif`; x.fillText('Somente pessoal autorizado', w / 2, h * .74); });
  adesivo(.62, .62, 2.35, -2.6, .80, (x, w, h) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h); let s = 11; const n = 21, u = w / (n + 2); x.fillStyle = '#1b1b1d'; for (let i = 0; i < n; i++)for (let j = 0; j < n; j++) { s = (s * 16807) % 2147483647; const c = (a, b) => i >= a && i < a + 7 && j >= b && j < b + 7; let q = s % 100 < 48; [[0, 0], [14, 0], [0, 14]].forEach(([a, b]) => { if (c(a, b)) { const di = i - a, dj = j - b; q = di === 0 || di === 6 || dj === 0 || dj === 6 || (di > 1 && di < 5 && dj > 1 && dj < 5); } }); if (q) x.fillRect((i + 1) * u, (j + 1) * u, u + .5, u + .5); } });

  // sombra no chao da bancada
  const chao = new T.Mesh(new T.PlaneGeometry(13, 5), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tela(256, 128, x => { const g = x.createRadialGradient(128, 64, 4, 128, 64, 126); x.save(); x.scale(1, .5); const q = x.createRadialGradient(128, 128, 6, 128, 128, 126); q.addColorStop(0, 'rgba(20,20,22,.55)'); q.addColorStop(.45, 'rgba(20,20,22,.2)'); q.addColorStop(1, 'rgba(20,20,22,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.restore(); }) })); chao.position.set(0, -5.9, 0); chao.rotation.x = -Math.PI / 2; tudo.add(chao);

  /* ---------- letreiro: letra-caixa que chega voando, encosta na parede e acende o LED no contorno ---------- */
  const SY = 11.4, LW = 8.2, K = LW / 1480, let3 = new T.Group(); let3.position.set(0, SY, 0); sc.add(let3);
  const LEDM = new T.MeshBasicMaterial({ color: '#dcff86', toneMapped: false }), LEDC = new T.MeshBasicMaterial({ color: '#39431c', toneMapped: false });
  const sub = d => { const r = []; let c = null, x = 0, y = 0; (d.match(/[MLHVZ][^MLHVZ]*/g) || []).forEach(k => { const n = (k.slice(1).match(/-?[\d.]+/g) || []).map(Number); if (k[0] === 'M') { c = []; r.push(c); [x, y] = n; } else if (k[0] === 'L') [x, y] = n; else if (k[0] === 'H') x = n[0]; else if (k[0] === 'V') y = n[0]; else return; c.push([(x - 760) * K, (187 - y) * K]); }); return r; };
  const facev = mt('#a9cd47', .34, .1), faceb = mt('#f3f5ee', .32, .05), lad = mt('#23261d', .4, .6), LT = [];
  [...LOGO.verde.map(d => [d, facev]), ...LOGO.letra.map(d => [d, faceb])].forEach(([d, m], i) => {
    const P = sub(d), sh = new T.Shape(P[0].map(q => new T.Vector2(...q))); P.slice(1).forEach(h => sh.holes.push(new T.Path(h.map(q => new T.Vector2(...q)))));
    const g = new T.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelThickness: .025, bevelSize: .012, bevelSegments: 2, steps: 1 }), G3 = new T.Group(); G3.add(new T.Mesh(g, [m, lad]));
    const led = new Peca(); P.forEach(h => h.forEach((a, j) => { const b = h[(j + 1) % h.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .09)); for (let q = 0; q < n; q++) { const u = (q + .5) / n, c = new T.CylinderGeometry(CEL ? .036 : .024, CEL ? .036 : .024, L / n * 1.12, 6, 1, true); led.p(LEDM, c, lerp(a[0], b[0], u), lerp(a[1], b[1], u), .53, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2); } }));
    const lg = led.fecha(false), lm = lg.children[0], n = lm.geometry.attributes.position.count, ap = new T.Mesh(lm.geometry.clone(), LEDC); G3.add(ap, lg); lm.geometry.setDrawRange(0, 0); let3.add(G3); LT.push({ G3, lm, ap, n, i });
  });
  const halo = new T.Mesh(new T.PlaneGeometry(LW * 1.5, LW * .75), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false, map: tela(768, 384, x => { x.filter = 'blur(26px)'; for (let i = 0; i < 2; i++)logo(x, 768 / 2 - 768 / 1.5 * 760 / 1480 , 192 - 768 / 1.5 * 187 / 1480, 768 / 1.5 * 1500 / 1480, '#b6f03c', '#b6f03c'); x.filter = 'blur(9px)'; x.globalAlpha = .55; logo(x, 768 / 2 - 768 / 1.5 * 760 / 1480, 192 - 768 / 1.5 * 187 / 1480, 768 / 1.5 * 1500 / 1480, '#c9ff57', '#c9ff57'); }) })); halo.position.z = -.12; let3.add(halo);
  const legenda = new T.Mesh(new T.PlaneGeometry(LW, .62), new T.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, map: tela(1640, 124, x => { x.fillStyle = '#f3f5ee'; x.font = '600 92px "Barlow Condensed",sans-serif'; x.textBaseline = 'middle'; const t = 'PAINÉIS & QUADROS ELÉTRICOS'; let w = 0; for (const c of t) w += x.measureText(c).width; const e = (1640 - 20 - w) / (t.length - 1); let X = 10; for (const c of t) { x.fillText(c, X, 66); X += x.measureText(c).width + e; } }) })); legenda.position.set(0, -1.42, .2); let3.add(legenda);
  // o fio de LED desce do letreiro ate o painel: a luz viaja com a rolagem
  const cabo = new T.CatmullRomCurve3([[1.35, SY - .8, -.05], [1.5, SY - 1.9, -.05], [1.05, SY - 3.1, .1], [.35, SY - 4.3, .2], [-.05, SY - 5.6, .15], [0, A / 2, 0]].map(q => new T.Vector3(...q))), cg = new T.TubeGeometry(cabo, 90, .045, 8), cn = cg.index.count, fioA = new T.Mesh(cg, LEDC), cg2 = new T.TubeGeometry(cabo, 90, .052, 8), fioL = new T.Mesh(cg2, LEDM); cg2.setDrawRange(0, 0); sc.add(fioA, fioL);
  { const p = new Peca(); p.p(C.grafite, cil(.16, .2, 24), 0, A / 2 + .06, 0, Math.PI / 2); tudo.add(p.fecha().children[0]); }
  // fita de LED atras do painel, acende com a chave geral
  const fita = new T.Mesh(new T.PlaneGeometry(L * 2.1, A * 1.8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false, map: tela(420, 480, x => { x.filter = 'blur(34px)'; x.fillStyle = '#b6f03c'; x.fillRect(110, 107, 200, 266); x.filter = 'blur(12px)'; x.globalAlpha = .7; x.fillRect(107, 104, 206, 272); }) })); fita.position.z = -F / 2 - .1; sc.add(fita);
  const luzL = new T.PointLight('#c4ff4d', 0, 16); luzL.position.set(0, SY, 2.6); sc.add(luzL);

  /* ---------- estado do painel ---------- */
  const S = { p: 0, alvo: 0, geral: false, emerg: false, ang: 0, va: 0, boot: 0, luz: 0, mx: 0, my: 0, gx: 0, gy: 0, sg: 0, giro: 0, som: true, tl: 0, ha: 0 };
  const luz = new T.PointLight('#e8ffd0', 0, 14); luz.position.set(0, 0, 5); sc.add(luz);
  function desenhaIHM(t) {
    const x = ihm.x, w = 768, h = 432; x.fillStyle = '#0b0f0c'; x.fillRect(0, 0, w, h);
    if (S.boot > .02) {
      if (S.boot < .6) { logo(x, 164, 130, 440, '#a9cd47', '#f2f4ee'); x.fillStyle = '#26301f'; x.fillRect(164, 300, 440, 10); x.fillStyle = '#a9cd47'; x.fillRect(164, 300, 440 * S.boot / .6, 10); }
      else {
        const em = S.emerg, n = LIN.filter(l => l.on).length; x.fillStyle = em ? '#c8211d' : '#a9cd47'; x.fillRect(0, 0, w, 84); x.fillStyle = em ? '#fff' : '#12160d'; x.font = '700 50px "Barlow Condensed",sans-serif'; x.textAlign = 'left'; x.fillText(em ? 'EMERGÊNCIA' : 'PAINEL LIGADO', 30, 60); x.textAlign = 'right'; x.fillText(em ? 'TUDO PARADO' : n + ' de 3', w - 30, 60);
        LIN.forEach((l, i) => { const y = 112 + i * 104; x.fillStyle = l.on ? '#1f3014' : '#171b18'; x.fillRect(24, y, w - 48, 90); x.textAlign = 'left'; x.fillStyle = l.on ? '#d9f59a' : '#8b938c'; x.font = '700 48px "Barlow Condensed",sans-serif'; x.fillText(l.n, 48, y + 62); x.textAlign = 'right'; x.fillText(l.on ? 'LIGADA' : 'PARADA', w - 130, y + 62); if (l.n === 'EXAUSTOR') { x.fillStyle = l.on ? '#1f3014' : '#171b18'; x.fillRect(w - 330, y + 10, 204, 70); x.fillStyle = l.on ? '#d9f59a' : '#8b938c'; x.fillText(l.on ? 'LIGADO' : 'PARADO', w - 130, y + 62); } x.save(); x.translate(w - 76, y + 45); x.rotate(l.gira); x.fillStyle = l.on ? '#a9cd47' : '#4a514b'; for (let k = 0; k < 3; k++) { x.rotate(2.0944); x.beginPath(); x.ellipse(0, -17, 9, 17, .35, 0, 7); x.fill(); } x.restore(); });
      }
    }
    ihm.needsUpdate = true;
  }
  /* som das pecas: nasce do toque, sintetizado */
  let ac = null, zum = null, zg = null; const audio = () => { if (!S.som) return null; if (!ac) { const X = window.AudioContext || window.webkitAudioContext; if (!X) return null; ac = new X(); } if (ac.state !== 'running') ac.resume(); return ac; };
  function clac(f = 1, v = 1) { const c = audio(); if (!c) return; const t = c.currentTime + .004, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * .09, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 9) + (i > d.length * .34 ? (Math.random() * 2 - 1) * Math.exp(-(i - d.length * .34) / d.length * 14) * .7 : 0); n.buffer = b; const q = c.createBiquadFilter(), g = c.createGain(); q.type = 'bandpass'; q.frequency.value = 1500 * f; q.Q.value = .7; g.gain.value = .9 * v; n.connect(q); q.connect(g); g.connect(c.destination); n.start(t); const o = c.createOscillator(), h = c.createGain(); o.frequency.setValueAtTime(230 * f, t); o.frequency.exponentialRampToValueAtTime(75 * f, t + .07); h.gain.setValueAtTime(.4 * v, t); h.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(h); h.connect(c.destination); o.start(t); o.stop(t + .14); }
  function motor() { const n = S.emerg || !S.geral ? 0 : LIN.filter(l => l.on).length; if (!ac && !n) return; const c = audio(); if (!c) { if (zg) zg.gain.value = 0; return; } if (!zum) { zg = c.createGain(); zg.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(zg); zg.connect(c.destination); zum = [120, 240, 361, 482].map((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = [.5, .5, .3, .2][i]; o.connect(g); g.connect(lp); o.start(); return o; }); } zg.gain.setTargetAtTime(n * .035, c.currentTime, .25); zum.forEach((o, i) => { o.frequency.setTargetAtTime([120, 240, 361, 482][i] * (n ? .92 + n * .05 : .3), c.currentTime, .4); }); }
  const conta = () => { avisa && avisa({ geral: S.geral, emerg: S.emerg, on: LIN.map(l => l.on) }); motor(); anda(); };
  const acao = {
    geral() { S.geral = !S.geral; clac(.7, 1.1); if (!S.geral) { LIN.forEach(l => { if (l.on) { l.on = false; } }); } conta(); },
    liga(i) { LIN[i].liga.v = 9; clac(1.7, .5); if (S.geral && !S.emerg && S.boot > .55 && !LIN[i].on) { LIN[i].on = true; setTimeout(() => clac(.85 + i * .08, 1), 60); } conta(); },
    desliga(i) { LIN[i].desl.v = 9; clac(1.7, .5); if (LIN[i].on) { LIN[i].on = false; setTimeout(() => clac(1.05, .8), 50); } conta(); },
    emerg() { S.emerg = !S.emerg; clac(S.emerg ? .55 : 1.3, 1.2); if (S.emerg) LIN.forEach(l => { l.on = false; }); conta(); },
    som(v) { S.som = v; if (!v && zg) zg.gain.setTargetAtTime(0, ac.currentTime, .05); else motor(); }
  };

  /* ---------- montagem conforme a rolagem ---------- */
  let W = 1, H = 1, on = false, ve = false, ul = 0, quieto = 0, pAnt = -1, dpr = Math.min(CEL ? 1.6 : 2, devicePixelRatio || 1), lento = 0;
  const fase = (a, b) => lim((S.p - a) / (b - a));
  function monta() {
    const abre = suave(fase(.085, .175)), fecha = suave(fase(.70, .765)); PT.rotation.y = -2.3 * (abre - fecha);
    itens.forEach(q => { const k = fase(q.t, q.t + .055), s = encaixa(k), f = 1 - s; q.o.visible = k > .001; q.o.position.set(q.x + q.de[0] * f, q.y + q.de[1] * f, q.z + q.de[2] * f); q.o.rotation.set(q.g[0] * f, q.g[1] * f, 0); });
    fios.forEach((f, i) => { const k = fase(.515 + i / fios.length * .085, .515 + i / fios.length * .085 + .04); f.o.visible = k > 0; f.o.geometry.setDrawRange(0, Math.ceil(f.n / 36 * suave(k)) * 36); });
    tag.forEach(q => { const k = fase(q.t, q.t + .025); q.m.visible = k > 0; const s = encaixa(k); q.m.position.z = q.z + (1 - s) * 1.6; q.m.rotation.x = (1 - s) * .8; });
    ades.forEach(q => { const k = fase(q.t, q.t + .03), s = encaixa(k); q.m.visible = k > 0; q.m.position.z = .068 + (1 - s) * 1.7; q.m.rotation.y = (1 - s) * -.7; });
    const dentro = S.p > .1 && S.p < .78; tudo.children.forEach(o => { if (o !== casco && o !== PT && o !== chao && !o.isMesh && !dentro) o.visible = false; }); fios.forEach(f => { if (!dentro) f.o.visible = false; }); tag.forEach(q => { if (!dentro) q.m.visible = false; }); let3.visible = fioA.visible = fioL.visible = S.p < .16; cg2.setDrawRange(0, Math.ceil(cn / 48 * lim((S.p - .004) / .062)) * 48);
  }
  // camera: [p, giro y, giro x, distancia, alvo x, alvo y]
  const RO = [[0, -.52, .10, 1, 0, 0], [.09, -.42, .10, 1, 0, 0], [.18, .30, .10, 1.12, -.3, 0], [.30, .22, .08, 1.04, 0, 0], [.40, -.22, .14, .80, .1, .9], [.50, .26, .10, .74, 0, -1.1], [.56, -.30, .12, .66, -.2, .9], [.63, .22, .10, .82, 0, -.4], [.70, .10, .06, 1.05, -.2, 0], [.77, -.26, .06, .98, 0, 0], [.84, -.10, .03, 1.0, 0, .12], [1, -.10, .03, 1.0, 0, .12]];
  function camera() { let i = 0; while (i < RO.length - 2 && RO[i + 1][0] < S.p) i++; const a = RO[i], b = RO[i + 1], k = suave((S.p - a[0]) / (b[0] - a[0])), q = a.map((v, j) => lerp(v, b[j], k));
    const asp = W / H, cel = W < 900; let dist = Math.max(A * (cel ? 1.42 : 1.16) / (2 * Math.tan(cam.fov * Math.PI / 360)), L * (cel ? 1.16 : 1.7) / (2 * Math.tan(cam.fov * Math.PI / 360) * asp)) * q[3];
    const ks = 1 - suave(fase(.008, .088)), vw = 2 * Math.tan(cam.fov * Math.PI / 360) * asp, ds = LW / ((cel ? .87 : .56) * vw), gy = lerp(q[1], -.16, ks) + S.gx * .16 + S.giro, gx = lerp(q[2], .0, ks) + S.gy * .07; dist = lerp(dist, ds, ks); q[4] = lerp(q[4], 0, ks); q[5] = lerp(q[5], SY - (cel ? ds * .062 : ds * .055), ks); cam.position.set(q[4] - Math.sin(gy) * dist * Math.cos(gx), q[5] + Math.sin(gx) * dist, Math.cos(gy) * dist * Math.cos(gx)); cam.lookAt(q[4], q[5], 0);
    const lado = cel ? 0 : .17 * (1 - ks), sobe = cel ? lerp(.10, 0, ks) + .025 * suave(fase(.82, .87)) : 0; cam.setViewOffset(W, H, -lado * W, sobe * H, W, H); }
  function passo(t) {
    if (!ve) { on = false; ul = 0; return; } const d = Math.min(.05, ul ? (t - ul) / 1000 : .016);
    if (ul && t - ul > 42 && t - ul < 200) { if (++lento > 14 && dpr > 1) { dpr = Math.max(1, dpr - .25); lento = 0; mede(); } } else lento = Math.max(0, lento - .5); ul = t; let vivo = false;
    S.p += (S.alvo - S.p) * (1 - Math.exp(-d * 9)); if (Math.abs(S.alvo - S.p) < .0002) S.p = S.alvo; else vivo = true;
    S.gx += (S.mx - S.gx) * (1 - Math.exp(-d * 5)); S.gy += (S.my - S.gy) * (1 - Math.exp(-d * 5)); if (Math.abs(S.mx - S.gx) + Math.abs(S.my - S.gy) > .002) vivo = true; if (Math.abs(S.giro) > .001) { S.giro *= Math.exp(-d * 2.2); vivo = true; }
    // punho com mola curta: passa do ponto e trava
    const alv = S.geral ? 0 : Math.PI / 2, f = (alv - S.ang) * 420 - S.va * 24; S.va += f * d; S.ang += S.va * d; if (Math.abs(S.va) > .01) vivo = true; punho.rotation.z = S.ang;
    S.boot = lim(S.boot + (S.geral ? d / 1.9 : -d * 4)); if (S.boot > 0 && S.boot < 1) vivo = true;
    S.sg += ((S.emerg ? -.075 : 0) - S.sg) * (1 - Math.exp(-d * 26)); soco.position.z = .25 + S.sg;
    const lamp = (l, a, v) => { l.a += (a - l.a) * (1 - Math.exp(-d * (a > l.a ? 22 : 9))); if (Math.abs(a - l.a) > .01) vivo = true; l.m.material.emissiveIntensity = l.a * v; l.h.material.opacity = l.a * .62; };
    FASE.forEach((l, i) => lamp(l, S.geral && S.boot > .05 + i * .07 ? 1 : 0, 2.2));
    LIN.forEach(l => { lamp(l.lamp, l.on ? 1 : 0, 2.6); [l.liga, l.desl].forEach(b => { if (b.v || b.d) { b.d += b.v * d; b.v -= (b.d * 900 + b.v * 34) * d; b.d = lim(b.d, -.005, .07); if (Math.abs(b.v) < .02 && Math.abs(b.d) < .001) b.v = b.d = 0; b.o.position.z = b.z - b.d; vivo = true; } }); l.vg = lerp(l.vg || 0, l.on ? 11 : 0, 1 - Math.exp(-d * 1.6)); if (l.vg > .05) { l.gira += l.vg * d; vivo = true; } });
    LEDS.forEach((m, i) => { const a = S.boot > .6 && (i < 3 || LIN[i % 3].on && Math.sin(t * .006 + i * 1.7) > -.3); m.material.color.set(a ? '#9dff4a' : '#2c332c'); });
    S.luz += ((S.geral ? 1 : 0) - S.luz) * (1 - Math.exp(-d * 4)); if (Math.abs((S.geral ? 1 : 0) - S.luz) > .004) vivo = true;
    sol.intensity = lerp(2.0, 1.25, S.luz); sc.environmentIntensity = lerp(.46, .32, S.luz); ceu.intensity = lerp(.32, .2, S.luz); luz.intensity = S.luz * 9; fita.material.opacity = S.luz * .95;
    if (S.tl < 4) { S.tl = RED ? 4 : S.tl + d; vivo = true; LT.forEach(q => { const k = lim((S.tl - .25 - q.i * .13) / .85), s = encaixa(k), f = 1 - s; q.G3.visible = k > 0; q.G3.position.set((q.i - 2.5) * f * 1.6, f * 1.2, f * 9); q.G3.rotation.set(f * -.5, f * (q.i % 2 ? 1.1 : -1.1), 0); const l = suave((S.tl - 1.55 - q.i * .1) / 1.1); { const c = Math.floor(q.n / 36 * l) * 36; q.lm.geometry.setDrawRange(0, c); q.ap.geometry.setDrawRange(c, q.n - c); } });
      const h = lim((S.tl - 2.35) / .9), pisca = S.tl > 2.35 && S.tl < 2.72 && Math.sin(S.tl * 58) > .2 ? .25 : 1; S.ha = suave(h) * pisca; halo.material.opacity = S.ha * .95; legenda.material.opacity = suave((S.tl - 2.0) / .8); luzL.intensity = S.ha * 26; }
    if (S.p > .72 && (vivo || S.boot !== S.bA)) { desenhaIHM(t); S.bA = S.boot; }
    if (S.p !== pAnt) { monta(); pAnt = S.p; r.shadowMap.needsUpdate = true; } camera(); r.render(sc, cam);
    quieto = vivo ? 0 : quieto + 1; if (quieto > 8) { on = false; ul = 0; return; } requestAnimationFrame(passo);
  }
  function anda() { quieto = 0; if (!on && ve) { on = true; ul = 0; requestAnimationFrame(passo); } }
  function mede() { W = cv.clientWidth; H = cv.clientHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); anda(); }
  /* toque nos comandos da porta */
  const ALV = [[1.3, 1.42, .66, () => acao.geral()], [1.75, -.62, .54, () => acao.emerg()], ...LIN.flatMap((l, i) => [[-1.9 + i * 1.22, -.72, .32, () => acao.liga(i)], [-1.9 + i * 1.22, -1.32, .30, () => acao.desliga(i)]])];
  const ray = new T.Raycaster(), pl = new T.Plane(), v = new T.Vector3();
  function alvo(e) { if (S.p < .78) return null; const b = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); pl.set(new T.Vector3(0, 0, 1), -(F / 2 + .3)); if (!ray.ray.intersectPlane(pl, v)) return null; let m = null, md = 9; ALV.forEach(a => { const d = Math.hypot(v.x - a[0], v.y - a[1]) / a[2]; if (d < 1 && d < md) { md = d; m = a; } }); return m; }
  let ini = null; cv.addEventListener('pointerdown', e => { ini = [e.clientX, e.clientY]; }); cv.addEventListener('click', e => { if (ini && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 14) return; const a = alvo(e); if (a) a[3](); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { cv.style.cursor = alvo(e) ? 'pointer' : ''; if (!RED) { S.mx = e.clientX / innerWidth * 2 - 1; S.my = e.clientY / innerHeight * 2 - 1; anda(); } } else if (ini && !RED) { S.giro = lim((ini[0] - e.clientX) / W * 1.3, -.5, .5); anda(); } }, { passive: true });
  new IntersectionObserver(l => { ve = l[l.length - 1].isIntersecting; if (ve) anda(); else if (zg) zg.gain.setTargetAtTime(0, ac.currentTime, .1); if (ve) motor(); }).observe(cv); addEventListener('resize', mede); document.addEventListener('visibilitychange', () => { if (document.hidden && ac) ac.suspend(); else if (ac) ac.resume(); });
  cv.addEventListener('webglcontextlost', () => { ve = false; document.documentElement.classList.add('sem3d'); });
  S.ang = Math.PI / 2; mede(); monta(); tudo.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); r.compile(sc, cam); desenhaIHM(0);
  return { rola(p) { S.alvo = p; if (RED) S.p = p; anda(); }, acao, S, LIN, info: () => r.info.render, pula(p) { S.p = S.alvo = p; anda(); } };
}
