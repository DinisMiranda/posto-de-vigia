/* O mapa do parque, em cartão recortado: a serra ao fundo e, a descer, quatro terraços cada vez
   mais secos, com a ribeira, a estrada e o trilho a atravessá-los. Imprime-se de uma vez; as zonas
   (marcos.js) ficam por cima, nas posições de logica/regras.js. Medidas: 1000 x 680. No telemóvel o
   papel é mais alto: da serra para baixo as distâncias esticam, mas as formas não. */
import { aleatorio, ruido, entre, limitar, curva, faca, facaAberta, oval, reamostrar, gravar, imprimir } from './recorte.js';
import { DIA, prova } from './tintas.js';
import { copa, folhosa, erva, penedo, giesta } from './natureza.js';
import { crista, alturaEm, cheio, encosta } from '../cena/serra.js';
import { torreTras, torreFrente, TORRE_X, CHAO } from '../cena/torre.js';
import { rebanho } from '../cena/vida.js';
import { CEUS } from '../cena/ceu.js';
import { ZONAS } from '../logica/regras.js';

export const W = 1000, H = 680, H_ALTO = 1000;
export const POSTO = { x: 470, y: 156 }, ENCOSTA = { x: 806, y: 462 };
/** Onde fica no papel alto um ponto do papel largo. Até à linha da serra não muda nada. */
export const esticar = y => (y <= 190 ? y : 190 + (y - 190) * 1.5);

const TINTAS = {
  ...DIA,
  t1: '#A9B377', t1S: '#7E9A66', t1F: '#6C8B60', t2: '#C2B968', t2S: '#A2A257', t2F: '#8D9350', t3: '#D2B659', t3S: '#B69A47', t3F: '#A48A40', t4: '#DDAE4B', t4S: '#C0903B', t4F: '#AC7F34',
  folha1: '#6E9F6B', folha1L: '#A3BC78', folha2: '#4F8262', folha2L: '#8FA978', rio: '#4F8D92', rioL: '#8DB8A9', rioS: '#3E7880', margem: '#8C8246',
  ceu0: CEUS[0][0], ceu1: CEUS[0][1], ceu2: CEUS[0][2], ceu3: CEUS[0][3],
};
const PROVA = prova(TINTAS, '#7C9285', '#EDE6CB', 7);

const RIO = [[352, 190], [378, 206], [410, 226], [426, 256], [424, 288], [408, 330], [414, 378], [396, 424], [360, 462], [350, 506], [368, 552], [352, 604], [318, 646], [306, 700], [326, 752], [322, 810]];
const ESTRADA = [[1040, 636], [930, 642], [850, 622], [762, 616], [694, 588], [664, 536], [656, 488], [622, 456], [566, 424], [536, 372], [548, 322], [552, 280], [528, 246], [500, 222], [484, 196], [478, 166]];
const TRILHO = [[300, 352], [282, 382], [294, 412], [264, 440], [222, 456], [196, 486], [186, 548], [150, 588], [96, 610], [44, 650], [-10, 664]];
const PASSADICO = [[340, 324], [396, 316], [440, 318], [492, 330], [540, 336]], DESVIO = [[728, 244], [690, 262], [640, 268], [596, 284], [556, 296]];
const TERRACOS = [
  { linha: [[-40, 184], [60, 174], [170, 168], [270, 158], [360, 162], [430, 156], [470, 152], [512, 156], [570, 170], [690, 176], [800, 182], [900, 174], [1040, 186]], tintas: ['t1', 't1S', 't1F'], passo: 128, larga: 62, base: 300 },
  { linha: [[-40, 276], [60, 250], [160, 238], [250, 246], [330, 268], [430, 286], [520, 268], [620, 250], [720, 268], [830, 292], [930, 280], [1040, 266]], tintas: ['t2', 't2S', 't2F'], passo: 176, larga: 74, base: 450 },
  { linha: [[-40, 446], [60, 416], [160, 404], [260, 428], [350, 452], [440, 424], [540, 366], [640, 350], [740, 372], [850, 402], [950, 388], [1040, 372]], tintas: ['t3', 't3S', 't3F'], passo: 190, larga: 86, base: 640 },
  { linha: [[-40, 626], [60, 612], [150, 626], [260, 644], [360, 650], [460, 612], [560, 566], [660, 526], [760, 512], [860, 522], [960, 506], [1040, 492]], tintas: ['t4', 't4S', 't4F'], passo: 210, larga: 92, base: 720 },
];

const distanciaA = P => (x, y) => { let m = 1e9; for (const [a, b] of P) m = Math.min(m, (a - x) ** 2 + (b - y) ** 2); return Math.sqrt(m); };

function paisagem(e, alto, mosaico) {
  const Y = alto ? esticar : y => y, em = pts => pts.map(([x, y]) => [x, Y(y)]), fundo = alto ? 1010 : 690, k = alto ? 1.12 : 1;
  const linha = (pts, passo = 6) => reamostrar(curva(em(pts), { por: 8 }), passo);
  const rio = linha(RIO), estrada = linha(ESTRADA), trilho = linha(TRILHO), passadico = linha(PASSADICO), desvio = linha(DESVIO);
  const largRio = t => 9 + t * 34, largEstrada = t => 34 - t * 25;

  /* céu às faixas, sol e serra */
  e.caixa(-10, -10, W + 10, 210, 'ceu0');
  for (const [i, y] of [[1, 24], [2, 54], [3, 82]]) { const n = ruido(i * 9); e.cor([...facaAberta(Array.from({ length: 90 }, (_, j) => [j * 12 - 30, y + n(j / 15) * 13 + n(j / 5 + 9) * 3]), i, 16, 52), [W + 30, 230], [-30, 230]], `ceu${i}`); }
  e.cor(faca(oval(132, 60, 33, 33, 30), 3, 7, 12), 'sol');
  const S = crista([[-40, 122], [30, 108], [96, 96], [150, 108], [206, 92], [240, 60], [258, 44], [276, 52], [292, 84], [350, 98], [420, 104], [500, 96], [560, 84], [628, 60], [690, 42], [748, 48], [806, 74], [870, 68], [930, 54], [980, 78], [1040, 92]], 4, 40, 5);
  encosta(e, S, 176, [[-20, 40, 0.4], [40, 52, 0.5], [104, 46, 0.4], [206, 26, 0.3], [260, 56, 0.6], [330, 34, 0.3], [410, 44, 0.4], [500, 44, 0.3], [566, 50, 0.5], [630, 58, 0.45], [694, 70, 0.5], [752, 52, 0.5], [812, 34, 0.3], [872, 44, 0.4], [932, 60, 0.6], [990, 40, 0.4]], ['serraL', 'serraS', 'serraF'], 12);
  const s = alturaEm(S);
  for (const [x, t] of [[694, 7], [713, 6]]) { const y = s(x); e.caixa(x - t * 0.7, y - 3, x + t * 0.7, y + 5, 'serraS'); e.cor(faca(oval(x, y - t * 0.7, t, t, 18), 2, 2, 4), 'cupula'); e.cor([[x + t * 0.2, y - t * 1.6], [x + t, y - t * 0.8], [x + t * 0.7, y], [x + t * 0.1, y]], 'cupulaS'); }
  const M = crista([[-40, 158], [60, 138], [150, 150], [240, 132], [330, 146], [420, 140], [520, 142], [600, 134], [700, 150], [790, 138], [880, 152], [960, 134], [1040, 148]], 4, 60, 11);
  encosta(e, M, 206, [[-10, 60, 0.6], [64, 74, 0.7], [160, 50, 0.6], [244, 76, 0.7], [336, 50, 0.6], [424, 40, 0.5], [526, 60, 0.7], [606, 74, 0.7], [708, 48, 0.5], [796, 72, 0.7], [886, 50, 0.6], [964, 70, 0.7]], ['monteL', 'monteS', 'monteF'], 44);

  /* os terraços */
  const alturas = [];
  TERRACOS.forEach(({ linha: L, tintas, passo, larga, base }, i) => {
    const P = crista(em(L), 3, 70, 20 + i), q = aleatorio(70 + i), d = [];
    for (let x = -30 + q() * 60; x < W; x += passo * (0.7 + q() * 0.6)) d.push([Math.round(x), larga * (0.6 + q() * 0.7), 0.9 + q() * 0.7]);
    encosta(e, P, Math.min(fundo, Y(base)), d, tintas, 90 + i); alturas.push(alturaEm(P));
    if (i === 3) e.cor(cheio(P.map(([x, y]) => [x, y + 260]), fundo + 300), tintas[0]);
  });

  /* o que não pode levar árvores por cima: caminhos, água, clareiras, nomes */
  const dR = distanciaA(rio), dE = distanciaA(estrada), dT = distanciaA([...trilho, ...passadico, ...desvio]);
  const reservas = [...ZONAS.map(z => [z.mapa.x, Y(z.mapa.y) + 10, 112 * k, 76 * k]), ...ZONAS.map(z => [z.mapa.x, Y(z.mapa.y) + 66 * k, 100, 24]), [POSTO.x, POSTO.y, 50, 30], [ENCOSTA.x, Y(ENCOSTA.y), 116, 54], [310, 184, 96, 24], [540, Y(536), 120, 46]];
  // os nomes escritos no mapa: nenhuma árvore os pode tocar, nem com a ponta
  const nomes = alto ? [[388, 756, 608, 880]] : [[380, 574, 494, 630], [498, 160, 640, 188]];
  const livre = (x, y, h) => !nomes.some(([a, b, c, d]) => x + h * 0.24 > a && x - h * 0.24 < c && y > b && y - h < d) && dR(x, y) > 14 + (y / fundo) * 18 && dE(x, y - 4) > 12 + (y / fundo) * 16 && dT(x, y) > 11 && dE(x, y - h * 0.4) > 13 && dT(x, y - h * 0.4) > 9 && !reservas.some(([a, b, rx, ry]) => ((x - a) / rx) ** 2 + ((y - h * 0.35 - b) / ry) ** 2 < 1);

  /* água, caminhos e a ponte */
  const via = (P, larg, tinta, lado, desl = 0) => { if (lado) e.fita(P.map(([x, y]) => [x + 1.6, y + desl]), t => larg(t) + 1, lado); e.fita(P, larg, tinta); };
  via(rio, largRio, 'rio', 'rioS', 3);
  { const q = aleatorio(5); for (let i = 6, l = 1; i < rio.length - 8; i += 7 + Math.round(q() * 7), l = -l) { const n = 5 + Math.round(q() * 7), t = i / rio.length, troco = rio.slice(i, i + n), d = l * largRio(t) * (0.14 + q() * 0.2); e.fita(troco.map(([x, y]) => [x + d, y]), u => (1.4 + t * 3.4) * Math.sin(Math.PI * (0.08 + u * 0.88)), 'rioL'); } }
  e.cor(faca([[236, 188], [252, 175], [286, 168], [330, 168], [366, 174], [388, 186], [372, 198], [332, 202], [290, 204], [252, 201]], 4, 8, 20), 'rioS'); e.cor(faca([[242, 190], [256, 179], [288, 173], [330, 173], [362, 178], [380, 187], [366, 197], [332, 200], [290, 202], [256, 199]], 5, 8, 20), 'rio');
  for (const [x, y, l] of [[286, 181, 24], [330, 186, 30], [298, 193, 34], [352, 192, 14]]) e.cor([[x - l, y], [x - l * 0.2, y - 1.8], [x + l, y + 0.4], [x, y + 1.8]], 'rioL');
  via(estrada, largEstrada, 'estrada', 'sombraC', 2.6);
  // os passos do trilho: marcas a tinta de telha, como as que os trilhos têm nas pedras
  const passos = (P, cheia, vazia, g) => { const a = Math.round(cheia / 6), b = Math.round(vazia / 6); for (let i = 2; i + a < P.length; i += a + b) e.fita(P.slice(i, i + a + 1), g, 'telhaS'); };
  passos(trilho, 13, 11, alto ? 5.4 : 4.6); passos(desvio, 12, 10, 4); passos(passadico.filter(([x]) => x < 392 || x > 440), 12, 10, 4);
  { const y = Y(316); e.cor([[386, y - 3], [440, y - 1], [441, y + 11], [385, y + 9]], 'madeiraS'); e.cor([[386, y - 6], [440, y - 4], [441, y + 6], [385, y + 4]], 'madeiraL'); for (const x of [396, 407, 418, 429]) e.cor([[x, y - 5], [x + 1.6, y - 5], [x + 1.6, y + 5], [x, y + 5]], 'madeira'); for (const d of [-9, 3]) { e.barra([384, y + d - 2], [442, y + d], 2, 'madeira'); for (const x of [387, 413, 439]) e.barra([x, y + d - 2], [x, y + d + 6], 2, 'madeiraS'); } }

  /* ervas secas */
  { const q = aleatorio(31); for (let i = 0; i < (alto ? 260 : 190); i++) { const x = q() * W, y = Y(206) + q() ** 0.8 * (fundo - Y(206)), h = 4 + (y / fundo) * 7; let t = 0; while (t < 3 && y > alturas[t + 1](x) + 4) t++; if (y > alturas[t](x) + 10 && livre(x, y, 4)) erva(e, x, y, h, q() > 0.35 ? `t${t + 1}S` : `t${t + 1}F`); } }

  /* a mata: cinturas de pinheiros nas dobras e folhosas junto à água, de trás para a frente */
  const arvores = [], q = aleatorio(63), n = ruido(8);
  const mancha = (x, y, rx, ry, quantas, tipo) => { for (let i = 0; i < quantas; i++) { const a = q() * Math.PI * 2, r = Math.sqrt(q()); arvores.push([x + Math.cos(a) * rx * r, Y(y) + Math.sin(a) * ry * r * k, tipo, q()]); } };
  // sobre a linha de cada terraço, com falhas
  [1, 2, 3].forEach(i => { for (let x = -10; x < W + 10; x += (i === 1 ? 13 : i === 2 ? 17 : 21) * (0.6 + q() * 0.8)) if (n(x / 60 + i * 20) > -0.12) arvores.push([x, alturas[i](x) - 2 - q() * 10, 'p', q()]); });
  for (const m of [[60, 318, 74, 30, 26, 'p'], [150, 214, 90, 14, 22, 'p'], [628, 212, 46, 16, 12, 'p'], [900, 232, 90, 20, 26, 'p'], [936, 372, 74, 34, 30, 'p'], [46, 540, 56, 46, 24, 'p'], [474, 404, 42, 26, 11, 'f'], [300, 552, 40, 40, 12, 'f'], [470, 250, 34, 16, 9, 'f'], [250, 470, 40, 16, 8, 'f'], [566, 636, 76, 24, 24, 'p'], [440, 664, 44, 18, 10, 'f'], [946, 556, 60, 24, 18, 'p'], [700, 356, 60, 14, 12, 'f'], [180, 382, 60, 14, 9, 'f'], [960, 470, 50, 24, 12, 'p']]) mancha(...m);
  const postas = arvores.map(([x, y, tipo, v]) => { const f = limitar((y - 170) / (fundo - 170), 0, 1); return { x, y, tipo, v, h: entre(20, 60, f) * k * (0.72 + v * 0.5) }; }).filter(a => a.y < fundo + 26 && livre(a.x, a.y, a.h)).sort((a, b) => a.y - b.y);
  const bicho = [456, Y(524)]; let posto = false;
  for (const { x, y, tipo, v, h } of postas) {
    if (!posto && y > bicho[1]) { posto = true; e.em(bicho[0], bicho[1], { escala: alto ? 0.95 : 0.8 }, rebanho); }
    const s1 = (x * 7 + y) | 0;
    if (tipo === 'f') folhosa(e, x, y, h * 0.95, s1, v > 0.5 ? { cor: 'folha1', luz: 'folha1L' } : { cor: 'folha2', luz: 'folha2L' });
    else copa(e, x, y, h, s1, v > 0.72 ? { cor: 'mataF', luz: 'mata' } : { cor: 'mata', luz: 'mataL' });
  }

  /* a faixa de folhosas da Meia Encosta, plantada em linhas */
  if (mosaico) { const y0 = Y(ENCOSTA.y); for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) folhosa(e, ENCOSTA.x - 78 + j * 25 + i * 9, y0 - 20 + i * 19, (26 + i * 3) * k, i * 9 + j, j % 2 ? { cor: 'folha1', luz: 'folha1L' } : { cor: 'folha2', luz: 'folha2L' }); }

  /* granito */
  for (const [x, y, z, t] of [[592, 222, 0.16, 3], [216, 282, 0.2, 8], [806, 372, 0.2, 5], [438, 588, 0.2, 9], [900, 588, 0.26, 4], [90, 456, 0.2, 6], [690, 486, 0.17, 7]]) penedo(e, x, Y(y), z * k, t);

  /* o posto, a sério: a mesma torre da abertura */
  e.em(POSTO.x, POSTO.y, { escala: 0.186 }, () => e.em(-TORRE_X, -CHAO, {}, () => { torreTras(e); torreFrente(e); }));

  /* nos cantos, giestas em primeiro plano */
  giesta(e, 24, fundo + 4, 0.52, 4); giesta(e, W - 26, fundo + 6, 0.46, 6); giesta(e, W - 84, fundo + 14, 0.34, 9);
}

const feitos = new Map();
/** Imprime o mapa num canvas de w x h. Com `risco`, sai uma prova a uma só tinta. */
export function pintarParque(ctx, w, h, { alto = false, mosaico = false, risco = false } = {}) {
  const chave = `${alto}${mosaico}`;
  if (!feitos.has(chave)) feitos.set(chave, gravar(e => paisagem(e, alto, mosaico), 500));
  ctx.save(); ctx.scale(w / W, h / (alto ? H_ALTO : H));
  imprimir(ctx, feitos.get(chave), risco ? PROVA : TINTAS);
  ctx.restore();
}
