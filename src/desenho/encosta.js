/* O mapa da encosta (Floresta de produção): nove parcelas na ladeira, separadas por aceiros de
   terra clara, com a serra por trás e a estrada em baixo. Cada parcela é uma face lisa com um lado
   ao sol e outro à sombra, e o que lá cresce vai recortado por cima. As formas vêm dos polígonos de
   src/logica/encosta.js e não mudam; no telemóvel o papel é vez e meia mais alto e as plantas
   crescem, para caberem os nomes e os dedos. */
import { POLIGONOS, LARGURA, ALTURA } from '../logica/encosta.js';
import { aleatorio, ruido, reamostrar, curva, faca, facaAberta, oval, desenho, emD } from './recorte.js';
import { DIA } from './tintas.js';
import { pinheiro, eucalipto, carvalho, arbusto, erva, chama } from './coisas.js';
import { crista, encosta as ladeira } from '../cena/serra.js';
import { CEUS } from '../cena/ceu.js';

// tintas transparentes, impressas por cima da cor da parcela, seja ela qual for
const SOMBRA = 'rgba(18, 47, 55, .22)', FACE = 'rgba(18, 47, 55, .12)', RISCA = 'rgba(18, 47, 55, .1)', LUZ = 'rgba(255, 246, 214, .34)';
const TINTAS = { ...DIA, ...Object.fromEntries(CEUS[0].map((c, i) => [`ceu${i}`, c])), carvao: '#241F22', carvaoL: '#6B625C' };

/* ---------- plantas ---------- base em (0, 0), a crescer para cima */
const planta = (semente, r, receita) => desenho(e => { if (r) e.cor(faca(oval(r * 0.5, 1, r * 1.2, r * 0.3, 16), semente, 3, 8), SOMBRA); receita(e); }, TINTAS, semente);
export const PLANTAS = {
  eucalipto: planta(1, 13, e => eucalipto(e, 0, 0, 82, 5)),
  pinhal: planta(2, 15, e => pinheiro(e, 0, 0, 68, 4)),
  // carvalho, castanheiro ou medronheiro: baixo, largo e cerrado
  autoctone: planta(3, 20, e => carvalho(e, 0, 0, 58, 5)),
  mato: planta(4, 17, e => arbusto(e, 0, 0, 0.4, 4)),
  // o combustível à vista: mato seco espetado
  seco: planta(5, 13, e => erva(e, 0, 0, 0.68, 3, { n: 15, alta: 40 })),
  // depois do fogo ficam os troncos
  ardido: planta(6, 8, e => {
    e.cor([[-4.4, 1], [-3, -22], [-10, -34], [-7.6, -36], [-1, -27], [1.4, -46], [5, -45], [4, -24], [10, -33], [12, -31], [4.4, -18], [5.4, 1]], 'carvao');
    e.cor([[-4.4, 1], [-3, -22], [-10, -34], [-7.6, -36], [-1, -27], [-1.4, 1]], 'carvaoL');
  }),
  chama: planta(7, 0, e => e.grupo('chamas', () => chama(e, 0, 0, 56, 16, 5, 3))),
};
// o chão de cada parcela
export const CHAO = { mato: '#D2BF70', eucalipto: '#B9C8A4', pinhal: '#A9B26C', autoctone: '#93B374', ardido: '#6F6660', arde: '#DE7A3B' };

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
// cantos cortados e bordas que vagueiam, como quem marcou o terreno a passo
function campo(pts, raio, semente, folga) {
  const n = pts.length, volta = [], mao = ruido(semente);
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(raio, la * 0.45, lc * 0.45);
    volta.push(b.map((v, e) => v + (a[e] - v) / la * r), b.map((v, e) => v + (c[e] - v) / lc * r));
  }
  return reamostrar([...volta, volta[0]], 9).slice(0, -1).map(([x, y], i) => [x + mao(i / 8) * folga, y + mao(i / 8 + 60) * folga]);
}
// o lado à sombra: a parte da forma para lá de uma linha que desce aos bicos
function face(pts, [px, py], angulo, semente, bico) {
  const n = pts.length, [nx, ny] = [Math.cos(angulo), Math.sin(angulo)], lado = p => (p[0] - px) * nx + (p[1] - py) * ny;
  const i0 = pts.findIndex((p, i) => lado(p) <= 0 && lado(pts[(i + 1) % n]) > 0);
  if (i0 < 0) return null;
  const corte = (a, b) => { const t = lado(a) / (lado(a) - lado(b)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const p = [corte(pts[i0], pts[(i0 + 1) % n])];
  let i = (i0 + 1) % n;
  while (lado(pts[i]) > 0) { p.push(pts[i]); i = (i + 1) % n; }
  p.push(corte(pts[(i + n - 1) % n], pts[i]));
  const [a, b] = [p.at(-1), p[0]], r = aleatorio(semente), k = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24));
  for (let j = 1; j < k; j++) { const t = (j + (r() - 0.5) * 0.5) / k, z = (j % 2 ? 1 : -0.6) * bico * (0.4 + r()); p.push([a[0] + (b[0] - a[0]) * t + nx * z, a[1] + (b[1] - a[1]) * t + ny * z]); }
  return p;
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
/** O mapa inteiro, já desenhado. O papel vai de y = -cimo (a serra) a y = alto (a estrada):
    { alto, cimo, faixa, escala, fundo, parcelas: [{ forma, borda, relevo, centro, plantas }], estrada } */
export function mapaDaEncosta(estreito = false) {
  return feitos[estreito] ??= fazer(estreito ? { k: 1.5, e: 1.3, t: 1.7, cimo: 130, faixa: 78, etiqueta: [214, 112] } : { k: 1, e: 0.86, t: 1, cimo: 92, faixa: 46, etiqueta: [128, 54] });
}
// k: altura do papel; e: tamanho das plantas; t: largura dos caminhos
function fazer({ k, e: escala, t, cimo, faixa, etiqueta }) {
  const H = ALTURA * k;
  const fundo = desenho(e => {
    e.caixa(-20, -cimo - 10, LARGURA + 20, 30, 'ceu0');
    [0.16, 0.34, 0.5].forEach((f, i) => { const n = ruido(i * 9 + 4); e.cor([...facaAberta(Array.from({ length: 72 }, (_, j) => [j * 14 - 30, -cimo * (1 - f) + n(j / 15) * 8 + n(j / 5 + 9) * 2]), i + 1, 16, 54), [LARGURA + 40, 40], [-40, 40]], `ceu${i + 1}`); });
    const z = cimo / 92, P = [[-40, -40], [40, -46], [110, -58], [160, -52], [230, -40], [330, -44], [430, -52], [520, -66], [580, -74], [640, -68], [720, -52], [800, -46], [860, -54], [940, -48]].map(([x, y]) => [x, y * z]);
    ladeira(e, crista(P, 3, 40, 5), 0, [[-20, 34, 0.3], [44, 30, 0.3], [112, 48, 0.5], [170, 34, 0.4], [250, 40, 0.3], [340, 36, 0.3], [430, 44, 0.4], [520, 44, 0.4], [584, 66, 0.5], [660, 52, 0.4], [736, 40, 0.3], [806, 34, 0.3], [862, 50, 0.5]], ['serraL', 'serraS', 'serraF'], 12);
    ladeira(e, crista([[-40, -26], [70, -34], [190, -26], [320, -37], [470, -34], [600, -40], [740, -29], [850, -36], [940, -28]].map(([x, y]) => [x, y * z]), 3, 60, 11), 10, [[-20, 50, 0.6], [74, 60, 0.7], [180, 40, 0.5], [322, 66, 0.7], [450, 50, 0.6], [604, 74, 0.7], [720, 44, 0.5], [854, 60, 0.7]], ['monteL', 'monteS', 'monteF'], 44);
    // a ladeira, da cor dos aceiros
    e.cor([...facaAberta(curva([[-20, -5], [170, -12], [450, -18], [720, -12], [920, -4]], { por: 10 }), 5, 18, 52), [LARGURA + 20, H + faixa], [-20, H + faixa]], 'estrada');
  }, TINTAS, 860);
  const parcelas = POLIGONOS.map((poligono, i) => {
    const crus = poligono.slice(0, -1).map(([x, y]) => [x, y * k]), r = aleatorio(500 + i);
    const dentro = encolher(crus, 6.4 * t), pts = faca(campo(dentro, 24 * t, 900 + i, 2.4), 60 + i, 12, 30), centro = centroide(dentro), miolo = encolher(crus, 13);
    const arvores = lugares(miolo, 40 + i, centro, etiqueta, { perto: 43 * escala, alto: 62 * escala, raio: 13 * escala });
    const secos = lugares(miolo, 70 + i, centro, etiqueta, { perto: 33 * escala, alto: 22 * escala, raio: 15 * escala }, arvores);
    const eDentro = dentroDe(encolher(crus, 11 * t));
    return {
      centro,
      forma: emD(pts),
      borda: emD(pts.map(([x, y]) => [x + 2.4 * t, y + 4 * t])),
      relevo: desenho(e => {
        const s = face(pts, [centro[0] + (r() * 40 - 6), centro[1] + (r() * 20 - 4)], 0.25 + r() * 0.5, 80 + i, 9 * t); if (s) e.cor(s, FACE);
        // farripas de luz e de sombra, ao correr da ladeira
        for (let n = 0, m = 0; n < 60 && m < 9; n++) {
          const x = centro[0] + (r() - 0.5) * 330, y = centro[1] + (r() - 0.5) * 230 * k, l = (30 + r() * 46) * t, z = (2.6 + r() * 2.4) * t;
          if (!eDentro(x, y) || !eDentro(x + l, y - 3)) continue;
          e.cor([[x, y], [x + l * 0.3, y - z * 0.5], [x + l, y - z * 0.2 - 3], [x + l * 0.55, y + z * 0.6], [x + l * 0.16, y + z]], m++ % 3 ? RISCA : LUZ);
        }
      }, {}, 830 + i),
      plantas: [...arvores.map((p, n) => ({ p, n, arvore: true })), ...secos.map((p, n) => ({ p, n, arvore: false }))].sort((a, b) => a.p[1] - b.p[1]),
    };
  });
  const estrada = desenho(e => {
    const a = H + faixa * 0.06, fim = H + faixa + 10, linha = (d, s) => facaAberta([[-20, a + d], [LARGURA * 0.3, a + d + 2], [LARGURA * 0.7, a + d - 1.6], [LARGURA + 20, a + d + 1]], s, 30, 76);
    e.cor([...linha(0, 7), [LARGURA + 20, fim], [-20, fim]], 'berma'); e.cor([...linha(faixa * 0.15, 9), [LARGURA + 20, fim], [-20, fim]], 'asfaltoS');
    const l = 40 * t;
    for (let x = 16; x + l < LARGURA * (t > 1 ? 0.5 : 0.76); x += l * 1.75) e.cor([[x, H + faixa * 0.6], [x + l, H + faixa * 0.585], [x + l, H + faixa * 0.585 + 4.4 * t], [x, H + faixa * 0.6 + 4.4 * t]], 'sinalL');
  }, TINTAS, 850);
  return { alto: H + faixa, cimo, faixa, escala, fundo, parcelas, estrada };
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
