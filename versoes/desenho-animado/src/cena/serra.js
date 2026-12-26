/* A paisagem, plano a plano: a Serra da Estrela ao longe com as duas cúpulas da Torre, o vale com
   os sítios que o diário nomeia, e a colina do posto. Medidas do mundo: 1440 x 900. */
import { arestas, elipse, curva, aleatorio } from '../desenho/tinta.js';
import { reto } from './caderno.js';
import { poli, caixa, mata, mover, arvore, penedo, giesta, urze, erva } from './formas.js';

const FUNDO = 1600, ESQ = -700, DIR = 2150;
// um monte: a linha de cima, fechada por baixo do que se vê
const monte = linha => { const c = curva(linha, { por: 8 }); return { c, f: reto(arestas([...c, [DIR, FUNDO], [ESQ, FUNDO]], 24)) }; };
const alturaEm = c => x => { for (let i = 1; i < c.length; i++) if (x <= c[i][0]) { const [a, b] = c[i - 1], [d, g] = c[i]; return b + (g - b) * (x - a) / (d - a || 1); } return c[c.length - 1][1]; };

/* ---------- a serra ao longe ---------- */
// planalto largo e alto, com o Cântaro Magro a sair-lhe do lado e o vale glaciar em U à direita
const CRISTA = [[ESQ, 548], [-420, 530], [-240, 520], [-90, 506], [40, 498], [150, 484], [250, 472], [340, 460], [410, 446], [452, 430], [478, 398], [500, 376], [520, 380], [536, 404], [556, 408], [590, 384], [640, 362], [700, 353], [780, 352], [860, 362], [930, 386], [1000, 408], [1070, 412], [1130, 398], [1172, 402], [1200, 432], [1220, 482], [1248, 512], [1282, 512], [1306, 484], [1324, 438], [1354, 414], [1430, 402], [1510, 418], [1640, 466], [1800, 500], [1960, 498], [DIR, 514]];
export function longe(e) {
  const { c, f } = monte(CRISTA), y = alturaEm(c);
  // as cúpulas do cimo da serra
  for (const [x, z] of [[694, 1.02], [744, 0.88]]) e.em(x, y(x) + 3, { escala: z }, () => {
    e.forma(poli([[-12, 0], [-12, -14], [12, -14], [12, 0]]), 'cupula', { sombras: [['cupula2', 6, 0]], largura: 3 });
    e.forma(elipse(0, -25, 17, 16), 'cupula', { sombras: [['cupula2', 6, 5]], largura: 3.6 });
    e.linha([[-15, -23], [0, -20], [15, -23]], 2); e.linha([[-1, -40], [-4, -26], [-2, -11]], 1.8);
  });
  const p = e.cor(f, 'serra');
  e.cera(curva([[ESQ, 600], [60, 540], [300, 520], [440, 496], [540, 506], [620, 462], [700, 474], [780, 440], [880, 484], [1000, 462], [1110, 486], [1210, 560], [1300, 566], [1370, 488], [1480, 470], [1700, 540], [DIR, 560], [DIR, 760], [ESQ, 760]], { fechada: true, por: 6 }), 'serraErva', 0.52, { recorte: p, angulo: -18 });
  // encostas à sombra: do lado direito de cada lombada
  for (const s of [
    [[500, 377], [520, 381], [535, 404], [556, 410], [562, 440], [548, 476], [530, 500], [520, 470], [514, 430], [504, 400]],
    [[640, 363], [668, 372], [660, 402], [636, 436], [604, 470], [592, 452], [612, 416], [622, 388]],
    [[860, 363], [930, 387], [990, 406], [972, 440], [930, 478], [900, 462], [872, 430], [852, 392]],
    [[1132, 400], [1172, 404], [1200, 434], [1220, 484], [1248, 514], [1236, 548], [1200, 520], [1172, 470], [1144, 430]],
    [[1510, 420], [1640, 468], [1760, 494], [1660, 540], [1580, 500]],
    [[250, 474], [330, 464], [318, 496], [290, 530], [262, 506]],
  ]) e.cor(s, 'serra2', { desvio: 0 });
  e.linha(c, 3.8, { entrada: 2, saida: 2, suave: false });
  // penhas e rugas, soltas
  for (const l of [[[498, 384], [500, 412], [492, 436]], [[520, 420], [526, 446], [518, 470]], [[470, 428], [480, 446], [474, 466]], [[640, 366], [626, 388], [614, 416], [594, 450]], [[600, 402], [586, 420]], [[720, 384], [742, 396], [738, 414]], [[788, 372], [802, 392], [796, 412]], [[852, 392], [872, 430], [900, 462]], [[668, 430], [690, 444], [684, 462]], [[760, 446], [782, 456]], [[1144, 430], [1172, 470], [1188, 508]], [[1340, 442], [1322, 470], [1314, 504]], [[1390, 428], [1408, 448]], [[1446, 430], [1438, 456], [1450, 474]], [[1020, 436], [1042, 452]], [[96, 508], [120, 520], [118, 534]], [[40, 520], [28, 534]], [[-120, 530], [-100, 544]], [[356, 474], [376, 486], [372, 502]]]) e.linha(l, 2.5);
}

/* ---------- o vale ---------- */
const VALE = [[ESQ, 600], [-400, 582], [-180, 566], [0, 548], [150, 536], [300, 530], [430, 534], [560, 548], [690, 566], [820, 584], [940, 596], [1060, 600], [1180, 592], [1300, 578], [1420, 566], [1560, 570], [1760, 584], [DIR, 596]];
export const CLAREIRA = { x: 338, y: 584 };
export const FOGUEIRA = { x: 344, y: 598 };
export const CAMPISMO = { x: 604, y: 604 };
// a estrada que sobe a serra, em curvas de gancho; o carro percorre-a
const ESTRADA = curva([[1075, 760], [1150, 706], [1260, 684], [1345, 664], [1372, 640], [1330, 622], [1230, 616], [1192, 602], [1224, 589], [1300, 580], [1350, 570]], { por: 12 });
export const naEstrada = t => { const i = Math.min(ESTRADA.length - 2, Math.max(0, t * (ESTRADA.length - 1))), k = Math.floor(i), f = i - k, [a, b] = ESTRADA[k], [c, d] = ESTRADA[k + 1]; return { x: a + (c - a) * f, y: b + (d - b) * f, para: Math.sign(c - a) || 1, z: 1.05 - 0.62 * t }; };
const larguraEstrada = i => 31 - 24 * i / (ESTRADA.length - 1);

function mesa(e, x, y, z = 1) {
  e.em(x, y, { escala: z }, () => {
    e.linha([[-13, -3], [-5, -18]], 3.4); e.linha([[13, -3], [5, -18]], 3.4); e.linha([[-5, -3], [-13, -18]], 3.4); e.linha([[5, -3], [13, -18]], 3.4);
    e.forma(poli([[-26, -10], [-13, -10], [-13, -5], [-27, -5]]), 'parede', { largura: 2.8 }); e.forma(poli([[13, -10], [26, -10], [27, -5], [13, -5]]), 'parede', { largura: 2.8 });
    e.forma(poli([[-23, -24], [23, -25], [25, -17], [-25, -16]]), 'parede', { sombras: [['parede2', 0, 4]], largura: 3.2 });
  });
}
const pinhal = lista => e => { for (const [x, y, especie, v, h, z, tom = '', espelhar = false] of lista) arvore(e, x, y, { especie, v, h, z, tom, espelhar, traco: 4.6, tufos: z > 0.4 ? 3 : 1 }); };
// a mata do fundo: [x, altura, largura, feitio, tom], de trás para a frente
const M = 'mataB';
const MATA = [
  // atrás, as mais altas
  [-650, 84, 110], [-560, 96, 74, 2, M], [-470, 82, 116, 1], [-372, 92, 72, 2], [-300, 78, 108, 0, M], [-214, 90, 70, 2], [-130, 80, 112, 1], [-46, 94, 72, 2, M], [30, 78, 104], [102, 88, 66, 2], [168, 66, 96, 1, M], [236, 72, 58, 2], [300, 54, 84], [362, 64, 52, 2, M], [420, 56, 84, 1], [486, 70, 56, 2], [540, 52, 70, 0, M],
  // à frente, mais baixas e redondas
  [-610, 58, 92, 1, M], [-520, 50, 80], [-424, 56, 96, 0, M], [-330, 48, 76, 1], [-250, 56, 90, 1, M], [-172, 46, 74], [-88, 56, 92, 0, M], [-8, 46, 72, 1], [66, 54, 86, 1, M], [136, 40, 62], [200, 46, 78, 0, M], [266, 36, 58, 1], [334, 40, 70, 1, M], [394, 34, 52], [456, 42, 72, 0, M], [518, 34, 54, 1],
  // para lá da torre
  [742, 50, 70, 1], [796, 66, 54, 2, M], [856, 54, 82], [914, 70, 58, 2], [968, 54, 80, 1, M], [1030, 64, 54, 2], [1078, 46, 64],
  [1404, 54, 74, 1], [1462, 70, 58, 2, M], [1530, 60, 92], [1604, 78, 62, 2], [1680, 64, 98, 1, M], [1764, 82, 66, 2], [1850, 68, 104, 0, M], [1940, 84, 68, 2], [2030, 70, 108, 1, M],
];

export function vale(e) {
  const { c, f } = monte(VALE), chao = alturaEm(c);
  mata(e, MATA, x => chao(x) + 7);
  const p = e.cor(f, 'monte');
  e.sombra(f, 'monte2', 0, -13, p);
  e.cera(poli([[ESQ, 700], [60, 640], [240, 660], [520, 660], [760, 690], [1080, 680], [DIR, 660], [DIR, 900], [ESQ, 900]], 30), 'monte2', 0.36, { recorte: p, angulo: 12 });
  e.linha(c, 4.4, { entrada: 2, saida: 2, suave: false });

  // parque de merendas: uma clareira de terra clara, com duas mesas
  const { x, y } = CLAREIRA;
  const terra = [[x - 128, y + 4], [x - 100, y - 14], [x - 40, y - 22], [x + 34, y - 22], [x + 98, y - 13], [x + 126, y + 3], [x + 104, y + 20], [x + 40, y + 29], [x - 40, y + 30], [x - 102, y + 20]];
  e.sombra(terra, 'terra2', 0, -7, e.cor(terra, 'terra'));
  e.linha([[x - 118, y + 13], [x - 70, y + 26], [x - 10, y + 30]], 3); e.linha([[x + 30, y + 30], [x + 84, y + 24], [x + 116, y + 13]], 3); e.linha([[x - 122, y - 2], [x - 96, y - 15], [x - 54, y - 21]], 2.6); e.linha([[x + 60, y - 19], [x + 100, y - 12]], 2.6);
  mesa(e, x - 66, y + 3, 1.16); mesa(e, x + 48, y - 1, 1.1);
  // o círculo de pedras da fogueira
  for (const [a, b] of [[-17, 0], [-9, -5], [2, -6], [12, -4], [18, 1]]) e.forma(elipse(FOGUEIRA.x + a, FOGUEIRA.y + b - 2, 5.4, 4.4), 'pedra', { largura: 2.6, desvio: 0.8 });

  // o trilho que liga a clareira, o campismo e a colina do posto
  const T0 = curva([[x + 116, y + 14], [x + 178, y + 40], [x + 268, y + 58], [x + 330, y + 84], [x + 338, y + 118], [x + 392, y + 150], [x + 470, y + 190]], { por: 8 }), margem = s => T0.map(([a, b], i) => [a, b + s * (2.4 + 6 * i / T0.length) * Math.min(1, (T0.length - 1 - i) / 7)]); // acaba em ponta, já por trás da colina
  e.cor(reto([...margem(-1), ...margem(1).reverse()]), 'terra', { desvio: 1 });
  e.linha(margem(-1), 2.6, { suave: false, entrada: 6, saida: 10 }); e.linha(margem(1), 3, { suave: false, entrada: 6, saida: 10 });

  // uma lomba a meio do vale, para o verde não ser um pano só
  const l = curva([[ESQ, 720], [-300, 708], [-100, 698], [40, 694], [170, 698], [280, 712], [370, 734], [450, 766], [530, 812]], { por: 8 }), fl = reto(arestas([...l, [530, 900], [ESQ, 900]], 20)), pl = e.cor(fl, 'lomba');
  e.sombra(fl, 'lomba2', 0, -12, pl);
  e.linha(l, 4.4, { entrada: 2, saida: 40, suave: false });

  // parque de campismo
  const T = (tx, ty, z, a, b) => e.em(tx, ty, { escala: z }, () => {
    e.forma(poli([[-40, 0], [-12, -46], [26, -46], [44, 0]]), a, { sombras: [[b, 14, 0]], largura: 4 });
    e.forma(poli([[-40, 0], [-12, -46], [8, 0]]), a, { sombras: [[b, 0, 8]], largura: 4 });
    e.forma(poli([[-22, 0], [-12, -28], [-3, 0]]), 'ferro2', { largura: 3 });
    e.linha([[-12, -46], [-13, -56]], 3.4); e.linha([[-40, 0], [-52, 5]], 2.4); e.linha([[44, 0], [55, 4]], 2.4);
  });
  T(CAMPISMO.x + 52, CAMPISMO.y - 4, 0.66, 'pano', 'pano2');
  T(CAMPISMO.x - 8, CAMPISMO.y, 0.92, 'tenda', 'tenda2');

  // estrada
  const esq = [], dir = [], n = ESTRADA.length;
  for (let i = 0; i < n; i++) {
    const a = ESTRADA[Math.max(0, i - 1)], b = ESTRADA[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = larguraEstrada(i) / 2;
    // achatada: a estrada vê-se de esguelha
    esq.push([ESTRADA[i][0] - (b[1] - a[1]) / l * g, ESTRADA[i][1] + (b[0] - a[0]) / l * g * 0.55]); dir.push([ESTRADA[i][0] + (b[1] - a[1]) / l * g, ESTRADA[i][1] - (b[0] - a[0]) / l * g * 0.55]);
  }
  e.cor(reto([...esq, ...dir.slice().reverse()]), 'estrada', { desvio: 1.4 });
  e.linha(esq, 3.4, { suave: false }); e.linha(dir, 3.4, { suave: false });
  for (let i = 8; i < n - 26; i += 9) e.linha([ESTRADA[i], ESTRADA[i + 2], ESTRADA[i + 4]], 2.6, { entrada: 2, saida: 3 });

  pinhal([[1296, 648, 'bravo', 1, 30, 0.42, 'B'], [1420, 640, 'manso', 0, 60, 0.46], [1480, 660, 'bravo', 0, 44, 0.6, 'B'], [1160, 672, 'bola', 0, 16, 0.42]])(e);
  for (const [a, b] of [[210, 652], [486, 668], [700, 648], [770, 700], [880, 660], [1000, 668], [580, 672], [90, 690], [1100, 650], [830, 716], [330, 700], [410, 740], [160, 744], [1210, 660]]) erva(e, a, b, 0.8, 2.4);
}

/* os pinheiros à frente da clareira: é por trás dos do meio que se vê o fogo, para onde sopra o vento */
export const COPAS_DO_FOGO = [[486, 640, 'manso', 1, 56, 0.46], [548, 634, 'bravo', 0, 30, 0.5, 'B']];
export const valeFrente = pinhal([
  [-520, 680, 'bravo', 0, 60, 0.7, 'B'], [-400, 684, 'manso', 0, 70, 0.6], [-280, 680, 'bravo', 1, 60, 0.72], [-160, 676, 'manso', 1, 76, 0.6, 'B'], [-66, 668, 'bravo', 0, 60, 0.7], [34, 666, 'manso', 0, 78, 0.58, 'B'], [136, 658, 'bravo', 1, 46, 0.62],
  ...COPAS_DO_FOGO, [742, 668, 'bravo', 1, 42, 0.64], [812, 676, 'manso', 1, 62, 0.52, 'B'],
]);

/* ---------- a colina do posto ---------- */
const COLINA = [[ESQ, 880], [-400, 858], [-200, 840], [0, 822], [160, 808], [320, 795], [480, 781], [620, 767], [740, 756], [860, 750], [985, 748], [1110, 750], [1210, 758], [1310, 774], [1430, 796], [1560, 816], [1760, 840], [DIR, 870]];
export const chaoEm = alturaEm(curva(COLINA, { por: 8 }));
export function colina(e, { torre: tx }) {
  const { c, f } = monte(COLINA);
  // o que nasce por trás da crista
  giesta(e, tx + 196, 768, { z: 0.8, traco: 5 });
  penedo(e, tx + 262, 776, { v: 2, z: 0.95, traco: 5.4, chao: false });
  giesta(e, tx - 566, 800, { z: 0.72, traco: 4.8, espelhar: true });
  const p = e.cor(f, 'prado');
  e.sombra(f, 'prado2', 0, -15, p);
  // erva gasta, a cera, dos dois lados do carreiro
  e.cera(poli([[tx + 60, 820], [tx + 260, 800], [DIR, 860], [DIR, 1560], [tx + 120, 1560], [tx - 60, 1160], [tx - 120, 960]], 30), 'prado2', 0.3, { recorte: p, angulo: -10 });
  e.cera(poli([[ESQ, 1010], [tx - 640, 960], [tx - 420, 1030], [tx - 360, 1190], [tx - 230, 1400], [tx - 120, 1560], [ESQ, 1560]], 30), 'prado2', 0.3, { recorte: p, angulo: -10 });
  // o carreiro que sobe até à torre; nos ecrãs altos vê-se a segunda curva, até sair por baixo
  const margemD = [[tx + 66, 757], [tx + 58, 776], [tx + 20, 802], [tx - 40, 832], [tx - 96, 868], [tx - 134, 920], [tx - 152, 985], [tx - 142, 1060], [tx - 98, 1140], [tx - 30, 1222], [tx + 48, 1304], [tx + 122, 1394], [tx + 172, 1484], [tx + 204, 1600]];
  const margemE = [[tx - 10, 772], [tx - 60, 792], [tx - 150, 824], [tx - 238, 866], [tx - 306, 926], [tx - 354, 1010], [tx - 376, 1092], [tx - 366, 1174], [tx - 326, 1260], [tx - 266, 1344], [tx - 208, 1434], [tx - 168, 1524], [tx - 142, 1600]];
  const trilho = [[tx + 6, 757], ...margemD, ...margemE.slice().reverse()], terra = e.cor(trilho, 'terra', { recorte: p });
  e.sombra(trilho, 'terra2', 0, -8, terra);
  e.cera(poli([[tx - 350, 1010], [tx - 210, 1040], [tx - 150, 1130], [tx - 60, 1250], [tx + 60, 1400], [tx + 130, 1560], [tx - 150, 1560], [tx - 250, 1380], [tx - 360, 1180]], 30), 'terra2', 0.26, { recorte: terra, angulo: -16 });
  // a tinta das margens: só se levanta a caneta lá em cima, junto à torre
  for (const l of [
    [[tx + 62, 762], [tx + 52, 780], [tx + 18, 803], [tx - 36, 831]], [[tx - 58, 844], ...margemD.slice(4)],
    [[tx - 6, 770], [tx - 58, 791], [tx - 148, 823], [tx - 210, 851]], [[tx - 240, 868], ...margemE.slice(4)],
  ]) e.linha(l, 3.8);
  for (const [a, b, g = 9] of [[tx - 14, 796], [tx - 96, 832], [tx - 178, 868], [tx - 150, 902], [tx - 230, 912], [tx - 214, 984, 12], [tx - 296, 1036, 12], [tx - 226, 1100, 14], [tx - 304, 1164, 13], [tx - 176, 1192, 15], [tx - 236, 1262, 14], [tx - 84, 1290, 16], [tx - 170, 1356, 15], [tx - 20, 1398, 16], [tx - 100, 1462, 16]]) e.linha([[a, b], [a + g, b - 2]], 2.6);
  // pedras soltas à beira do carreiro
  for (const [a, b, z] of [[tx - 392, 1126, 1], [tx - 410, 1138, 0.6], [tx - 2, 1226, 1.1], [tx - 318, 1300, 0.8]]) e.forma(elipse(a, b, 12 * z, 8 * z), 'pedra', { sombras: [['pedra2', 3, 4]], largura: 3.2, desvio: 0.8 });
  e.linha(c, 5.4, { entrada: 2, saida: 2, suave: false });
  // sombra de contacto da torre
  e.cor(elipse(tx + 34, 758, 206, 11), 'prado2', { desvio: 0 });
  e.tracejado(elipse(tx + 44, 760, 200, 10), { espaco: 12, largura: 2.8 });

  // tabuleta do trilho
  e.em(tx + 226, 806, {}, () => {
    e.tracejado(elipse(8, 2, 34, 6), { espaco: 9, largura: 2.4 });
    e.forma(poli([[-5, 2], [-4, -86], [5, -87], [6, 2]]), 'madeira', { sombras: [['madeira2', 4, 0]], largura: 4.4 });
    e.forma(poli([[-20, -82], [38, -84], [54, -70], [39, -56], [-20, -56]]), 'parede', { sombras: [['parede2', 4, 6]], largura: 4.8 });
    e.linha([[-10, -72], [4, -75], [14, -69], [30, -71]], 3); e.linha([[-8, -63], [18, -64]], 2.6);
    e.forma(poli([[-34, -44], [-20, -55], [30, -53], [30, -30], [-21, -31]]), 'parede', { sombras: [['parede2', 4, 6]], largura: 4.8 });
    e.linha([[-16, -44], [-4, -47], [8, -42], [20, -45]], 3);
  });
  penedo(e, tx + 318, 822, { v: 0, z: 0.82, traco: 5.8, musgo: true });
  urze(e, tx + 386, 836, { z: 0.8, traco: 5 }); urze(e, tx - 640, 846, { z: 0.8, traco: 5 }); urze(e, tx + 262, 836, { z: 0.6, traco: 4.6 });
  const r = aleatorio(5);
  for (const [a, b] of [[tx + 150, 800], [tx + 90, 852], [tx + 200, 868], [tx - 30, 838], [tx + 330, 880], [tx - 160, 862], [tx - 540, 836], [tx - 720, 838], [tx - 450, 818], [tx - 870, 842], [tx - 780, 868], [tx + 420, 884], [tx + 20, 890], [tx - 610, 880], [tx + 130, 924], [tx + 300, 950], [tx - 60, 960], [tx + 60, 1010], [tx - 700, 960], [tx + 210, 1040], [tx - 480, 1040], [tx + 20, 1110], [tx + 330, 1130], [tx - 560, 1150], [tx + 150, 1200], [tx + 400, 1010], [tx - 452, 1232], [tx + 86, 1262], [tx - 640, 1262], [tx - 392, 1352], [tx + 236, 1318], [tx - 540, 1372], [tx - 770, 1130], [tx + 190, 1420], [tx + 390, 1280], [tx - 300, 1440]]) erva(e, a, b, 0.95 + r() * 0.35, 3.2);
}
// o pinheiro que fecha a composição à direita
export const pinheiroGrande = (e, x, y, o = {}) => { e.tracejado(elipse(x + 14, y + 6, 74, 9), { espaco: 11, largura: 2.8 }); arvore(e, x, y, { especie: 'manso', v: 0, h: 262, z: 1.04, traco: 7, cera: 0.32, inclina: -10, ...o }); };

// primeiro plano: só nos cantos, a emoldurar
export function frente(e, { canto, esq = 0, dir = 1440, y = 900 } = {}) {
  if (canto !== 'dir') {
    giesta(e, esq + 18, y + 16, { z: 1.5, traco: 6.4 });
    penedo(e, esq + 176, y + 30, { v: 1, z: 1.24, traco: 7, chao: false });
  }
  if (canto !== 'esq') urze(e, dir - 30, y + 14, { z: 1.5, traco: 6.4, espelhar: true });
}
