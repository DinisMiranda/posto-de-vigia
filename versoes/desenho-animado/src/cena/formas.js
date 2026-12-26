/* Formas que se repetem pela serra toda: tábuas, copas, moitas, penedos, tufos de erva. */
import { arestas, retangulo, curva } from '../desenho/tinta.js';
import { reto } from './caderno.js';

export const poli = (pts, passo = 5) => reto(arestas(pts, passo));
export const caixa = (x0, y0, x1, y1, r = 4) => reto(retangulo(x0, y0, x1, y1, r, 5));
// uma trave entre dois pontos, com a grossura de cada ponta
export function trave(x0, y0, x1, y1, g0, g1 = g0) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l / 2, ny = (x1 - x0) / l / 2;
  return poli([[x0 + nx * g0, y0 + ny * g0], [x1 + nx * g1, y1 + ny * g1], [x1 - nx * g1, y1 - ny * g1], [x0 - nx * g0, y0 - ny * g0]]);
}
export const mover = (pts, x, y, z = 1, espelhar = false, zy = z) => { const q = pts.map(([a, b]) => [x + (espelhar ? -a : a) * z, y + b * zy]); if (pts.reto) q.reto = true; return q; };

// um tubo macio ao longo de uma linha (mangas, patas, caudas): grossuras em cada ponto dado
export function tubo(pts, grossuras) {
  const por = 8, C = curva(pts, { por }), n = C.length, esq = [], dir = [];
  const g = i => { const t = Math.min(pts.length - 1, i / por), k = Math.min(pts.length - 2, Math.floor(t)); return (grossuras[k] + (grossuras[k + 1] - grossuras[k]) * (t - k)) / 2; };
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = g(i);
    esq.push([C[i][0] + nx * r, C[i][1] + ny * r]); dir.push([C[i][0] - nx * r, C[i][1] - ny * r]);
  }
  // pontas redondas
  const tampa = (p, q, r) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]); return [-68, -40, -14, 14, 40, 68].map(d => [q[0] + Math.cos(a + d * Math.PI / 180) * r, q[1] + Math.sin(a + d * Math.PI / 180) * r]); };
  return reto([...esq, ...tampa(C[n - 1], C[n - 2], g(n - 1)).reverse(), ...dir.reverse(), ...tampa(C[0], C[1], g(0)).reverse()]);
}

/* ---------- vegetação e pedra, com a base em (0,0) ---------- */
// copas de pinheiro-manso (largas e chatas) e de pinheiro-bravo (altas), viradas para um lado e outro
const COPAS = {
  manso: [
    [[-140, 6], [-152, -26], [-128, -60], [-94, -68], [-72, -100], [-20, -114], [34, -106], [66, -84], [104, -76], [142, -44], [142, -8], [110, 12], [50, 6], [0, 14], [-60, 8], [-104, 16]],
    [[-146, -4], [-140, -40], [-104, -56], [-84, -86], [-40, -104], [-4, -96], [30, -118], [78, -104], [96, -76], [130, -62], [150, -30], [132, 4], [84, 14], [30, 4], [-24, 12], [-84, 6], [-118, 14]],
  ],
  bravo: [
    [[-48, 12], [-78, -6], [-74, -36], [-54, -48], [-62, -82], [-40, -104], [-38, -138], [-6, -160], [28, -146], [38, -116], [60, -96], [54, -62], [76, -42], [74, -8], [44, 8], [6, 2]],
    [[-40, 10], [-72, 2], [-80, -28], [-56, -50], [-58, -78], [-34, -96], [-26, -130], [4, -154], [32, -132], [36, -102], [62, -84], [58, -54], [80, -30], [66, 4], [32, 12], [-4, 4]],
  ],
  bola: [
    [[-60, 8], [-76, -20], [-62, -48], [-40, -54], [-24, -78], [14, -84], [38, -64], [64, -52], [76, -20], [58, 8], [20, 4], [-20, 10]],
  ],
};
const TUFO = [[-14, 4], [-7, -5], [1, 3], [8, -6], [17, 3]];
// só a copa, para a poder iluminar à parte
export const copa = (x, y, { especie = 'manso', v = 0, h = 200, z = 1, espelhar = false, inclina = 0 } = {}) => mover(COPAS[especie][v % COPAS[especie].length], x + inclina, y - h, z, espelhar);
/* Uma árvore: tronco e copa. `h` é a altura do tronco, `z` o tamanho da copa. */
export function arvore(e, x, y, { especie = 'manso', v = 0, h = 200, z = 1, espelhar = false, inclina = 0, traco: g = 5, tom = '', cera = 0, tufos = 5, grossura = 26 * z } = {}) {
  const cx = x + inclina, cy = y - h, c = copa(x, y, { especie, v, h, z, espelhar, inclina });
  const w = grossura / 2, a = cy + (especie === 'manso' ? -6 : -34) * z;
  e.forma(tubo([[x, y + 4], [x + inclina * 0.3 - w * 0.4, y - h * 0.5], [cx, a]], [w * 2.3, w * 1.7, w * 1.4]), 'tronco', { sombras: [['tronco2', w * 0.6, 0]], largura: g * 0.8 });
  if (h > 60 && g > 3.4) for (const t of [0.22, 0.42, 0.62]) { const u = x + inclina * t; e.linha([[u - w * 0.5, y - h * t], [u + w * 0.1, y - h * t + w * 0.5], [u + w * 0.6, y - h * t - w * 0.1]], g * 0.42, { entrada: 2, saida: 4 }); }
  // as grandes abrem-se em pernadas por baixo da copa
  if (g >= 5.6 && especie === 'manso') for (const [s, u, v2] of [[-1, 78, 34], [1, 66, 30], [-1, 40, 46]]) e.forma(tubo([[cx, cy + (v2 + 44) * z], [cx + s * u * 0.45 * z, cy + (v2 + 6) * z], [cx + s * u * z, cy - 14 * z]], [w * 0.9, w * 0.7, w * 0.5]), 'tronco2', { largura: g * 0.62 });
  const p = e.cor(c, 'pinho' + tom);
  e.sombra(c, `pinho${tom}2`, 18 * z, 24 * z, p);
  if (cera) e.cera(c, `pinho${tom}2`, cera, { recorte: p });
  e.contorno(c, g);
  const t = especie === 'manso' ? [[-92, -30], [-44, -62], [16, -78], [70, -46], [-6, -30], [104, -24]] : especie === 'bravo' ? [[-40, -14], [-14, -58], [22, -30], [4, -112], [24, -78]] : [[-34, -20], [6, -48], [34, -18]];
  for (const [tx, ty] of t.slice(0, tufos)) e.linha(mover(TUFO, cx + (espelhar ? -tx : tx) * z, cy + ty * z, Math.max(0.45, Math.min(1, z * 1.3)), espelhar), Math.max(2, g * 0.46), { entrada: 3, saida: 5 });
  return p;
}

const PENEDOS = [
  { f: [[-62, 6], [-70, -26], [-56, -60], [-20, -78], [26, -74], [58, -48], [68, -14], [58, 8], [0, 12]], brilho: [[-54, -34], [-44, -54], [-24, -66]], rachas: [[[-12, -58], [0, -44], [-6, -28]], [[28, -46], [36, -30]]] },
  { f: [[-74, 8], [-80, -18], [-58, -44], [-22, -52], [14, -62], [54, -44], [78, -16], [72, 8], [10, 12]], brilho: [[-66, -18], [-54, -34], [-34, -42]], rachas: [[[-4, -46], [8, -34], [2, -20]], [[40, -32], [48, -20]]] },
  { f: [[-46, 8], [-54, -22], [-44, -66], [-14, -92], [22, -86], [44, -54], [52, -14], [44, 8], [0, 12]], brilho: [[-42, -40], [-36, -62], [-18, -78]], rachas: [[[-6, -66], [6, -52], [-2, -34]], [[24, -52], [32, -36]]] },
];
export function penedo(e, x, y, { v = 0, z = 1, espelhar = false, traco: g = 5, chao = true, musgo = false } = {}) {
  const { f, brilho, rachas } = PENEDOS[v], P = pts => pts.map(([a, b]) => [x + (espelhar ? -a : a) * z, y + b * z]);
  if (chao) e.tracejado(mover([[-84, 2], [0, -4], [96, 2], [110, 10], [0, 16], [-90, 10]], x, y + 4 * z, z), { espaco: 9, largura: 2.4 });
  const p = e.cor(P(f), 'pedra');
  e.sombra(P(f), 'pedra2', 18 * z, 10 * z, p);
  if (musgo) e.cera(P([[-80, 14], [-72, -14], [-30, -8], [16, -18], [44, 14]]), 'pinho', 0.42, { recorte: p });
  e.contorno(P(f), g);
  e.linha(P(rachas[0]), g * 0.5); e.linha(P(rachas[1]), g * 0.44);
  for (const [a, b] of [[-38, -14], [-28, -6], [12, -12], [20, -4], [-2, -18]]) e.ponto(...P([[a, b]])[0], Math.max(1.4, g * 0.3));
  if (!espelhar) e.brilho(P(brilho), g * 1.1);
}

// giesta: varas verdes em leque e, por cima, a flor amarela aos molhos
export function giesta(e, x, y, { z = 1, traco: g = 4.4, espelhar = false } = {}) {
  const s = espelhar ? -1 : 1, P = pts => pts.map(([a, b]) => [x + a * z * s, y + b * z]);
  e.forma(P([[-24, 8], [-46, -16], [-72, -40], [-40, -62], [40, -62], [74, -38], [48, -14], [26, 8], [0, 11]]), 'pinhoB', { sombras: [['pinhoB2', 10 * z, 4 * z]], largura: g });
  for (const [a, b, c, h] of [[-14, -30, -52, 34], [-6, -14, -24, 40], [2, 2, 4, 42], [10, 20, 32, 38], [16, 36, 56, 32]]) e.linha(P([[a, 6], [b, -h * 0.5], [c, -h]]), g * 0.62, { entrada: 2, saida: 6 });
  const f = P([[-80, -30], [-94, -46], [-84, -64], [-72, -66], [-74, -84], [-58, -95], [-42, -92], [-36, -110], [-14, -117], [2, -106], [18, -116], [40, -106], [44, -90], [64, -92], [78, -76], [74, -62], [90, -54], [92, -36], [76, -28], [62, -34], [50, -22], [32, -30], [16, -20], [0, -30], [-18, -20], [-34, -31], [-52, -22], [-64, -34]]);
  const p = e.cor(f, 'giesta');
  e.sombra(f, 'giesta2', 13 * z, 16 * z, p);
  e.cera(f, 'giesta2', 0.24, { recorte: p });
  e.contorno(f, g * 1.15);
  // os molhos de flor, com pequenas voltas de tinta
  for (const [a, b, r, d] of [[-54, -70, 11, 0], [-20, -92, 12, 1], [22, -92, 11, 0], [58, -68, 11, 1], [-34, -52, 10, 1], [2, -66, 12, 0], [36, -50, 10, 1], [-68, -44, 8, 0], [72, -44, 8, 0]]) {
    e.linha(P([[a - r, b - 2], [a - r * 0.5, b - r * 0.72], [a + r * 0.4, b - r * 0.7], [a + r, b - 1]]), g * 0.56, { entrada: 3, saida: 6 });
    if (d) e.linha(P([[a - r * 0.2, b + r * 0.6], [a + r * 0.6, b + r * 0.2], [a + r * 1.1, b + r * 0.7]]), g * 0.46, { entrada: 2, saida: 4 });
  }
  if (!espelhar) e.brilho(P([[-66, -74], [-56, -85], [-44, -84]]), g * 0.9, { entrada: 3, saida: 5 });
}

/* mata ao longe: copas encostadas umas às outras, sem troncos, porque nascem por trás da lomba.
   `copas` são [x, altura, largura, feitio], de trás para a frente. */
const COPAS_LONGE = [
  [[-0.5, 0.1], [-0.55, -0.26], [-0.46, -0.5], [-0.33, -0.56], [-0.27, -0.83], [-0.02, -1], [0.2, -0.92], [0.29, -0.7], [0.45, -0.6], [0.55, -0.28], [0.5, 0.1]],
  [[-0.5, 0.1], [-0.52, -0.4], [-0.37, -0.68], [-0.12, -0.76], [0.04, -1], [0.29, -0.93], [0.39, -0.62], [0.53, -0.44], [0.5, 0.1]],
  [[-0.5, 0.1], [-0.52, -0.1], [-0.3, -0.27], [-0.4, -0.38], [-0.19, -0.56], [-0.25, -0.68], [0, -1.04], [0.22, -0.7], [0.17, -0.58], [0.39, -0.4], [0.3, -0.28], [0.52, -0.1], [0.5, 0.1]],
];
export function mata(e, copas, base, { traco: g = 3.4 } = {}) {
  copas.forEach(([x, h, w, v = 0, tom = 'mata'], i) => {
    const y = base(x), P = pts => mover(pts, x, y, w, i % 2 === 1, h), f = P(COPAS_LONGE[v]);
    const p = e.cor(f, tom, { desvio: 1.4 });
    e.sombra(f, tom + '2', w * 0.16, h * 0.16, p);
    e.contorno(f, g, { entrada: 8, saida: 12 });
    for (const l of v === 2 ? [[[-0.14, -0.5], [0, -0.58], [0.12, -0.49]]] : [[[-0.24, -0.62], [-0.12, -0.76], [0.04, -0.78]], [[0.08, -0.4], [0.2, -0.47], [0.32, -0.4]]]) e.linha(P(l), g * 0.68, { entrada: 3, saida: 7 });
  });
}

// urze: almofada roxa, rasteira, de espigas curtas
export function urze(e, x, y, { z = 1, traco: g = 4, espelhar = false } = {}) {
  const s = espelhar ? -1 : 1, P = pts => pts.map(([a, b]) => [x + a * z * s, y + b * z]);
  const f = P([[-60, 5], [-68, -8], [-60, -20], [-50, -14], [-44, -31], [-33, -21], [-25, -42], [-12, -28], [-2, -47], [9, -29], [22, -42], [31, -23], [43, -32], [50, -15], [62, -19], [67, -6], [58, 6], [0, 10]]);
  e.forma(f, 'urze', { sombras: [['urze2', 7 * z, 9 * z]], largura: g });
  for (const [a, b] of [[-46, -8], [-26, -20], [-10, -10], [0, -28], [20, -20], [32, -6], [48, -4]]) e.linha(P([[a - 1, b + 8], [a, b - 5]]), g * 0.56, { entrada: 2, saida: 5 });
}

export function erva(e, x, y, z = 1, g = 2.8) {
  for (const [a, b, c] of [[-6, -13, -13], [0, 1, -19], [6, 13, -14]]) e.linha([[x + a * z, y], [x + (a + b) / 2 * z - 1, y + c * 0.5 * z], [x + b * z, y + c * z]], g, { entrada: 2, saida: 7 });
}
