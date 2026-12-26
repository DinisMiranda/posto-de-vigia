/* Fundos das cenas dos desafios, pintados num canvas de 1200 x 700 com o estojo. */
import { arestas, curva, elipse, aleatorio } from './tinta.js';
import { estojo, folhaCera } from './pincel.js';

const reto = { suave: false };
const linhaDe = (pontos, baixo = 720) => arestas([[-30, baixo], ...pontos, [1230, baixo]], 14);
const colinas = (base, amp, f, fase) => Array.from({ length: 32 }, (_, i) => { const x = -30 + i * 41; return [x, base - amp * (0.5 + 0.5 * Math.sin(x * f + fase)) - amp * 0.2 * Math.sin(x * f * 2.7 + fase * 2)]; });
const alturaEm = (pontos, x) => pontos[Math.max(0, Math.min(pontos.length - 1, Math.round((x + 30) / 41)))][1];

/* ---------- peças que se repetem ---------- */
function encosta(e, pontos, cor, sombra, largura, funda = -12) {
  e.sombra(linhaDe(pontos), sombra, 0, funda, e.cor(linhaDe(pontos), cor, reto), reto);
  e.linha(pontos, largura, { entrada: 2, saida: 2 });
}
// a copa dos pinhais ao longe: só uns bicos a tinta
function pinhal(e, r, pontos, quantos, ate = 402) {
  for (let i = 0; i < quantos; i++) {
    const x = 20 + r() * 1160, y = alturaEm(pontos, x);
    if (y < ate) e.linha([[x - 9, y + 17], [x - 4, y + 9], [x, y + 15], [x + 5, y + 8], [x + 10, y + 16]], 2.3);
  }
}
function sol(e, x, y) {
  e.cera(elipse(x, y, 78, 74), '#FFE79A', 0.5, { angulo: 30 });
  e.forma(elipse(x, y, 34), '#FFC93F', { sombras: [['#F0A93A', 7, 7]], largura: 5 });
  for (let a = 0; a < 360; a += 30) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), l = a % 60 ? 13 : 19; e.linha([[x + c * 46, y + s * 46], [x + c * (46 + l), y + s * (46 + l)]], 4, { entrada: 3, saida: 7 }); }
}
function nuvem(e, x, y, k) {
  const p = [[-70, 8], [-62, -14], [-38, -18], [-26, -40], [6, -46], [30, -34], [38, -18], [62, -18], [74, 0], [66, 14], [0, 16]].map(([a, b]) => [x + a * k, y + b * k]);
  e.forma(p, '#FFFBF1', { sombras: [['#CFE0E6', 3, 12 * k]], largura: 3.2 + 1.4 * k });
}
// os barrocos de granito da serra, redondos e com uma racha
function barroco(e, x, y, k, virado = 1) {
  const p = pts => pts.map(([a, b]) => [x + a * k * virado, y + b * k]);
  e.forma(p([[-44, 4], [-48, -18], [-34, -40], [-8, -48], [22, -42], [42, -24], [46, 2], [20, 8], [-20, 8]]), '#D3CFC4', { sombras: [['#A9A9A6', 9 * k * virado, 9 * k]], largura: 2.6 + 1.6 * k });
  e.linha(p([[-6, -44], [2, -28], [-4, -14], [6, 0]]), 1.6 + k); e.brilho(p([[-36, -18], [-28, -32], [-16, -39]]), 3.4 * k);
}
// risquinhos de erva espalhados, sem ordem; `livre` diz onde não nascem
function ervinhas(e, r, quantas, livre = () => false, cor) {
  for (let i = 0; i < quantas; i++) {
    const x = r() * 1200, y = 432 + r() * 262, tres = r() < 0.5, h = 5 + (y - 400) / 34, o = cor ? { cor } : {};
    if (livre(x, y)) continue;
    e.linha([[x, y], [x - 2, y - h]], 2.2, o); e.linha([[x + 5, y + 1], [x + 7, y - h * 1.2]], 2.2, o); if (tres) e.linha([[x + 10, y], [x + 14, y - h * 0.8]], 2.2, o);
  }
}
const CHAO = [[-30, 416], [180, 408], [420, 414], [660, 405], [900, 413], [1230, 406]];
function erva(e, cor, sombra, pressao = 0.36) {
  e.sombra(linhaDe(CHAO), sombra, 0, -11, e.cor(linhaDe(CHAO), cor, reto), reto);
  e.cera(arestas([[-20, 560], [520, 640], [1220, 540], [1220, 710], [-20, 710]], 20), sombra, pressao, { angulo: 8, ...reto });
  e.linha(CHAO, 4.6, { entrada: 2, saida: 2 });
}

/* ---------- de dia: merendas, trilho e estrada ---------- */
function dia(ctx, e, r, { sol: [sx, sy], nuvens, longe, perto }) {
  ctx.fillStyle = '#F0E7D5'; ctx.fillRect(0, 0, 1200, 700);
  ctx.drawImage(folhaCera(1200, 430, '#8CC6DE', v => 0.9 - Math.max(0, v - 0.4) * 1.05, { angulo: -18 }), 0, 0);
  sol(e, sx, sy);
  for (const n of nuvens) nuvem(e, ...n);
  encosta(e, longe, '#B3D2AE', '#93BBA0', 3.4, -13);
  encosta(e, perto, '#86BC74', '#5F9A5E', 4);
  pinhal(e, r, perto, 26);
  erva(e, '#E9CF83', '#CDB05F');
}

function clareira(ctx, e, r) {
  dia(ctx, e, r, { sol: [830, 296], nuvens: [[300, 292, 0.95], [1130, 262, 0.7]], longe: colinas(362, 58, 0.0052, 1.2), perto: colinas(392, 40, 0.0088, 4) });
  const terra = [[452, 508], [500, 474], [620, 458], [760, 456], [900, 468], [984, 496], [972, 528], [880, 548], [720, 556], [560, 548], [474, 532]];
  e.sombra(terra, '#DDBE8B', 0, -9, e.cor(terra, '#F1DDB4'));
  e.linha([[466, 526], [540, 548], [690, 558]], 3); e.linha([[760, 557], [886, 549], [968, 530], [984, 506]], 3); e.linha([[456, 500], [492, 476], [560, 464]], 2.6);
  for (const [x, y] of [[560, 532], [700, 540], [742, 520], [860, 532], [930, 508], [520, 500]]) e.linha([[x, y], [x + 8, y - 2]], 2.3);
  ervinhas(e, r, 46, (x, y) => Math.hypot((x - 718) / 290, (y - 506) / 62) < 1);
}

// o trilho desce da serra em curva e alarga à medida que chega cá abaixo
const ESQ = curva([[566, 409], [588, 436], [552, 466], [486, 502], [476, 548], [540, 590], [646, 620], [708, 654], [702, 712]], { por: 8 });
const DIR = curva([[604, 409], [640, 436], [612, 472], [566, 506], [562, 538], [640, 566], [786, 596], [896, 644], [908, 712]], { por: 8 });
const noTrilho = (x, y) => {
  const lado = pts => pts.reduce((a, p) => (Math.abs(p[1] - y) < Math.abs(a[1] - y) ? p : a))[0];
  return x > lado(ESQ) - 22 && x < lado(DIR) + 12;
};
function trilho(ctx, e, r) {
  const perto = colinas(394, 46, 0.0074, 2.2);
  dia(ctx, e, r, { sol: [724, 292], nuvens: [[212, 282, 0.8], [880, 268, 0.62]], longe: colinas(356, 72, 0.0061, 0.2), perto });
  for (const [x, k, v] of [[286, 0.6, 1], [336, 0.42, -1], [812, 0.7, -1], [866, 0.45, 1]]) barroco(e, x, 420, k, v);
  const terra = [...ESQ, ...[...DIR].reverse()];
  e.sombra(terra, '#D9B988', -7, 0, e.cor(terra, '#F1DDB4', reto), reto);
  e.linha(ESQ, 3.6, { entrada: 6, saida: 2 }); e.linha(DIR, 3.6, { entrada: 6, saida: 2 });
  for (const [x, y, l] of [[594, 452, 9], [540, 500, 10], [506, 548, 12], [590, 584, 12], [664, 606, 14], [742, 630, 14], [812, 660, 16], [744, 684, 16], [846, 694, 14], [700, 598, 10]]) e.linha([[x, y], [x + l, y - 2]], 2.4);
  for (const [x, y, t] of [[640, 590, 5], [770, 652, 6], [520, 528, 4], [600, 480, 3.4], [828, 682, 6]]) e.forma(elipse(x, y, t * 1.5, t), '#D3CFC4', { sombras: [['#A9A9A6', 2, 2]], largura: 2.2, desvio: 0.4 });
  barroco(e, 1118, 566, 0.62, -1); barroco(e, 60, 548, 0.8);
  ervinhas(e, r, 52, noTrilho);
}

function estrada(ctx, e, r) {
  dia(ctx, e, r, { sol: [392, 298], nuvens: [[590, 272, 0.78], [262, 286, 0.5]], longe: colinas(358, 64, 0.0056, 3.1), perto: colinas(392, 44, 0.0092, 0.6) });
  const cima = [[-30, 521], [180, 512], [440, 500], [760, 487], [1000, 478], [1230, 469]], baixo = [[-30, 602], [180, 592], [440, 580], [760, 569], [1000, 563], [1230, 558]];
  const faixaDe = (a, b) => [...a, ...[...b].reverse()], desce = (pts, d) => pts.map(([x, y]) => [x, y + d]);
  e.cor(faixaDe(desce(cima, -15), desce(baixo, 20)), '#F1DDB4', reto); e.linha(desce(baixo, 20), 3, { entrada: 2, saida: 2 }); e.linha(desce(cima, -15), 2.6, { entrada: 2, saida: 2 });
  const alcatrao = faixaDe(cima, baixo);
  e.sombra(alcatrao, '#686B74', 0, -9, e.cor(alcatrao, '#83868D', reto), reto);
  e.cera(alcatrao, '#686B74', 0.3, { angulo: -3, ...reto });
  e.linha(cima, 4.4, { entrada: 2, saida: 2 }); e.linha(baixo, 5, { entrada: 2, saida: 2 });
  const meio = x => 561 - (x + 30) * 0.0366;
  for (let x = 6; x < 1200; x += 74) e.linha([[x, meio(x)], [x + 42, meio(x + 42)]], 5.4, { cor: '#FFFBF1', entrada: 2, saida: 3, tremor: 0.5 });
  barroco(e, 118, 470, 0.55);
  ervinhas(e, r, 50, (x, y) => y > 446 && y < 640 - x * 0.036);
}

/* ---------- de noite: o parque de campismo ---------- */
function campismo(ctx, e, r) {
  ctx.fillStyle = '#2B4A73'; ctx.fillRect(0, 0, 1200, 700);
  ctx.drawImage(folhaCera(1200, 430, '#1F3A63', v => 0.82 - v * 1.05, { angulo: -18 }), 0, 0);
  ctx.drawImage(folhaCera(1200, 430, '#4A6C98', v => v * 0.92 - 0.12, { angulo: -18 }), 0, 0);
  for (let i = 0; i < 34; i++) {
    const x = 18 + (i * 137.5) % 1170, y = 92 + (i * 83.7) % 190;
    if (Math.hypot(x - 1010, y - 158) < 92 || Math.hypot(x - 640, y - 140) < 84) continue;
    if (i % 5 === 0) { const t = 7 + i % 3; e.forma(arestas([[x, y - t], [x + t * 0.28, y - t * 0.28], [x + t, y], [x + t * 0.28, y + t * 0.28], [x, y + t], [x - t * 0.28, y + t * 0.28], [x - t, y], [x - t * 0.28, y - t * 0.28]], 2), '#FFE9A8', { largura: 1.8, desvio: 0.4, ...reto }); } else e.cor(elipse(x, y, 1.6 + r() * 1.4, 1.6 + r() * 1.2, { n: 8 }), '#F9E9B0', { desvio: 0 });
  }
  // a lua, com o halo a cera
  e.cera(elipse(1010, 158, 82, 78), '#6C8CB4', 0.42, { angulo: 26 });
  e.forma(elipse(1010, 158, 38), '#F9EBC0', { sombras: [['#DDBF7A', 8, 7]], largura: 5 });
  e.linha([[996, 146], [1002, 142], [1008, 146]], 2.4); e.linha([[1016, 168], [1023, 165], [1028, 169]], 2.4); e.linha([[994, 170], [999, 168]], 2.2);

  encosta(e, colinas(352, 74, 0.0058, 2.4), '#46689A', '#36557F', 3.4, -13);
  const perto = colinas(394, 42, 0.0094, 5);
  encosta(e, perto, '#3B7170', '#2C5859', 4);
  pinhal(e, r, perto, 26, 404);
  erva(e, '#6F9478', '#54775F', 0.42);

  // terreiro das tendas e, à roda de cada lume, o chão que ele alumia: cor lisa, sem brilho
  const terra = [[300, 536], [380, 506], [560, 496], [800, 498], [1020, 520], [1150, 556], [1130, 592], [960, 612], [700, 622], [470, 614], [330, 580]];
  e.sombra(terra, '#8D8A66', 0, -9, e.cor(terra, '#A8A47A'));
  e.linha([[318, 566], [420, 606], [610, 620]], 2.8); e.linha([[742, 621], [960, 612], [1112, 594], [1146, 566]], 2.8);
  for (const [x, y, w, h] of [[230, 594, 118, 26], [530, 603, 78, 17], [1060, 548, 58, 13]]) { e.cor(elipse(x, y, w, h), '#D9BE79'); e.cera(elipse(x, y, w * 1.25, h * 1.4), '#D9BE79', 0.4, { angulo: 10 }); }
  for (const [x, y] of [[640, 560], [742, 590], [470, 580], [880, 584], [986, 596], [660, 520]]) e.linha([[x, y], [x + 9, y - 2]], 2.3);
  ervinhas(e, r, 40, (x, y) => Math.hypot((x - 725) / 440, (y - 558) / 70) < 1 || Math.hypot((x - 230) / 130, (y - 594) / 32) < 1);
}

const FUNDOS = { clareira, trilho, estrada, campismo };
/** Céu, encosta e chão lisos, para a cena já se perceber enquanto a imagem não chega. */
const LISO_DIA = ['#A9D3E2', '#86BC74', '#E9CF83'];
export const LISO = { clareira: LISO_DIA, trilho: LISO_DIA, estrada: LISO_DIA, campismo: ['#2B4A73', '#3B7170', '#6F9478'] };
export const pintarFundo = (ctx, tipo) => FUNDOS[tipo](ctx, estojo(ctx, { semente: 5 }), aleatorio(12));

// pinta uma vez cada fundo e devolve um endereço de imagem para o SVG
const feitos = new Map();
export function fundo(tipo) {
  if (!feitos.has(tipo)) {
    feitos.set(tipo, new Promise(resolver => {
      const c = document.createElement('canvas'); c.width = 2400; c.height = 1400;
      const ctx = c.getContext('2d');
      if (!ctx) return resolver(null);
      ctx.scale(2, 2);
      pintarFundo(ctx, tipo);
      c.toBlob(b => resolver(b && URL.createObjectURL(b)), 'image/jpeg', 0.9);
    }));
  }
  return feitos.get(tipo);
}
