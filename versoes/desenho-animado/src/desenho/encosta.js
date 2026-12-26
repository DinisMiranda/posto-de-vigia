/* O mapa da encosta (Floresta de produção): nove parcelas separadas por caminhos de terra, com a
   vegetação desenhada em cima. As formas vêm dos polígonos de src/logica/encosta.js e não mudam;
   no telemóvel o papel é vez e meia mais alto e as plantas crescem, para caberem os nomes e os dedos. */
import { POLIGONOS, LARGURA, ALTURA } from '../logica/encosta.js';
import { aleatorio, arestas, emD, pintura, ruido } from './tinta.js';
import { desenho } from './svg.js';
import { leve } from './paisagem.js';

const reto = { suave: false };

/* ---------- plantas ---------- base em (0,0), a crescer para cima */
const planta = (semente, receita) => desenho(semente, e => receita(leve(e)));
export const PLANTAS = {
  // alto e fino, com a copa desfiada
  eucalipto: planta(801, e => {
    e.forma(arestas([[-3, 1], [-1.8, -44], [2.2, -44], [3.6, 1]], 5), '#EFE2CB', { sombras: [['#C9AE8A', 2.6, 0]], largura: 2.8, ...reto, desvio: 0.4 });
    e.forma([[0, -72], [8, -66], [9, -57], [16, -51], [14, -41], [6, -35], [-3, -32], [-11, -36], [-15, -45], [-9, -53], [-10, -62], [-6, -69]], '#8CC4AE', { sombras: [['#5E9A88', 6, 5]], largura: 3.5 });
    e.linha([[-6, -46], [-2, -51], [2, -46]], 2.1, { passo: 3 });
  }),
  // pinheiro-bravo
  pinhal: planta(802, e => {
    e.forma(arestas([[-3.4, 1], [-2.6, -16], [2.8, -16], [4, 1]], 4), '#B67F47', { largura: 2.7, ...reto, desvio: 0.4 });
    e.forma([[0, -56], [6, -42], [5, -40], [13, -26], [10, -25], [19, -10], [7, -6], [0, -8], [-8, -5], [-19, -10], [-11, -25], [-13, -26], [-6, -40], [-6, -42]], '#6FAE6B', { sombras: [['#4C8A5A', 7, 4]], largura: 3.5 });
    e.linha([[-8, -19], [-4, -24], [0, -19]], 2.1, { passo: 3 });
  }),
  // carvalho, castanheiro ou medronheiro: baixo, largo e cerrado
  autoctone: planta(803, e => {
    e.forma(arestas([[-4.6, 1], [-3.4, -18], [3.8, -18], [5.4, 1]], 4), '#B67F47', { sombras: [['#8B5A30', 3, 0]], largura: 2.8, ...reto, desvio: 0.4 });
    e.forma([[-24, -20], [-28, -30], [-22, -40], [-12, -43], [-4, -50], [8, -49], [15, -42], [25, -38], [28, -27], [20, -17], [8, -17], [-2, -13], [-14, -16]], '#9CC462', { sombras: [['#74A04C', 8, 7]], largura: 3.7 });
    e.linha([[-14, -29], [-9, -34], [-4, -28], [1, -33]], 2.1, { passo: 3 }); e.linha([[8, -34], [12, -38], [16, -33]], 2, { passo: 3 });
  }),
  // giesta e tojo em flor
  mato: planta(804, e => {
    e.forma([[-19, 2], [-23, -7], [-17, -14], [-10, -14], [-5, -21], [5, -20], [10, -14], [18, -13], [22, -5], [18, 2], [2, 4]], '#A9B65E', { sombras: [['#84913F', 6, 5]], largura: 3.4 });
    for (const [x, y] of [[-12, -8], [-3, -14], [6, -9], [-4, -4], [14, -6]]) e.linha([[x - 2, y], [x + 2, y - 0.6]], 4.2, { cor: '#F8CD48', entrada: 1, saida: 1, tremor: 0 });
  }),
  // o combustível à vista: mato seco espetado
  seco: planta(805, e => {
    e.forma(arestas([[-15, 2], [-20, -8], [-12, -7], [-14, -19], [-6, -12], [-2, -25], [3, -12], [11, -20], [10, -8], [19, -10], [15, 2], [0, 4]], 4), '#E3B95C', { sombras: [['#B98B35', 5, 5]], largura: 3, ...reto });
    e.linha([[-4, -9], [-1, 0]], 2); e.linha([[7, -10], [3, 0]], 2);
  }),
  // depois do fogo
  ardido: planta(806, e => {
    e.forma(arestas([[-4.6, 1], [-3, -20], [-9, -32], [-6, -34], [-0.6, -25], [3, -41], [6.4, -40], [4, -19], [5.6, 1]], 4), '#4A4240', { sombras: [['#2E2624', 3, 0]], largura: 2.6, ...reto, desvio: 0.4 });
  }),
  chama: planta(807, e => {
    e.forma([[-14, 1], [-18, -14], [-10, -26], [-9, -38], [-2, -30], [3, -52], [11, -34], [13, -26], [19, -30], [17, -13], [13, 1], [0, 4]], '#F58A3C', { sombras: [['#E04A3A', -5, -1]], largura: 3.5 });
    e.forma([[-6, 0], [-8, -9], [-3, -17], [1, -25], [6, -15], [8, -8], [6, 0], [0, 2]], '#FFD56A', { largura: 2.1, desvio: 0.7 });
  }),
};
// o chão de cada parcela
export const CHAO = { mato: '#E9D592', eucalipto: '#C4E2D5', pinhal: '#D3DF9F', autoctone: '#BBDB93', ardido: '#938A82', arde: '#E3A05C' };

/* ---------- parcelas ---------- */
// chega as arestas para dentro, para sobrar caminho entre vizinhas (os polígonos são convexos)
function encolher(pts, f) {
  const n = pts.length;
  const sinal = Math.sign(pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  const retas = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] - sinal * dy / l * f, p[1] + sinal * dx / l * f, dx / l, dy / l]; });
  return retas.map((r, i) => {
    const a = retas[(i + n - 1) % n], d = a[2] * r[3] - a[3] * r[2];
    if (Math.abs(d) < 1e-3) return [r[0], r[1]];
    const t = ((r[0] - a[0]) * r[3] - (r[1] - a[1]) * r[2]) / d;
    return [a[0] + a[2] * t, a[1] + a[3] * t];
  });
}
// cantos redondos e bordas que vagueiam, como quem marcou o terreno a passo
function campo(pts, raio, semente, folga) {
  const n = pts.length, volta = [], mao = ruido(semente);
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(raio, la * 0.45, lc * 0.45);
    const p = b.map((v, e) => v + (a[e] - v) / la * r), q = b.map((v, e) => v + (c[e] - v) / lc * r);
    for (let k = 0; k <= 5; k++) { const t = k / 5; volta.push(b.map((v, e) => (1 - t) ** 2 * p[e] + 2 * t * (1 - t) * v + t * t * q[e])); }
  }
  return arestas(volta, 9).map(([x, y], i) => [x + mao(i / 8) * folga, y + mao(i / 8 + 60) * folga]);
}
const dentroDe = pts => (x, y) => {
  let d = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; }
  return d;
};
function centroide(pts) {
  let a = 0, x = 0, y = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; });
  return [x / a / 3, y / a / 3];
}
// onde nasce cada planta: espalhadas a distâncias parecidas, dentro da parcela e sem tapar a etiqueta
function lugares(pts, semente, [cx, cy], [lw, lh], { perto, alto, raio }, outras = []) {
  const r = aleatorio(semente), dentro = dentroDe(pts), saida = [];
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), [x0, y0] = [Math.min(...xs), Math.min(...ys)], [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  for (let i = 0; i < 700; i++) {
    const x = x0 + r() * w, y = y0 + r() * h;
    if (!dentro(x - raio, y) || !dentro(x + raio, y) || !dentro(x, y - alto * 0.72)) continue;
    if (Math.abs(x - cx) < lw / 2 + raio * 0.6 && y > cy - lh / 2 - 3 && y - alto * 0.8 < cy + lh / 2) continue;
    if ([...saida, ...outras].some(([a, b]) => Math.hypot((x - a) / 1.12, (y - b) * 1.3) < perto)) continue;
    saida.push([Math.round(x), Math.round(y)]);
  }
  return saida.sort((a, b) => a[1] - b[1]);
}

const feitos = {};
/** O mapa inteiro, já desenhado: { alto, faixa, parcelas: [{ fundo, sombra, contorno, centro, plantas }], estrada } */
export function mapaDaEncosta(estreito = false) {
  return feitos[estreito] ??= fazer(estreito ? { k: 1.5, e: 1.3, t: 1.7, faixa: 70, etiqueta: [214, 112] } : { k: 1, e: 0.86, t: 1, faixa: 44, etiqueta: [128, 54] });
}
// k: altura do papel; e: tamanho das plantas; t: grossura da linha
function fazer({ k, e: escala, t, faixa, etiqueta }) {
  const H = ALTURA * k, grosso = 4.4 * t;
  const parcelas = POLIGONOS.map((poligono, i) => {
    const crus = poligono.slice(0, -1).map(([x, y]) => [x, y * k]);
    const dentro = encolher(crus, 6 + t), pts = campo(dentro, 30, 900 + i, 2.6), centro = centroide(dentro), miolo = encolher(crus, 13);
    const arvores = lugares(miolo, 40 + i, centro, etiqueta, { perto: 43 * escala, alto: 62 * escala, raio: 13 * escala });
    const secos = lugares(miolo, 70 + i, centro, etiqueta, { perto: 33 * escala, alto: 22 * escala, raio: 15 * escala }, arvores);
    return {
      centro,
      fundo: emD(pintura(pts, { ...reto, desvio: 1.4, vaguear: 0.6, passo: 9, semente: 60 + i })),
      sombra: desenho(830 + i, e => e.sombra(pts, 'rgba(35, 28, 24, .15)', 7, 10, undefined, reto)),
      contorno: desenho(840 + i, e => e.contorno(pts, grosso, { ...reto, passo: 8, tremor: 0.8 })),
      plantas: [...arvores.map((p, n) => ({ p, n, arvore: true })), ...secos.map((p, n) => ({ p, n, arvore: false }))].sort((a, b) => a.p[1] - b.p[1]),
    };
  });
  const estrada = desenho(850, e => {
    const [a, b] = [H + faixa * 0.06, H + faixa * 1.4];
    e.cor(arestas([[-20, a], [LARGURA / 2, a + 2], [LARGURA + 20, a - 1], [LARGURA + 20, b], [-20, b]], 14), '#6A6E73', { ...reto, desvio: 0 });
    e.cor(arestas([[-20, a], [LARGURA + 20, a], [LARGURA + 20, a + faixa * 0.17], [-20, a + faixa * 0.14]], 14), '#55595E', { ...reto, desvio: 0 });
    e.linha([[-10, a], [LARGURA / 2, a + 2], [LARGURA + 10, a - 1]], grosso * 1.1, { entrada: 2, saida: 2, passo: 10 });
    const l = 40 * t;
    for (let x = 16; x + l < LARGURA * (t > 1 ? 0.52 : 0.78); x += l * 1.75) e.linha([[x, H + faixa * 0.6], [x + l, H + faixa * 0.59]], 4.6 * t, { cor: '#F9F2E3', entrada: 3, saida: 5, passo: 6 });
  });
  return { alto: H + faixa, faixa, escala, parcelas, estrada };
}

/** Que planta fica em cada lugar, conforme o que lá cresce e o mato que se juntou (0 a 100). */
export function vegetacao(parcela, q, { ardida, arde, escala }) {
  return parcela.plantas.flatMap(({ p: [x, y], n, arvore }) => {
    const por = (nome, k = 1) => [{ nome, x, y, k: k * escala }];
    if (ardida) return arvore && n % 2 === 0 ? por('ardido') : [];
    if (!arvore) return q.comb > 50 || (q.comb > 25 && n % 3 === 0) ? por('seco') : [];
    const nova = !q.madura && q.tipo === 'eucalipto';
    const viva = q.tipo === 'mato' ? (q.comb > 25 || n % 3 === 0 ? por('mato', 1.08) : []) : por(q.tipo, nova ? 0.72 : 1);
    return arde && n % 3 === 1 ? [...viva, { nome: 'chama', x: x + 6 * escala, y: y + 3, k: escala * 1.12 }] : viva;
  });
}
