/* O que há na cabine: as janelas para a noite, o parapeito e as coisas do vigia pousadas nele. */
import { arestas, elipse, retangulo, traco, pintura, emD } from './tinta.js';
import { desenho, TINTA } from './svg.js';

const reto = { suave: false };

/** Brilho de quatro pontas, com os lados a encolher para dentro. */
export function brilhoDe4(x, y, r, inc = 0) {
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * 90 - 90 + inc) * Math.PI / 180, b = a + Math.PI / 4, l = i % 2 ? r * 0.78 : r;
    pts.push([x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.cos(b) * r * 0.27, y + Math.sin(b) * r * 0.27]);
  }
  return arestas(pts, 3);
}

/* ---------- a noite lá fora ----------
   Uma só paisagem com 1440 de largo, cortada em quatro janelas de 330 x 130. */
const NOITE = { longe: ['#46689A', '#36557F'], perto: ['#2F5F5C', '#234A4A'], fumo: ['#75799A', '#5C6186'], estrela: '#FFE9A8', lua: ['#F9EBC0', '#DDBF7A'] };
const LARG = 330, PASSO = 366;
const picos = [[-40, 84], [40, 62], [96, 74], [170, 48], [236, 66], [310, 52], [380, 80], [470, 58], [540, 70], [640, 38], [700, 56], [760, 48], [850, 76], [930, 60], [1010, 72], [1090, 50], [1170, 70], [1260, 44], [1340, 60], [1420, 54], [1520, 76]];
const encostas = [[-40, 104], [60, 96], [150, 108], [260, 98], [380, 110], [500, 94], [610, 106], [720, 98], [840, 110], [960, 94], [1080, 106], [1200, 96], [1330, 108], [1520, 98]];
const alturaEm = (linha, x) => {
  for (let i = 1; i < linha.length; i++) if (x <= linha[i][0]) { const [a, b] = [linha[i - 1], linha[i]], t = (x - a[0]) / (b[0] - a[0]), u = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * u; }
  return linha[linha.length - 1][1];
};
const troco = (linha, x0, fundo) => {
  const cima = Array.from({ length: 27 }, (_, i) => { const x = x0 - 30 + i * 15; return [x - x0, alturaEm(linha, x)]; });
  return { cima, area: [[-30, fundo], ...cima, [360, fundo]] };
};

function janela(i, extra) {
  const x0 = i * PASSO;
  return desenho(200 + i, e => {
    const ESTRELAS = [[[214, 24, 8], [286, 40, 5.5]], [[70, 30, 7], [150, 16, 5], [262, 34, 8.5]], [[60, 18, 6], [128, 36, 8], [296, 22, 6]], [[52, 34, 7.5], [150, 18, 5.5], [308, 46, 6]]][i];
    for (const [x, y, r] of ESTRELAS) e.forma(brilhoDe4(x, y, r), NOITE.estrela, { largura: 1.8, desvio: 0.5, ...reto });
    for (const [x, y] of [[20 + i * 9, 14], [108 - i * 7, 48], [184 + i * 6, 40], [244, 12 + i * 3], [318 - i * 5, 16]]) e.ponto(x, y, 1.7, '#DCE6F2');
    extra?.antes?.(e);
    const longe = troco(picos, x0, 150);
    e.sombra(longe.area, NOITE.longe[1], 0, -9, e.cor(longe.area, NOITE.longe[0], reto), reto);
    e.linha(longe.cima, 3, { entrada: 2, saida: 2, passo: 6 });
    extra?.meio?.(e, x => alturaEm(picos, x0 + x));
    const perto = troco(encostas, x0, 160);
    e.sombra(perto.area, NOITE.perto[1], 0, -8, e.cor(perto.area, NOITE.perto[0], reto), reto);
    e.linha(perto.cima, 3.6, { entrada: 2, saida: 2, passo: 7 });
    // copas gordas, só duas ou três por janela
    for (const [x, k] of [[[52, 1], [84, 0.75]], [[250, 1], [218, 0.7]], [[96, 0.8], [292, 1]], [[208, 1.05], [240, 0.7]]][i]) {
      const y = alturaEm(encostas, x0 + x) + 6;
      e.forma([[x - 17 * k, y], [x - 12 * k, y - 16 * k], [x - 5 * k, y - 27 * k], [x, y - 36 * k], [x + 6 * k, y - 26 * k], [x + 13 * k, y - 15 * k], [x + 18 * k, y]], '#25504F', { sombras: [['#1B3C40', 5, 2]], largura: 3 });
    }
  });
}

// o incêndio ao longe: uma linha baixa de lume na cumeada e o fumo a contar o resto
const fogo = {
  antes: e => {
    e.forma([[92, 78], [84, 58], [96, 44], [90, 26], [104, 10], [104, -14], [148, -14], [150, 6], [136, 20], [142, 38], [128, 50], [132, 66], [122, 80]], NOITE.fumo[0], { sombras: [[NOITE.fumo[1], 9, 2]], largura: 2.6 });
    e.linha([[104, 60], [112, 52], [120, 56]], 2, { cor: '#4A5078' }); e.linha([[112, 30], [122, 24], [130, 28]], 2, { cor: '#4A5078' });
  },
  meio: (e, y) => {
    for (const [x, h] of [[70, 7], [80, 11], [91, 9], [101, 14], [112, 10], [122, 8], [133, 5]]) {
      const b = y(x) + 2;
      e.cor([[x - 6, b], [x - 4, b - h * 0.5], [x + 1, b - h], [x + 4, b - h * 0.45], [x + 6, b]], '#F58A3C', { desvio: 0.4, vaguear: 0.3 });
      if (h > 8) e.cor([[x - 2.6, b], [x, b - h * 0.5], [x + 2.8, b]], '#FFD56A', { desvio: 0.2, vaguear: 0.2 });
    }
    e.linha(Array.from({ length: 9 }, (_, k) => [62 + k * 10, y(62 + k * 10) + 3.4]), 2.6, { entrada: 6, saida: 10 });
  },
};
const lua = {
  antes: e => {
    const cheia = elipse(236, 34, 21, 21, { n: 26 });
    e.forma(cheia, NOITE.lua[0], { sombras: [[NOITE.lua[1], 7, 6]], largura: 3.2 });
    for (const [x, y, r] of [[229, 28, 3.6], [240, 41, 2.6], [243, 26, 2]]) e.linha(elipse(x, y, r, r * 0.86, { n: 10, de: 20, ate: 320 }), 1.6);
  },
};
// Diário da Época: as cinzas mal apagadas de julho deixam dois fios de fumo do lado das merendas
export const FUMO_SUSTO = desenho(240, e => {
  e.forma([[136, 92], [130, 76], [142, 60], [134, 44], [146, 28], [142, 10], [156, -10], [172, -8], [162, 10], [168, 28], [156, 46], [164, 62], [154, 78], [156, 92]], NOITE.fumo[0], { sombras: [[NOITE.fumo[1], 7, 2]], largura: 2.6 });
  e.forma([[188, 94], [184, 80], [194, 66], [188, 54], [198, 44], [206, 52], [202, 66], [208, 80], [202, 94]], NOITE.fumo[0], { sombras: [[NOITE.fumo[1], 5, 1]], largura: 2.4 });
});
export const JANELAS = [janela(0, fogo), janela(1), janela(2), janela(3, lua)];
export const JANELA_LARGA = LARG;

/* ---------- o parapeito ---------- */
export const BINOCULOS = desenho(251, e => {
  e.riscos(-30, 36, 1, { altura: 6 });
  for (const s of [-1, 1]) {
    e.forma(arestas([[s * 15 - 7, -46], [s * 15 + 7, -46], [s * 16 + 13, -6], [s * 16 - 13, -6]], 3), '#C98B4E', { sombras: [['#9A6430', 6, 0]], largura: 3.6, ...reto });
    e.forma(retangulo(s * 16 - 15, -10, s * 16 + 15, 0, 3), '#4A4240', { largura: 3.2, ...reto });
    e.forma(retangulo(s * 15 - 9, -56, s * 15 + 9, -45, 3), '#4A4240', { largura: 3.2, ...reto });
    e.brilho([[s * 15 - 6, -36], [s * 16 - 8, -18]], 3.4);
  }
  e.forma(retangulo(-7, -36, 7, -22, 3), '#D9AE72', { sombras: [['#B67F47', 0, 4]], largura: 3, ...reto });
  e.linha([[-24, -50], [-44, -40], [-50, -14], [-40, -1], [-28, 1]], 3.4, { entrada: 4, saida: 6 });
});
export const CANECA = desenho(252, e => {
  e.riscos(-18, 26, 1, { altura: 6 });
  e.linha([[15, -28], [28, -27], [29, -14], [15, -10]], 6.4); e.linha([[16, -26], [25.6, -25], [26, -15.6], [16, -12]], 2.4, { cor: '#FBF6EC' });
  e.forma(retangulo(-18, -36, 17, 0, [2, 2, 7, 7]), '#FBF6EC', { sombras: [['#D9D3CB', 7, 2]], largura: 3.8, ...reto });
  e.cor(retangulo(-17, -37, 16, -31, 2), '#5E9DBB', { ...reto, desvio: 0.6 }); e.linha([[-18, -31], [0, -30], [17, -31]], 2.2);
  for (const [x, l] of [[-8, 1], [5, -1]]) e.linha([[x, -44], [x + 4 * l, -50], [x - 3 * l, -57], [x + 3 * l, -66]], 2.4, { cor: '#F9F2E3', entrada: 6, saida: 14 });
});

/* ---------- molduras das janelas, em 9 partes ---------- */
const cam = (d, cor, extra = '') => `<path d='${d}' fill='${cor}'${extra}/>`;
export function caixilho() {
  const L = 200, m = 6, b = 15;
  const fora = retangulo(m, m, L - m, L - m, 7, 6), dentro = retangulo(m + b, m + b, L - m - b, L - m - b, 3, 6);
  const anel = emD(pintura(fora, { desvio: 0, vaguear: 0.4, ...reto })) + emD(pintura(dentro, { desvio: 0, vaguear: 0.4, ...reto }));
  let d = cam(anel, '#F8F0E1', ` fill-rule='evenodd'`);
  // sombra dura: em baixo e à direita da madeira, e a da travessa de cima sobre o vidro
  d += cam(emD(arestas([[L - m - 5, m + 6], [L - m, m + 6], [L - m, L - m], [m + 6, L - m], [m + 6, L - m - 5], [L - m - 5, L - m - 5]], 8)), '#DCCDB4');
  d += cam(emD(traco(dentro, { largura: 3.2, fechada: true, ...reto, peso: -0.25, tremor: 0.6, semente: 5 })), TINTA);
  d += cam(emD(traco(fora, { largura: 4.6, fechada: true, ...reto, peso: 0.4, tremor: 0.7, semente: 9 })), TINTA);
  return [L, L, d];
}
// a travessa do meio, ao alto
export function montante() {
  const p = desenho(262, e => {
    e.cor(retangulo(5, -4, 19, 144, 0), '#F8F0E1', { ...reto, desvio: 0 });
    e.cor(retangulo(14.6, -4, 19, 144, 0), '#DCCDB4', { ...reto, desvio: 0 });
    e.linha([[5, -4], [4.6, 60], [5.2, 144]], 3, { entrada: 1, saida: 1 }); e.linha([[19, -4], [19.4, 70], [18.8, 144]], 3.8, { entrada: 1, saida: 1 });
  });
  return [24, 140, p.map(q => cam(q.d, q.cor)).join('')];
}
export function parapeito() {
  const p = desenho(263, e => {
    e.cor(retangulo(-10, 4, 1450, 15, 0), '#F5DFB2', { ...reto, desvio: 0, passo: 40 });
    e.cor(retangulo(-10, 14, 1450, 27, 0), '#D9AE72', { ...reto, desvio: 0, passo: 40 });
    e.cor(retangulo(-10, 28, 1450, 36, 0), '#D9B679', { ...reto, desvio: 0, passo: 40 });
    const l = (y, w, s) => e.linha([[-10, y], [300, y + s], [760, y - s], [1100, y + s * 0.6], [1450, y]], w, { entrada: 1, saida: 1, passo: 14, tremor: 0.8 });
    l(4, 4, 0.5); l(14.6, 2.6, -0.5); l(27.4, 5.4, 0.6);
    for (const [a, b, y] of [[90, 250, 20], [520, 610, 22], [860, 1080, 20], [1290, 1370, 22]]) e.linha([[a, y], [b, y + 1]], 2, { cor: '#B67F47', entrada: 14, saida: 30 });
  });
  return [1440, 36, p.map(q => cam(q.d, q.cor)).join('')];
}
