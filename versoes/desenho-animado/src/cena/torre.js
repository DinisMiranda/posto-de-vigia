/* A torre de vigia: gorda, de madeira, com um chapéu de telha maior do que ela. É a protagonista.
   A base fica em (0,0) e tudo cresce para cima (y negativo), à escala do mundo. */
import { elipse } from '../desenho/tinta.js';
import { poli, caixa, trave } from './formas.js';
import { interior } from './cabine.js';

export const TORRE = {
  piso: -280, peitoril: -350,
  vao: [-114, -500, 114, -350],     // a janela aberta: é o palco do vigia
  montantes: [-70, 70],
  pega: [-52, -690],                // onde a manga de vento prende no mastro
  topo: -708,
};

const TELHAS = 11, ABA = 224;
function contornoTelhado() {
  const encosta = [[-ABA - 5, -508], [-ABA, -516], [-182, -528], [-138, -555], [-100, -594], [-76, -630]];
  const pts = [], l = ABA * 2 / TELHAS;
  const lado = q => { for (let i = 1; i < q.length; i++) for (let k = 0; k < 6; k++) pts.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k / 6, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k / 6]); };
  lado(encosta); lado([[-76, -630], [76, -631]]); lado(encosta.map(([x, y]) => [-x, y]).reverse());
  // a barra de telhas, da direita para a esquerda
  for (let i = 0; i < TELHAS; i++) for (let k = 0; k < 8; k++) { const t = k / 8; pts.push([ABA - (i + t) * l, -504 + 15 * Math.sin(Math.PI * t) ** 0.7]); }
  pts.reto = true;
  return pts;
}

export function pernas(e) {
  // contraventamento, atrás e à sombra
  const lado = y => 98 + (138 - 98) * (y + 256) / 256;
  for (const [a, b] of [[-256, -176], [-164, -90], [-78, -6]]) {
    e.forma(trave(-lado(a) + 6, a, lado(b) - 6, b, 11), 'madeira2', { largura: 3.6 });
    e.forma(trave(lado(a) - 6, a, -lado(b) + 6, b, 11), 'madeira2', { largura: 3.6 });
  }
  // escada de mão
  const esc = (x, y) => x + 6 * (y + 256) / 256;
  for (let y = -240; y < 0; y += 27) e.forma(poli([[esc(12, y), y - 3], [esc(52, y), y - 4], [esc(52, y), y + 4], [esc(12, y), y + 5]]), 'parede', { largura: 2.8 });
  for (const x of [10, 54]) e.forma(trave(esc(x, -262), -262, esc(x, 6), 6, 9), 'parede', { sombras: [['parede2', 4, 0]], largura: 3.4 });
  // travessas
  for (const y of [-170, -84]) {
    e.forma(poli([[-lado(y) - 14, y - 9], [lado(y) + 14, y - 10], [lado(y) + 14, y + 9], [-lado(y) - 14, y + 9]]), 'madeira', { sombras: [['madeira2', 0, 7]], largura: 5 });
    e.linha([[-60, y - 1], [-22, y], [6, y - 1]], 2.4); e.linha([[78, y + 1], [104, y]], 2.4);
  }
  // sapatas de granito
  for (const x of [-140, 140]) e.forma(poli([[x - 25, 8], [x - 21, -20], [x + 21, -21], [x + 26, 8]]), 'pedra', { sombras: [['pedra2', 9, 5]], largura: 5.5 });
  for (const s of [-1, 1]) {
    e.forma(trave(138 * s, -16, 98 * s, -262, 28, 24), 'madeira', { sombras: [['madeira2', 9, 0]], largura: 7 });
    e.linha([[s * 133 - 4, -40], [s * 127 - 4, -74]], 2.6); e.linha([[s * 119 - 4, -116], [s * 113 - 4, -154]], 2.6); e.linha([[s * 107 - 5, -192], [s * 103 - 5, -220]], 2.4);
    for (const y of [-170, -84]) e.ponto(lado(y) * s, y, 3.6);
    // mão-francesa
    e.forma(trave(s * 108, -208, s * 172, -262, 13), 'madeira', { sombras: [['madeira2', 0, 5]], largura: 4.6 });
  }
}

export function cabine(e, o = {}) {
  // mastro da manga e antena, por trás do telhado
  e.linha([[-50, -620], [-52, -706]], 6.6, { entrada: 1, saida: 3 }); e.ponto(-52, -707, 5.4);
  e.linha([[60, -620], [61, -690]], 5.6, { entrada: 1, saida: 5 });
  e.linha([[42, -674], [80, -676]], 4.4, { entrada: 3, saida: 4 }); e.linha([[48, -660], [74, -661]], 4.2, { entrada: 3, saida: 4 }); e.ponto(61, -691, 3.8);

  // paredes de tábua
  const parede = caixa(-152, -520, 152, -276, 3);
  const pp = e.cor(parede, 'parede');
  e.sombra(parede, 'parede2', 24, 0, pp);
  e.trama(poli([[-152, -520], [152, -520], [152, -474], [-152, -474]]), 'parede3', 0.26, { recorte: pp });
  for (const [a, b, y] of [[-146, -132, -404], [-146, -133, -444], [134, 147, -384], [133, 147, -430], [-146, -134, -364]]) e.linha([[a, y], [b, y]], 2.4, { suave: false });
  for (const [a, b, y] of [[-140, -58, -311], [30, 120, -310]]) e.linha([[a, y], [(a + b) / 2, y + 1], [b, y]], 2.4);
  e.contorno(parede, 7);

  // a janela: caixilho claro, para o olhar ir ter com o vigia
  const [x0, y0, x1, y1] = TORRE.vao;
  e.forma(caixa(x0 - 13, y0 - 12, x1 + 13, y1 + 6, 4), 'pano', { sombras: [['pano2', 6, 6]], largura: 5.6 });
  e.recortar(caixa(x0, y0, x1, y1, 2), () => interior(e, o));
  e.contorno(caixa(x0, y0, x1, y1, 2), 4.6);
}

export function caixilho(e) {
  const [, y0, , y1] = TORRE.vao;
  for (const x of TORRE.montantes) {
    e.forma(caixa(x - 5.5, y0 - 2, x + 5.5, y1 + 2, 1), 'pano', { sombras: [['pano2', 4, 0]], largura: 3.8 });
    e.linha([[x - 3.4, y0 + 14], [x - 3.2, y1 - 3]], 2, { cor: 'beira', entrada: 6, saida: 6, tremor: 0.3 });
  }
}

export function peitoril(e) {
  e.forma(caixa(-138, -352, 138, -336, 4), 'pano', { sombras: [['pano2', 0, 6]], largura: 5 });
  // a luz de dentro cai no parapeito
  e.linha([[-116, -346.6], [0, -347], [118, -346.6]], 3.4, { cor: 'beira', entrada: 12, saida: 16, tremor: 0.3 });
}

export function telhado(e) {
  const t = contornoTelhado();
  const pt = e.cor(t, 'telha');
  e.sombra(t, 'telha2', 44, 14, pt);
  // poucas telhas, para se ler o vermelho
  const l = ABA * 2 / TELHAS;
  for (let i = 1; i < TELHAS; i++) {
    const x = -ABA + i * l, z = (i * 7 % 3) * 7;
    e.linha([[x, -506], [x * 0.93, -522], [x * 0.86, -534 - z]], 3.2, { entrada: 3, saida: 12 });
  }
  for (const [x, y, w] of [[-124, -552, 22], [-62, -570, 24], [-6, -552, 24], [54, -574, 24], [112, -554, 22], [-28, -600, 20], [24, -606, 18]]) e.linha([[x - w / 2, y - 7], [x - w / 3, y + 3], [x, y + 6], [x + w / 3, y + 3], [x + w / 2, y - 7]], 3.2);
  e.brilho([[-146, -536], [-112, -562], [-88, -592]], 10);
  e.brilho([[-168, -527], [-160, -530]], 8, { entrada: 3, saida: 4 });
  e.contorno(t, 9);
  e.forma(caixa(-86, -641, 86, -621, 9), 'telha', { sombras: [['telha2', 10, 8]], largura: 6.4 });
  e.brilho([[-68, -633], [-36, -634]], 4.6);
}

export function varandim(e) {
  // vaso de giesta, para a torre ter dono
  const flor = (x, y, r) => { e.forma(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2, k = r * (0.62 + 0.42 * Math.abs(Math.cos(a * 2.5)) ** 0.7); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), 'giesta', { largura: 2.2, desvio: 0.6, suave: false }); e.ponto(x, y, 1.2, 'giesta2'); };
  e.forma([[-181, -310], [-192, -318], [-190, -331], [-181, -333], [-182, -345], [-171, -349], [-163, -354], [-154, -347], [-147, -346], [-147, -335], [-139, -329], [-141, -317], [-150, -309], [-165, -306]], 'pinho', { sombras: [['pinho2', 5, 6]], largura: 3.4 });
  for (const l of [[[-170, -312], [-174, -324], [-182, -330]], [[-162, -312], [-160, -328], [-154, -336]], [[-166, -314], [-167, -332], [-170, -340]]]) e.linha(l, 1.8, { entrada: 2, saida: 4 });
  for (const [x, y, r] of [[-183, -321, 5], [-177, -339, 4.4], [-165, -347, 5.2], [-152, -338, 4], [-148, -322, 5], [-165, -324, 5.4]]) flor(x, y, r);
  e.forma(poli([[-181, -309], [-149, -309], [-150, -302], [-180, -302]]), 'manga', { largura: 3.2 });
  e.forma(poli([[-178, -302], [-152, -302], [-155, -278], [-175, -278]]), 'manga2', { sombras: [['tronco2', 6, 0]], largura: 3.6 });

  for (const x of [-190, -127, -63, 0, 63, 127, 190]) e.forma(caixa(x - 6.5, -324, x + 6.5, -276, 1), 'parede', { sombras: [['parede2', 5, 0]], largura: 4 });
  e.forma(caixa(-204, -329, 204, -313, 7), 'parede', { sombras: [['parede2', 0, 6]], largura: 5.4 });
  e.linha([[-128, -324.4], [0, -324.8], [130, -324.4]], 3, { cor: 'beiraM', entrada: 24, saida: 30, tremor: 0.3 });
  const piso = poli([[-200, -282], [200, -283], [202, -256], [-202, -256]]);
  e.forma(piso, 'madeira', { sombras: [['madeira2', 0, 10]], largura: 7 });
  for (const x of [-150, -92, -30, 26, 84, 146]) e.linha([[x, -280], [x + 1, -266]], 2.6);
}

// em duas partes, porque o vigia fica no meio: atrás do caixilho e à frente da parede
export const torreTras = (e, o) => { pernas(e); cabine(e, o); };
export const torreFrente = e => { caixilho(e); peitoril(e); };
export const torreCima = e => { telhado(e); varandim(e); };
// a torre inteira; de perto, as pernas já não se veem
export function torre(e, { meio, frente, ...o } = {}, soCabine = false) { if (!soCabine) pernas(e); cabine(e, o); meio?.(); torreFrente(e); frente?.(); torreCima(e); }
