/* A paisagem do mapa do parque, em 1000 x 780: serra, lagoa e ribeira, estrada, trilho e pinhal.
   Desenha-se de trás para a frente (de cima para baixo) e pinta-se uma só vez numa imagem, para o
   DOM só levar as zonas (src/desenho/zonas.js), que ficam por cima nas posições de logica/regras.js.
   No telemóvel o papel é mais alto: da serra para baixo as distâncias esticam (as formas não), para
   as zonas e os nomes caberem sem se atropelarem. */
import { arestas, curva, elipse, reamostrar } from './tinta.js';
import { desenho } from './svg.js';
import { folhaCera, azulejoCera } from './pincel.js';

export const W = 1000, H = 680, H_ALTO = 1000;
/** Onde fica no papel alto um ponto do papel largo. Até à linha da serra não muda nada. */
export const esticar = y => (y <= 190 ? y : 190 + (y - 190) * 1.5);
const reto = { suave: false };
const C = {
  papel: '#F0E7D5', sol: ['#F8CD48', '#EFA93C'], nuvem: ['#FFFBF1', '#CFE0E6'],
  longe: ['#A9C8CF', '#86AAB4'], pedra: ['#D3CFC4', '#A9A9A6'], erva: ['#B9D07A', '#8DB163'], alto: ['#C9D69A', '#A5B878'],
  seco: ['#E8D28C', '#C7A457'], agua: ['#8CC6DE', '#5E9DBB'], estrada: ['#F6E6BD', '#D9BE83'],
  pinho: ['#6FAE6B', '#4C8A5A'], escuro: ['#5B9C64', '#3F7A52'], folhosa: ['#9CC462', '#74A04C'],
  tronco: ['#B67F47', '#8B5A30'], giesta: ['#F8CD48', '#DDA526'], urze: ['#B98BC4', '#8F63A0'],
};

// linhas compridas aguentam pontos mais afastados: o traço fica igual e o DOM leva metade do peso
const comprimento = pts => pts.reduce((t, p, i) => t + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
export const passoDe = pts => { const l = comprimento(pts); return l < 34 ? 3.4 : l < 90 ? 4.6 : l < 240 ? 6.4 : 9; };
export const leve = e => {
  const linha = (pts, l, o = {}) => e.linha(pts, l, { passo: passoDe(pts), ...o });
  const contorno = (pts, l, o = {}) => linha(pts, l, { fechada: true, entrada: 14, saida: 20, ...o });
  const cor = (pts, c, o = {}) => e.cor(pts, c, { passo: passoDe(pts) * 1.5, ...o });
  const brilho = (pts, l = 5, o = {}) => linha(pts, l, { cor: '#FFFBF1', entrada: 6, saida: 10, tremor: 0.3, ...o });
  const forma = (pts, c, { sombras = [], largura = 5, ...o } = {}) => {
    const d = cor(pts, c, o);
    for (const [cs, dx, dy] of sombras) e.sombra(pts, cs, dx, dy, d, o);
    if (largura) contorno(pts, largura, o);
    return d;
  };
  return { ...e, linha, contorno, cor, brilho, forma };
};

/* ---------- linhas mestras ---------- */
const RIO = [[356, 188], [378, 206], [410, 226], [426, 256], [424, 288], [408, 330], [414, 378], [396, 424], [360, 462], [350, 506], [368, 552], [352, 604], [318, 646], [306, 700], [326, 752], [322, 810]];
const LARG_RIO = t => 8 + t * 36;
const ESTRADA = [[1030, 636], [930, 640], [850, 612], [762, 604], [690, 582], [664, 532], [650, 482], [612, 452], [560, 420], [536, 372], [548, 322], [552, 280], [528, 246], [500, 222], [484, 196], [476, 166]];
const LARG_ESTRADA = t => 40 - t * 30;
const TRILHO = [[300, 344], [282, 378], [294, 412], [264, 440], [222, 456], [196, 486], [186, 548], [150, 588], [96, 610], [44, 650], [-10, 664]];
const PASSADICO = [[352, 322], [396, 316], [440, 318], [492, 330], [540, 330]];
const DESVIO = [[728, 244], [690, 262], [640, 268], [596, 284], [556, 296]];

// uma faixa de largura variável à volta de uma linha (a estrada, a ribeira)
function faixa(pts, largura, passo = 14) {
  const P = reamostrar(curva(pts), passo), n = P.length, esq = [], dir = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, m = largura(i / (n - 1)) / 2;
    esq.push([P[i][0] + nx * m, P[i][1] + ny * m]); dir.push([P[i][0] - nx * m, P[i][1] - ny * m]);
  }
  return { esq, dir, area: [...esq, ...[...dir].reverse()], meio: P };
}
// passos ao longo de uma linha: cada um é um traço gordo
function passos(e, pts, { cheio = 13, vazio = 10, largura = 4.2, cor, de = 0, ate = 1 } = {}) {
  const P = reamostrar(curva(pts), 3), n = P.length, c = Math.round(cheio / 3), v = Math.round(vazio / 3);
  for (let i = Math.round(n * de); i + c < n * ate; i += c + v) e.linha([P[i], P[i + (c >> 1)], P[i + c]], largura, { entrada: 2, saida: 5, tremor: 0.2, passo: 4, cor });
}

/* ---------- formas ---------- */
// uma mancha de árvores é uma só silhueta: o maior dos perfis em cada ponto
const perfil = { pinho: u => 1 - Math.abs(u) ** 1.25, copa: u => Math.sqrt(Math.max(0, 1 - u * u)) };
function silhueta(arvores, forma, base = 0) {
  const x0 = Math.min(...arvores.map(a => a[0] - a[2])), x1 = Math.max(...arvores.map(a => a[0] + a[2])), cima = [];
  for (let x = x0; x <= x1 + 0.1; x += 5) cima.push([x, base - Math.max(0, ...arvores.map(([ax, h, w]) => (Math.abs(x - ax) < w ? h * perfil[forma]((x - ax) / w) : 0)))]);
  return { cima, x0, x1 };
}
function mata(e, x, y, arvores, { forma = 'pinho', cor = C.pinho, cera = 'cera-pinho', largura = 4, troncos = true, k = 1 } = {}) {
  const A = arvores.map(([a, h, w]) => [x + a * k, h * k, w * k]), s = silhueta(A, forma, y), larg = s.x1 - s.x0;
  if (troncos) A.forEach(([ax, h], i) => { const b = y + (13 + (i * 5) % 7) * k, m = (h > 60 * k ? 4.6 : 3.6) * k; e.forma(arestas([[ax - m, y - 6], [ax - m * 1.3, b], [ax + m * 1.3, b], [ax + m, y - 6]], 4), C.tronco[0], { sombras: [[C.tronco[1], 3 * k, 0]], largura: 2.8, ...reto, desvio: 0.6 }); });
  // a barra de baixo ondula
  const nb = Math.max(3, Math.round(larg / 16));
  const baixo = Array.from({ length: nb }, (_, i) => [s.x1 - larg * (i + 0.5) / nb, y + (i % 2 ? 4.5 : -0.5) * k]);
  const area = [...s.cima, ...baixo];
  e.sombra(area, cor[1], 9 * k, 8 * k, e.cor(area, cor[0], reto), reto);
  if (cera) e.cor(area, cera, { ...reto, desvio: 0, vaguear: 2 });
  e.contorno(area, largura, { ...reto, passo: 6, peso: 0.4, tremor: 0.6 });
  // costuras entre árvores e riscos de ramos
  for (const [ax, h, w] of A) {
    if (forma === 'pinho') {
      e.linha([[ax - w * 0.34, y - h * 0.34], [ax - w * 0.2, y - h * 0.44], [ax - w * 0.04, y - h * 0.36]], 2.5, { passo: 4 });
      if (h > 40 * k) e.linha([[ax + w * 0.02, y - h * 0.6], [ax + w * 0.13, y - h * 0.68], [ax + w * 0.26, y - h * 0.58]], 2.4, { passo: 4 });
    } else e.linha([[ax - w * 0.36, y - h * 0.5], [ax - w * 0.2, y - h * 0.62], [ax - w * 0.02, y - h * 0.52], [ax + w * 0.14, y - h * 0.63], [ax + w * 0.3, y - h * 0.5]], 2.5, { passo: 4 });
  }
}
function penedo(e, x, y, k = 1, { espelho = 1, largura = 4 } = {}) {
  const p = [[-26, 4], [-30, -9], [-22, -22], [-6, -29], [12, -26], [25, -15], [28, 0], [20, 7], [-14, 7]].map(([a, b]) => [x + a * k * espelho, y + b * k]);
  e.forma(p, C.pedra[0], { sombras: [[C.pedra[1], 11 * k, 6 * k]], largura });
  // uma fenda e um risco: dois pontos ao lado dela já faziam uma cara
  e.linha([[x - 1 * k * espelho, y - 28 * k], [x + 3 * k * espelho, y - 18 * k], [x - 3 * k * espelho, y - 10 * k], [x + 1 * k * espelho, y - 3 * k]], 2.4);
  e.linha([[x + 12 * k * espelho, y - 14 * k], [x + 18 * k * espelho, y - 8 * k]], 2.2);
  e.brilho([[x - 21 * k, y - 13 * k], [x - 13 * k, y - 21 * k]], 4 * k);
}
// giestas: mato verde carregado de flor amarela
function giesta(e, x, y, k = 1) {
  const p = [[-18, 4], [-23, -7], [-16, -17], [-9, -15], [-2, -25], [6, -18], [14, -21], [20, -11], [23, -2], [17, 5]].map(([a, b]) => [x + a * k, y + b * k]);
  e.forma(p, '#7FA650', { sombras: [['#5E8640', 5 * k, 5 * k]], largura: 3.2 });
  for (const [a, b, r] of [[-15, -9, 4], [-3, -18, 4.4], [6, -9, 4.6], [15, -14, 3.8], [-6, -4, 3.8], [17, -1, 3.6]]) { e.cor(elipse(x + a * k, y + b * k, r * k, r * 0.86 * k, { n: 9 }), '#F8CD48', { desvio: 0.4, vaguear: 0.2, passo: 3 }); e.linha(elipse(x + a * k, y + b * k, r * k, r * 0.86 * k, { n: 9, de: -30, ate: 150 }), 1.7); }
}
// urze: almofada baixa, espetada, cor de vinho claro
function urze(e, x, y, k = 1) {
  const p = [[-20, 4], [-22, -5], [-17, -8], [-16, -14], [-10, -11], [-7, -18], [-1, -13], [4, -20], [8, -13], [14, -16], [16, -9], [22, -7], [21, 3], [10, 6], [-8, 6]].map(([a, b]) => [x + a * k, y + b * k]);
  e.forma(arestas(p, 5), C.urze[0], { sombras: [[C.urze[1], 6 * k, 6 * k]], largura: 3, ...reto });
  for (const [a, b] of [[-11, -2], [-3, -6], [5, -8], [12, -3], [2, 1]]) e.linha([[x + a * k, y + b * k], [x + (a + 1) * k, y + (b - 5) * k]], 2);
}
function ovelha(e, x, y, k = 1, lado = 1) {
  const q = pts => pts.map(([a, b]) => [x + a * k * lado, y + b * k]);
  for (const a of [-8, -3, 6, 10]) e.linha(q([[a, 4], [a, 13]]), 3, { entrada: 1, saida: 2 });
  e.forma(q([[-15, 3], [-18, -4], [-13, -9], [-10, -14], [-3, -13], [2, -17], [8, -12], [14, -11], [16, -4], [13, 3], [6, 6], [-2, 4], [-8, 7]]), '#FFFBF1', { sombras: [['#DDD3C2', 4, 4]], largura: 3 });
  e.forma(q([[14, -12], [22, -13], [26, -7], [23, -2], [17, -2], [13, -6]]), '#4A3B34', { largura: 2.2, desvio: 0.4 });
  e.linha(q([[15, -11], [11, -9]]), 2.6); e.ponto(x + 20 * k * lado, y - 8.4 * k, 1.1, '#FFFBF1');
}
// o cão da serra, sentado a guardar o rebanho
function cao(e, x, y, k = 1) {
  const q = pts => pts.map(([a, b]) => [x + a * k, y + b * k]);
  e.linha(q([[14, 8], [24, 7], [30, 0], [27, -6]]), 6, { entrada: 2, saida: 4 }); e.linha(q([[15, 8], [24, 6.6], [29, 0], [27, -4]]), 2.6, { cor: '#D9A96B', entrada: 2, saida: 2 });
  e.forma(q([[-9, 11], [-10, -2], [-8, -14], [2, -17], [12, -8], [18, 4], [17, 11], [4, 12]]), '#D9A96B', { sombras: [['#B67F47', 5, 4]], largura: 3.2 });
  e.forma(q([[-22, -19], [-20, -25], [-14, -30], [-5, -31], [3, -25], [3, -17], [-3, -11], [-12, -11], [-20, -13]]), '#E3BE86', { sombras: [['#B67F47', 4, 4]], largura: 3.2 });
  e.cor(q([[-23, -19], [-18, -23], [-12, -20], [-12, -13], [-20, -12]]), '#4A3B34', { desvio: 0.3 }); e.forma(q([[-3, -30], [5, -27], [6, -17], [1, -15], [-2, -22]]), '#8B5A30', { largura: 2.4, desvio: 0.4 });
  e.ponto(x - 11 * k, y - 23 * k, 1.5); e.linha(q([[-6, 11], [-6, 2]]), 2.4);
}
const tufo = (e, x, y, h = 9) => { e.linha([[x, y], [x - 2, y - h]], 2.3, { saida: 6 }); e.linha([[x + 5, y + 1], [x + 7, y - h * 1.25]], 2.3, { saida: 6 }); e.linha([[x + 10, y], [x + 14, y - h * 0.8]], 2.3, { saida: 6 }); };
// uma dobra do terreno: a linha da cumeada e uma faixa de sombra logo abaixo
function dobra(e, pts, { cor = C.erva[1], altura = 11, largura = 3 } = {}) {
  const P = reamostrar(curva(pts), 16), n = P.length;
  e.cor([...P, ...[...P].reverse().map(([x, y], i) => [x, y + altura * Math.sin(Math.PI * Math.min(1, (i + 0.4) / (n - 1)))])], cor, { ...reto, desvio: 0.6 });
  e.linha(pts, largura, { entrada: 24, saida: 40, passo: 7 });
}

/* ---------- o desenho ---------- */
const paisagem = alto => desenho(500, estojo => {
  const e = leve(estojo), Y = alto ? esticar : y => y, em = pts => pts.map(([x, y]) => [x, Y(y)]);
  const fundo = alto ? 1040 : 720;
  /* céu: a cera já lá está, pintada por baixo */
  e.cor(elipse(128, 62, 52, 50), 'cera-sol', { desvio: 0 });
  e.forma(elipse(128, 62, 29, 28), C.sol[0], { sombras: [[C.sol[1], 7, 6]], largura: 4.2 });
  for (let a = 170; a <= 370; a += 25) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), l = (a / 25 | 0) % 2 ? 15 : 10; e.linha([[128 + c * 39, 62 + s * 38], [128 + c * (39 + l), 62 + s * (38 + l)]], 3.6, { entrada: 2, saida: 5 }); }
  const nuvem = (x, y, k) => [[-62, 8], [-58, -10], [-36, -15], [-26, -34], [4, -40], [26, -28], [36, -14], [58, -13], [66, 2], [56, 12], [0, 13]].map(([a, b]) => [x + a * k, y + b * k]);
  e.forma(nuvem(628, 44, 0.86), C.nuvem[0], { sombras: [[C.nuvem[1], 3, 9]], largura: 3.8 });
  e.forma(nuvem(300, 34, 0.55), C.nuvem[0], { sombras: [[C.nuvem[1], 2, 7]], largura: 3.4 });
  for (const [x, y, k] of [[404, 62, 1], [430, 46, 0.8], [386, 40, 0.7]]) e.linha([[x - 9 * k, y - 4 * k], [x - 4 * k, y - 7 * k], [x, y], [x + 5 * k, y - 7 * k], [x + 11 * k, y - 3 * k]], 2.6, { passo: 3 });

  /* serra ao longe */
  const longe = [[-30, 126], [22, 106], [64, 114], [128, 92], [196, 112], [246, 78], [274, 86], [330, 116], [382, 104], [430, 118], [500, 122], [546, 92], [580, 98], [640, 118], [742, 108], [806, 86], [846, 96], [900, 116], [1030, 100]];
  const aL = arestas([[-30, 200], ...curva(longe, { por: 4 }), [1030, 200]], 16);
  e.sombra(aL, C.longe[1], 0, -9, e.cor(aL, C.longe[0], reto), reto); e.linha(longe, 3, { entrada: 1, saida: 1, passo: 8 });

  /* os cabeços de granito */
  const cabeco = (pts, faces, riscos, largura = 5) => {
    const p = arestas(pts, 7); e.forma(p, C.pedra[0], { largura: 0, ...reto });
    for (const f of faces) e.cor(arestas(f, 8), C.pedra[1], { ...reto, desvio: 0.6 });
    e.contorno(p, largura, { ...reto, passo: 5, tremor: 0.9 });
    for (const l of riscos) e.linha(l, 2.8, { passo: 5 });
    e.brilho([[pts[1][0] + 6, pts[1][1] + 4], [(pts[1][0] + pts[2][0]) / 2 + 3, (pts[1][1] + pts[2][1]) / 2 + 9]], 5);
  };
  cabeco([[-30, 176], [16, 128], [44, 108], [62, 116], [96, 96], [128, 126], [160, 134], [196, 174], [180, 192], [-30, 192]],
    [[[96, 98], [128, 128], [160, 136], [194, 174], [180, 192], [132, 192], [122, 160], [100, 140]], [[44, 110], [62, 118], [74, 150], [58, 190], [34, 190], [50, 148]]],
    [[[96, 98], [103, 120], [97, 138]], [[20, 140], [30, 152], [24, 166]], [[140, 146], [150, 158]]]);
  cabeco([[604, 178], [640, 140], [668, 122], [690, 82], [712, 74], [736, 98], [756, 128], [786, 142], [812, 176], [800, 194], [616, 194]],
    [[[712, 76], [736, 100], [756, 130], [786, 144], [812, 178], [800, 194], [746, 194], [736, 158], [716, 132], [722, 104]], [[668, 124], [680, 150], [666, 194], [642, 194], [652, 158]]],
    [[[712, 77], [716, 100], [708, 118], [716, 134]], [[650, 146], [646, 160]], [[766, 148], [772, 164]], [[690, 96], [697, 108]]]);
  cabeco([[836, 184], [862, 132], [886, 116], [898, 62], [922, 50], [948, 78], [958, 112], [990, 122], [1030, 150], [1030, 200], [840, 200]],
    [[[922, 52], [948, 80], [958, 114], [990, 124], [1030, 152], [1030, 200], [960, 200], [948, 160], [928, 122], [934, 84]], [[886, 118], [896, 144], [882, 198], [858, 198], [872, 156]]],
    [[[922, 53], [928, 78], [920, 100], [930, 122]], [[904, 74], [910, 90]], [[978, 136], [984, 152]], [[868, 140], [864, 152]]]);

  /* o chão, com a encosta do posto a subir ao meio */
  const terra = [[-30, 180], [60, 172], [150, 178], [232, 162], [306, 146], [356, 152], [404, 162], [440, 150], [470, 143], [506, 150], [548, 172], [610, 180], [700, 176], [800, 184], [900, 180], [1030, 188]];
  const aT = arestas([[-30, fundo], ...curva(terra, { por: 4 }), [1030, fundo]], 18);
  e.sombra(aT, C.erva[1], 0, -13, e.cor(aT, C.erva[0], reto), reto);
  e.linha(terra, 4.4, { entrada: 1, saida: 1, passo: 8 });
  // o primeiro plano, um tom abaixo, para o prado ter fundo e frente
  const frente = em([[-30, 622], [70, 604], [200, 628], [330, 652], [460, 636], [600, 654], [740, 694], [880, 726], [1030, 736]]);
  const aF = arestas([[-30, fundo], ...curva(frente, { por: 4 }), [1030, fundo]], 18);
  e.sombra(aF, '#94B25C', 0, -10, e.cor(aF, '#A8C468', reto), reto);
  e.linha(frente, 3.4, { entrada: 1, saida: 60, passo: 9 });
  // manchas de erva seca, a cera
  for (const p of [[[20, 260], [110, 236], [220, 226], [260, 252], [200, 286], [90, 300]], [[620, 330], [720, 306], [860, 320], [900, 352], [800, 384], [660, 372]], [[430, 470], [520, 452], [600, 520], [560, 596], [450, 620], [410, 556]], [[30, 470], [100, 440], [128, 500], [80, 560], [10, 556]], [[800, 480], [920, 452], [1010, 480], [1010, 570], [880, 572], [800, 530]]]) e.cor(em(p), 'cera-seco', { desvio: 0, vaguear: 6 });
  /* dobras do terreno, em vez de curvas de nível */
  dobra(e, em([[14, 246], [90, 218], [170, 214], [236, 232]]));
  dobra(e, em([[516, 196], [548, 192], [590, 206], [628, 236]]), { altura: 9 });
  dobra(e, em([[620, 316], [710, 292], [800, 298], [880, 326]]));
  dobra(e, em([[20, 420], [70, 396], [128, 402]]));
  dobra(e, em([[430, 500], [500, 474], [570, 486]]));
  dobra(e, em([[806, 470], [880, 446], [960, 456], [1010, 474]]));

  /* lagoa e ribeira */
  const lagoa = [[236, 186], [252, 172], [286, 165], [330, 166], [366, 172], [386, 184], [372, 196], [332, 199], [290, 201], [252, 198]];
  const rio = faixa(em(RIO), LARG_RIO);
  e.cor(rio.area, C.agua[0], { ...reto, desvio: 1 });
  const n = rio.meio.length;
  e.cor([...rio.dir, ...rio.dir.map(([x, y], i) => [x + (rio.esq[i][0] - x) * 0.3, y + (rio.esq[i][1] - y) * 0.3]).reverse()], C.agua[1], { ...reto, desvio: 0 });
  e.linha(rio.esq, 3.4, { ...reto, entrada: 6, saida: 2, passo: 7 }); e.linha(rio.dir, 3.8, { ...reto, entrada: 6, saida: 2, passo: 7 });
  for (const [t, d, l] of [[0.2, -0.1, 11], [0.32, 0.12, 13], [0.42, -0.14, 14], [0.52, 0.05, 15], [0.63, -0.12, 17], [0.72, 0.1, 18], [0.81, -0.1, 19], [0.92, 0.1, 20]]) {
    const i = Math.round(t * (n - 1)), [x, y] = rio.meio[i], w = LARG_RIO(t);
    e.brilho([[x + d * w - l / 2, y], [x + d * w - l / 6, y - 2.6], [x + d * w + l / 6, y + 1.4], [x + d * w + l / 2, y - 1]], 2.8);
  }
  e.forma(lagoa, C.agua[0], { sombras: [[C.agua[1], 0, -7]], largura: 3.8 });
  e.linha([[246, 205], [290, 209], [338, 206]], 2.4); e.brilho([[272, 188], [298, 186], [318, 189]], 2.8); e.brilho([[334, 182], [354, 182]], 2.4);

  /* caminhos: uma fita de terra clara com os passos a tinta */
  const terraBatida = (pts, larg) => e.cor(faixa(pts, larg, 12).area, '#F3E2B3', { ...reto, desvio: 0.8 });
  terraBatida(em(TRILHO), t => 9 + t * 5); passos(e, em(TRILHO), { cheio: 14, vazio: 11, largura: 4.2 });
  terraBatida(em(DESVIO), () => 9); passos(e, em(DESVIO), { cheio: 11, vazio: 9, largura: 3.6 });
  terraBatida(em(PASSADICO), () => 9); passos(e, em(PASSADICO), { cheio: 11, vazio: 9, largura: 3.6, de: 0.5 }); passos(e, em(PASSADICO), { cheio: 11, vazio: 9, largura: 3.6, ate: 0.2 });
  // pontão de madeira sobre a ribeira
  const dp = Y(316) - 316, pont = [[382, 306], [440, 306], [446, 324], [380, 325]].map(([x, y]) => [x, y + dp]);
  e.forma(arestas(pont, 5), '#E3BE86', { sombras: [['#B67F47', 0, 5]], largura: 3.6, ...reto });
  for (const x of [394, 405, 417, 429]) e.linha([[x, 307 + dp], [x + 1, 319 + dp]], 2.2, { entrada: 1, saida: 2 });
  e.linha([[380, 298 + dp], [412, 295 + dp], [444, 299 + dp]], 3.2); for (const x of [383, 412, 441]) e.linha([[x, 297 + dp], [x, 309 + dp]], 3, { entrada: 1, saida: 2 });

  /* estrada */
  const via = faixa(em(ESTRADA), LARG_ESTRADA);
  e.cor(via.area, C.estrada[0], { ...reto, desvio: 1 });
  e.cor([...via.esq, ...via.esq.map(([x, y], i) => [x + (via.dir[i][0] - x) * 0.2, y + (via.dir[i][1] - y) * 0.2]).reverse()], C.estrada[1], { ...reto, desvio: 0 });
  e.linha(via.esq, 4, { ...reto, entrada: 2, saida: 8, passo: 7 }); e.linha(via.dir, 3.6, { ...reto, entrada: 2, saida: 8, passo: 7 });
  passos(e, em(ESTRADA), { cheio: 16, vazio: 17, largura: 3, de: 0.02, ate: 0.86 });

  /* mata, penedos e bicho: de trás para a frente */
  mata(e, 198, Y(196), [[-34, 40, 24], [-8, 54, 28], [20, 42, 24]], { largura: 3.6 });
  mata(e, 858, Y(236), [[-34, 46, 26], [-6, 62, 30], [26, 52, 28], [54, 40, 24]], { largura: 4 });
  penedo(e, 566, Y(196), 0.72, { largura: 3.4 }); penedo(e, 592, Y(204), 0.5, { espelho: -1, largura: 3 });
  giesta(e, 430, Y(196), 0.72); urze(e, 612, Y(214), 0.72);
  mata(e, 70, Y(340), [[-46, 50, 30], [-12, 72, 36], [26, 60, 32], [56, 44, 28]], { largura: 4.4 });
  giesta(e, 150, Y(268)); giesta(e, 184, Y(276), 0.72);
  penedo(e, 214, Y(270), 0.8);
  mata(e, 474, Y(420), [[-24, 40, 26], [4, 56, 30], [32, 42, 24]], { forma: 'copa', cor: C.folhosa, cera: 'cera-folhosa' });
  mata(e, 930, Y(392), [[-52, 48, 30], [-18, 74, 38], [22, 64, 34], [56, 50, 30]], { largura: 4.6 });
  urze(e, 768, Y(352), 0.9); giesta(e, 736, Y(360), 0.85); penedo(e, 800, Y(364), 0.76, { espelho: -1 });
  mata(e, 286, Y(560), [[-26, 40, 26], [2, 56, 30], [30, 42, 26]], { forma: 'copa', cor: C.folhosa, cera: 'cera-folhosa' });
  for (const [x, y, k, l] of [[474, 520, 1, 1], [522, 530, 1.05, -1], [490, 554, 1.12, 1], [550, 506, 0.92, 1]]) ovelha(e, x, Y(y), k, l);
  cao(e, 566, Y(556), 0.95);
  mata(e, 62, Y(566), [[-40, 46, 30], [-6, 64, 34], [30, 50, 30]], { largura: 4.4, k: 0.94 });
  mata(e, 548, Y(668), [[-66, 50, 32], [-28, 78, 40], [16, 66, 36], [54, 52, 32]], { largura: 4.8 });
  penedo(e, 440, Y(660), 0.95); urze(e, 400, Y(668), 1.05);
  penedo(e, 936, Y(560), 1, { espelho: -1 }); giesta(e, 892, Y(568), 1.05); urze(e, 976, Y(570), 0.95);
  for (const [x, y, h] of [[330, 236, 8], [120, 214, 8], [512, 262, 8], [660, 344, 9], [930, 302, 9], [246, 402, 9], [130, 452, 9], [660, 640, 10], [700, 486, 9], [232, 640, 11], [980, 504, 10], [446, 466, 9], [858, 500, 10], [150, 656, 11], [60, 720, 12], [240, 742, 12], [420, 736, 12], [690, 744, 12], [900, 700, 12]]) tufo(e, x, Y(y), h);
});

/* ---------- a imagem ---------- */
const CERAS = { 'cera-sol': ['#FFE79A', 0.46, 30], 'cera-pinho': ['#3F7A52', 0.33, -35], 'cera-folhosa': ['#6A9A4B', 0.33, -35], 'cera-seco': ['#E3C877', 0.52, -14] };
export function pintarPaisagem(ctx, alto = false) {
  ctx.fillStyle = C.papel; ctx.fillRect(0, 0, W, alto ? H_ALTO : H);
  // o céu gasta-se a chegar à serra, como quem levanta a mão do lápis
  ctx.drawImage(folhaCera(W * 1.4, 280, '#8CC6DE', v => 0.74 - Math.max(0, v - 0.3) * 0.62, { angulo: -16, escala: 1.15 }), 0, 0, W, 200);
  const cor = Object.fromEntries(Object.entries(CERAS).map(([nome, [c, pressao, angulo]]) => {
    const p = ctx.createPattern(azulejoCera(c, pressao), 'repeat');
    p.setTransform(new DOMMatrix().rotate(angulo).scale(0.82));
    return [nome, p];
  }));
  for (const p of paisagem(alto)) {
    ctx.fillStyle = cor[p.cor] ?? p.cor;
    const d = new Path2D(p.d);
    if (!p.recorte) { ctx.fill(d); continue; }
    ctx.save(); ctx.clip(new Path2D(p.recorte)); ctx.fill(d, 'evenodd'); ctx.restore();
  }
}
const feitas = {};
/** Pinta a paisagem quando o navegador estiver livre e devolve o endereço da imagem (nulo sem canvas). */
export const imagemDaPaisagem = (alto = false) => (feitas[alto] ??= new Promise(resolver => {
  const pintar = () => {
    const c = document.createElement('canvas'); c.width = W * 2; c.height = (alto ? H_ALTO : H) * 2;
    const ctx = c.getContext('2d');
    if (!ctx) return resolver(null);
    ctx.scale(2, 2);
    pintarPaisagem(ctx, alto);
    c.toBlob(b => resolver(b && URL.createObjectURL(b)), 'image/jpeg', 0.9);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(pintar, { timeout: 500 }); else setTimeout(pintar, 60);
}));
