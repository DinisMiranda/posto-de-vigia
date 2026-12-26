/* A torre: um modelo em três dimensões, em metros, projetado como o vê quem está na colina, um
   pouco abaixo da cabine. Daqui saem as formas da torre e também a sua sombra no chão, que roda
   com o sol como a de um relógio. Medidas do mundo: 1440 x 900. */
import { entre, volta } from '../desenho/recorte.js';

export const TORRE_X = 1012, CHAO = 692;
const M = 43, ROT = 1, D = 27, OLHO = 4.7, PISO = 8.4;        // píxeis por metro, rotação, distância e altura de quem olha
const F = M * D, HORIZONTE = CHAO - OLHO * M, C = Math.cos(ROT), S = Math.sin(ROT);

const p = (x, y, z) => { const zc = D + x * S + z * C; return [TORRE_X + F * (x * C - z * S) / zc, HORIZONTE - F * (y - OLHO) / zc]; };
const escalaEm = (x, z) => F / (D + x * S + z * C);
// cantos: E à esquerda, M o mais próximo, R à direita, B o de trás
const Q = { E: [-1, 1], M: [-1, -1], R: [1, -1], B: [1, 1] };
const em = (q, a, y) => p(Q[q][0] * a, y, Q[q][1] * a);
const na = (q, r, a, u, y) => p(entre(Q[q][0], Q[r][0], u) * a, y, entre(Q[q][1], Q[r][1], u) * a);
const meia = y => entre(2.25, 1.42, y / PISO);                // as pernas fecham para cima
const NIVEIS = [0, 0.29, 0.55, 0.79, 1].map(t => t * PISO);
const SOALHO = PISO + 0.24, PAREDE = 1.62, VARANDA = 2.42;    // meia largura da cabine e da varanda
const BEIRAL = SOALHO + 2.62, CUME = SOALHO + 4.15;

// as peças do esqueleto, em três dimensões, para o desenho e para a sombra
const BARRAS = [];
for (const [q, r, face] of [['R', 'B', 'tras'], ['B', 'E', 'tras'], ['E', 'M', 'luz'], ['M', 'R', 'sombra']]) for (let i = 0; i < 4; i++) {
  const [y0, y1] = [NIVEIS[i], NIVEIS[i + 1]], a = (c, y) => [Q[c][0] * meia(y), y, Q[c][1] * meia(y)];
  BARRAS.push({ a: a(q, y0), b: a(r, y1), g: 0.1, face, tipo: 'cruz' }, { a: a(r, y0), b: a(q, y1), g: 0.1, face, tipo: 'cruz' });
  if (i < 3) BARRAS.push({ a: a(q, y1), b: a(r, y1), g: 0.14, face, tipo: 'travessa' });
}
for (const q of ['B', 'E', 'R', 'M']) BARRAS.push({ a: [Q[q][0] * meia(0), 0, Q[q][1] * meia(0)], b: [Q[q][0] * meia(PISO), PISO, Q[q][1] * meia(PISO)], g: 0.24, tipo: 'perna', canto: q });

export const MASTRO = p(0, CUME + 1.75, 0);
// a janela por onde se entra no fim: a do meio, na face da esquerda
const janela = (q, r, i) => { const u0 = 0.05 + i * 0.305, u1 = u0 + 0.285; return [na(q, r, PAREDE, u0, SOALHO + 2.3), na(q, r, PAREDE, u1, SOALHO + 2.3), na(q, r, PAREDE, u1, SOALHO + 1.05), na(q, r, PAREDE, u0, SOALHO + 1.05)]; };
export const ENTRADA = janela('E', 'M', 2);
export const ALVO = ENTRADA.reduce(([a, b], [x, y]) => [a + x / 4, b + y / 4], [0, 0]);
// põe no sítio certo, e à escala, uma figura desenhada em centímetros (x para a direita, y para cima)
const figura = (x, y, z) => { const e = escalaEm(x, z) / 100, [X, Y] = p(x, y, z); return { x: X, y: Y, escala: e }; };
export const LUGAR_VIGIA = figura(entre(Q.E[0], Q.M[0], 0.36) * 2.04, SOALHO, entre(Q.E[1], Q.M[1], 0.36) * 2.04);
export const LUGAR_CAO = figura(-3.9, 0, -1.08);

/* ---------- desenhar ---------- */
const viga = (e, b, tinta) => e.barra(p(...b.a), p(...b.b), b.g * M, tinta);
function grade(e, q, r, tinta, fino) {
  for (let i = 0; i <= 5; i++) e.barra(na(q, r, VARANDA, i / 5, SOALHO), na(q, r, VARANDA, i / 5, SOALHO + 1.05), fino ? 2.6 : 3.4, tinta);
  for (const y of [1.05, 0.58]) e.barra(na(q, r, VARANDA, 0, SOALHO + y), na(q, r, VARANDA, 1, SOALHO + y), fino ? 3 : 4.2, tinta);
}

// uma face da cabine: o que se vê pelas janelas, a parede à volta e os caixilhos
function face(e, q, r, t) {
  const w = (u, y) => na(q, r, PAREDE, u, SOALHO + y), quadro = (u0, y0, u1, y1, tinta) => e.cor([w(u0, y1), w(u1, y1), w(u1, y0), w(u0, y0)], tinta), forma = (pts, tinta) => e.cor(pts.map(([u, y]) => w(u, y)), tinta);
  quadro(0.03, 1, 0.98, 2.34, t.vidro);
  if (t.dentro) {
    // o teto, o cone de luz do candeeiro, o armário do rádio, a mesa do goniómetro e a carta na parede
    quadro(0.03, 2.12, 0.98, 2.34, 'dentroS');
    forma([[0.47, 1.98], [0.55, 1.98], [0.74, 1], [0.27, 1]], 'reflexo');
    forma([[0.505, 2.34], [0.515, 2.34], [0.515, 2.1], [0.505, 2.1]], 'dentroF'); forma([[0.49, 2.12], [0.53, 2.12], [0.575, 1.97], [0.445, 1.97]], 'dentroF');
    quadro(0.08, 1, 0.27, 1.44, 'dentroF'); quadro(0.1, 1.5, 0.19, 1.68, 'dentroF'); forma([[0.175, 1.68], [0.18, 1.68], [0.2, 1.98], [0.196, 1.98]], 'dentroF'); quadro(0.115, 1.56, 0.15, 1.62, 'reflexo');
    forma([[0.4, 1.22], [0.62, 1.22], [0.6, 1.14], [0.53, 1.13], [0.53, 1], [0.49, 1], [0.49, 1.13], [0.42, 1.14]], 'dentroF'); forma([[0.43, 1.22], [0.44, 1.36], [0.45, 1.22]], 'dentroF'); forma([[0.57, 1.22], [0.58, 1.36], [0.59, 1.22]], 'dentroF');
    quadro(0.72, 1.36, 0.9, 1.94, 'creme'); forma([[0.735, 1.46], [0.742, 1.72], [0.78, 1.88], [0.83, 1.86], [0.885, 1.7], [0.878, 1.5], [0.84, 1.41], [0.79, 1.44]], 'monteL'); forma([[0.76, 1.56], [0.775, 1.74], [0.81, 1.78], [0.85, 1.68], [0.845, 1.56], [0.8, 1.5]], 'monteS'); quadro(0.825, 1.6, 0.84, 1.66, 'telhaL');
  } else { quadro(0.03, 2.1, 0.98, 2.34, 'dentroS'); forma([[0.1, 1], [0.1, 1.5], [0.24, 1.5], [0.24, 1]], 'dentroF'); forma([[0.62, 1], [0.6, 1.2], [0.86, 1.2], [0.84, 1]], 'dentroF'); }
  // o brilho do vidro, num canto de cada janela
  for (let i = 0; i < 3; i++) { const u = 0.05 + i * 0.305; forma([[u + 0.02, 2.3], [u + 0.11, 2.3], [u + 0.02, 1.72]], t.reflexo); }
  // a parede, à volta dos três vãos
  quadro(0, 0, 1, 1.05, t.parede); quadro(0, 2.3, 1, 2.62, t.parede);
  for (const [u0, u1] of [[0, 0.05], [0.335, 0.355], [0.64, 0.66], [0.945, 1]]) quadro(u0, 1, u1, 2.34, t.parede);
  for (const y of [0.26, 0.52, 0.78]) quadro(0, y, 1, y + 0.022, t.risca);
  quadro(0.03, 0.99, 0.97, 1.06, t.caixilho); quadro(0.03, 2.29, 0.97, 2.34, t.caixilho);
  for (const u of [0.04, 0.338, 0.643, 0.947]) quadro(u, 1.02, u + 0.014, 2.32, t.caixilho);
  // a meio de cada janela, a travessa
  for (let i = 0; i < 3; i++) { const u = 0.05 + i * 0.305 + 0.137; quadro(u, 1.05, u + 0.011, 2.3, t.caixilho); }
}

// o que fica atrás do vigia: a grade do outro lado, o beiral e a cabine
export function torreTras(e) {
  grade(e, 'R', 'B', 'madeiraS', true); grade(e, 'B', 'E', 'madeiraS', true);
  e.cor(['E', 'M', 'R', 'B'].map(q => em(q, 2.3, BEIRAL)), 'madeiraS');
  face(e, 'E', 'M', { vidro: 'vidro', reflexo: 'reflexo', parede: 'parede', risca: 'paredeR', caixilho: 'madeira', dentro: true });
  face(e, 'M', 'R', { vidro: 'vidroS', reflexo: 'reflexoS', parede: 'paredeS', risca: 'paredeSR', caixilho: 'madeiraS' });
}
// as pernas, as cruzes e as escadas, vistas por baixo do soalho
function esqueleto(e) {
  e.cor(['E', 'M', 'R', 'B'].map(q => em(q, 2.5, PISO)), 'madeiraS');
  for (const b of BARRAS) if (b.face === 'tras' || b.canto === 'B') viga(e, b, 'madeiraS');
  // as escadas, em ziguezague por dentro
  for (let i = 0; i < 4; i++) { const v = i % 2 ? -1 : 1, [y0, y1] = [NIVEIS[i], NIVEIS[i + 1]], a = p(-0.28, y0, 0.8 * v), b = p(-0.28, y1, -0.8 * v); e.cor([a, b, p(0.28, y1, -0.8 * v), p(0.28, y0, 0.8 * v)], 'madeiraS'); e.barra(a, b, 4, 'madeiraL'); }
  for (const b of BARRAS) if (b.face === 'sombra') viga(e, b, 'madeiraS');
  for (const b of BARRAS) if (b.face === 'luz') viga(e, b, b.tipo === 'cruz' ? 'madeira' : 'madeiraL');
  for (const b of BARRAS) if (b.tipo === 'perna' && b.canto !== 'B') {
    const [x0, y0] = p(...b.a), [x1, y1] = p(...b.b);
    e.cor([[x0 - 11, y0 + 5], [x0 - 9, y0 - 9], [x0 + 9, y0 - 9], [x0 + 12, y0 + 5]], 'rochaS'); e.cor([[x0 - 11, y0 + 5], [x0 - 9, y0 - 9], [x0 - 1, y0 - 9], [x0 - 2, y0 + 5]], 'rocha');
    viga(e, b, b.canto === 'E' ? 'madeiraL' : 'madeira'); e.barra([x0 + 3.2, y0], [x1 + 3.2, y1], 4.6, 'madeiraS');
  }
}
// o que lhe passa à frente: o esqueleto, o soalho, a grade, o telhado e o mastro
export function torreFrente(e) {
  esqueleto(e);
  const deck = (q, r, tinta, risca) => { e.cor([em(q, 2.5, SOALHO), em(r, 2.5, SOALHO), em(r, 2.5, PISO), em(q, 2.5, PISO)], tinta); for (let i = 1; i < 12; i++) e.barra(na(q, r, 2.5, i / 12, SOALHO - 0.05), na(q, r, 2.5, i / 12, PISO + 0.05), 0.9, risca); };
  deck('E', 'M', 'madeiraL', 'madeira'); deck('M', 'R', 'madeira', 'madeiraS');
  grade(e, 'E', 'M', 'madeiraL'); grade(e, 'M', 'R', 'madeira');
  const agua = (q, r, tinta, risca) => {
    e.cor([em(q, 0.3, CUME), em(r, 0.3, CUME), em(r, 2.3, BEIRAL), em(q, 2.3, BEIRAL)], tinta);
    for (let i = 1; i < 8; i++) e.barra(na(q, r, 0.3, i / 8, CUME), na(q, r, 2.3, i / 8, BEIRAL), 0.7, risca, 1.9);
    e.cor([em(q, 2.3, BEIRAL + 0.02), em(r, 2.3, BEIRAL + 0.02), em(r, 2.3, BEIRAL - 0.1), em(q, 2.3, BEIRAL - 0.1)], risca);
  };
  agua('E', 'M', 'telhaL', 'telhaS'); agua('M', 'R', 'telhaS', 'telhaF');
  e.barra(p(0, CUME, 0), MASTRO, 3.4, 'madeiraS');
}

/* A sombra no chão. `volta` é o rumo (0 para a direita, -180 para a esquerda, -90 para quem olha)
   e `longa` quantas vezes a altura; `chao` diz a altura da colina em cada x. */
export function sombra(e, rumo, longa, chao) {
  const r = rumo * Math.PI / 180, dir = [C * Math.cos(r) + S * Math.sin(r), -S * Math.cos(r) + C * Math.sin(r)];
  const cai = ([x, y, z]) => { const a = x + dir[0] * y * longa, b = z + dir[1] * y * longa, zc = Math.max(7, D + a * S + b * C), X = TORRE_X + F * (a * C - b * S) / zc; return [X, HORIZONTE + F * OLHO / zc + (chao(X) - chao(TORRE_X)) * 0.9]; };
  for (const b of BARRAS) {
    if (b.tipo === 'cruz' && b.face === 'tras') continue;
    const n = 5, pts = Array.from({ length: n + 1 }, (_, i) => cai([0, 1, 2].map(k => entre(b.a[k], b.b[k], i / n))));
    e.fita(pts, b.g * M * 0.62, 'colinaS');
  }
  const cantos = (a, y) => Object.values(Q).map(([x, z]) => cai([x * a, y, z * a]));
  e.cor(volta([...cantos(2.5, PISO), ...cantos(2.5, SOALHO)]), 'colinaS');
  e.cor(volta([...cantos(PAREDE, SOALHO), ...cantos(PAREDE, BEIRAL)]), 'colinaS');
  e.cor(volta([...cantos(2.3, BEIRAL), ...cantos(0.3, CUME)]), 'colinaS');
}

/* A manga de vento, presa ao mastro (0, 0): caída com pouco vento, esticada com muito. */
export function manga(e, forca, passo = 0) {
  const n = 6, pts = [[0, 0]], ang = entre(78, 8, forca);
  for (let i = 1; i <= n; i++) { const a = (ang + (i - 1) * entre(3, 2, forca) + Math.sin(passo * 1.57 + i * 0.9) * entre(2, 7, forca)) * Math.PI / 180, [x, y] = pts[i - 1]; pts.push([x + Math.cos(a) * 11.5, y + Math.sin(a) * 11.5]); }
  const w = t => entre(17, 9, t), sub = (a, b, tinta) => { const q = pts.slice(a, b + 1), g = i => w((a + i) / n); const esq = [], dir = []; q.forEach(([x, y], i) => { const [x0, y0] = pts[Math.max(0, a + i - 1)], [x1, y1] = pts[Math.min(n, a + i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, m = g(i) / 2; esq.push([x - (y1 - y0) / l * m, y + (x1 - x0) / l * m]); dir.push([x + (y1 - y0) / l * m, y - (x1 - x0) / l * m]); }); e.cor([...esq, ...dir.reverse()], tinta); };
  for (let i = 0; i < n; i++) sub(i, i + 1, i % 2 ? 'creme' : 'telhaL');
}
