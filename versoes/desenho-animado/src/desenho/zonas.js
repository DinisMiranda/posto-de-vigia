/* As cinco zonas do mapa, cada uma um desenho pequeno que se reconhece de longe, e a torre do posto.
   Caixa de -88..88 por -92..52, com o centro da zona em (0,0) e o chão à volta de y = 38.
   Há duas versões de cada uma: a tinta e cor, e o esboço a lápis azul (zona ainda fechada). */
import { arestas, curva, elipse, reamostrar, retangulo } from './tinta.js';
import { desenho } from './svg.js';
import { esboco } from './lapis.js';
import { brilhoDe4 } from './cabine.js';
import { leve } from './paisagem.js';

const reto = { suave: false };
const M = { claro: '#EFD3A0', meio: '#D9A96B', escuro: '#B67F47', tronco: '#8B5A30' };

const RECEITAS = {
  // mesa de merendas à sombra de um carvalho, com a toalha e o cesto
  merendas: e => {
    e.riscos(-52, 92, 46, { altura: 8, espaco: 11 });
    e.forma(arestas([[-68, 30], [-63, -14], [-76, -36], [-66, -40], [-56, -22], [-42, -42], [-33, -38], [-49, -10], [-45, 30]], 5), M.escuro, { sombras: [[M.tronco, 7, 0]], largura: 4.6, ...reto });
    e.linha([[-58, 16], [-57, 2]], 2.3); e.linha([[-53, 24], [-53, 12]], 2.2);
    e.forma([[-88, -34], [-93, -52], [-82, -66], [-70, -68], [-62, -84], [-42, -91], [-24, -84], [-8, -87], [8, -76], [10, -62], [20, -50], [11, -35], [-8, -31], [-26, -38], [-46, -29], [-64, -36], [-76, -27]], '#9CC462', { sombras: [['#74A04C', 12, 13]], largura: 5.2 });
    for (const [x, y] of [[-70, -50], [-46, -68], [-18, -64], [-38, -47], [-4, -49]]) e.linha([[x - 8, y + 3], [x - 3, y - 4], [x + 1, y + 2], [x + 6, y - 5], [x + 10, y + 2]], 2.5);
    e.brilho([[-83, -46], [-79, -58], [-70, -62]], 5);
    // banco de trás
    e.forma(arestas([[-22, -23], [62, -23], [68, -15], [-28, -15]], 6), M.meio, { largura: 3.4, ...reto });
    // pés em A, a travessa e o banco da frente
    for (const x of [-20, 58]) {
      e.forma(arestas([[x - 3, 12], [x + 7, 12], [x + 22, 42], [x + 11, 42]], 5), M.tronco, { largura: 3.4, ...reto });
      e.forma(arestas([[x + 3, 12], [x - 7, 12], [x - 22, 42], [x - 11, 42]], 5), M.escuro, { largura: 3.6, ...reto });
    }
    // tampo largo, com a espessura à frente
    e.cor(arestas([[-40, 5], [88, 5], [87, 15], [-39, 15]], 6), M.meio, reto);
    e.cor(arestas([[-26, -15], [70, -15], [88, 5], [-40, 5]], 6), M.claro, reto);
    e.linha([[-31, -8], [8, -8.6]], 2.3); e.linha([[-30, -1.6], [-4, -2]], 2.2); e.linha([[62, -8.4], [76, -8]], 2.3); e.linha([[64, -1], [80, -1.6]], 2.2);
    // toalha aos quadrados, a cair para a frente
    e.cor(arestas([[16, -15], [48, -15], [56, 5], [56, 24], [14, 24], [14, 5]], 6), '#FFFBF1', { ...reto, desvio: 0.5 });
    for (const [a, b] of [[25, 25], [37, 41]]) { e.linha([[a, -15], [b, 5]], 5, { cor: '#8CC6DE', entrada: 1, saida: 1, tremor: 0.2 }); e.linha([[b, 5], [b, 24]], 5, { cor: '#5E9DBB', entrada: 1, saida: 1, tremor: 0.2 }); }
    e.linha([[15, -7], [51, -7]], 4, { cor: '#8CC6DE', entrada: 1, saida: 1, tremor: 0.2 }); e.linha([[14, 14.6], [56, 14.6]], 5, { cor: '#5E9DBB', entrada: 1, saida: 1, tremor: 0.2 });
    e.linha([[14, 5], [14, 24], [56, 24], [56, 5]], 3, { suave: false, entrada: 2, saida: 2 }); e.linha([[16, -15], [14, 5]], 2.4); e.linha([[48, -15], [56, 5]], 2.4); e.linha([[14, 5], [56, 5]], 2.4);
    e.linha([[-40, 5], [14, 5]], 3); e.linha([[56, 5], [88, 5]], 3);
    e.contorno(arestas([[-26, -15], [70, -15], [88, 5], [87, 15], [57, 15.4], [14, 15.4], [-39, 15], [-40, 5]], 6), 4.8, reto);
    // cesto do lanche e uma bilha
    e.linha([[-24, -18], [-22, -34], [-9, -38], [3, -33], [4, -18]], 3.8);
    e.forma([[-29, -21], [9, -21], [5, -3], [-24, -3]], '#C98B4E', { sombras: [['#9A6430', 7, 4]], largura: 3.8 });
    e.linha([[-26, -12], [7, -12]], 2.4); e.linha([[-16, -20], [-14, -4]], 2.3); e.linha([[-4, -20], [-5, -4]], 2.3);
    e.forma([[60, -6], [58, -18], [63, -24], [63, -31], [72, -31], [72, -24], [77, -18], [75, -6]], '#86CDBF', { sombras: [['#3F877F', 4, 2]], largura: 3.2 }); e.brilho([[62, -16], [62, -10]], 3);
    e.forma(arestas([[-44, 26], [92, 26], [96, 33], [96, 38], [-48, 38], [-48, 33]], 6), M.claro, { sombras: [[M.meio, 0, 5]], largura: 4.4, ...reto });
    e.linha([[-30, 31], [10, 31]], 2.2); e.linha([[52, 31.4], [80, 31]], 2.2);
  },

  // tenda aberta, com a mochila à porta e um pinheiro por trás
  campismo: e => {
    e.riscos(-62, 84, 38, { altura: 10, espaco: 10 });
    e.forma(arestas([[56, 24], [57, -20], [66, -20], [67, 24]], 5), M.escuro, { largura: 3.6, ...reto });
    for (const [t, b, m] of [[-62, -6, 30], [-88, -34, 23]]) { e.forma([[61, t], [61 + m * 0.42, t + (b - t) * 0.55], [61 + m, b], [61 + m * 0.4, b + 5], [61, b + 1], [61 - m * 0.4, b + 6], [61 - m, b], [61 - m * 0.42, t + (b - t) * 0.55]], '#6FAE6B', { sombras: [['#4C8A5A', 8, 6]], largura: 4.2 }); e.linha([[54, b - 10], [59, b - 17], [65, b - 11]], 2.3, { passo: 3 }); }
    // espias
    e.linha([[-20, -60], [-62, -8], [-86, 34]], 2.4, { entrada: 2, saida: 3 }); e.linha([[-88, 28], [-84, 40]], 4.6, { entrada: 2, saida: 2 });
    e.linha([[46, -50], [74, 2], [90, 30]], 2.4, { entrada: 2, saida: 3 }); e.linha([[92, 25], [88, 36]], 4.6, { entrada: 2, saida: 2 });
    const lado = arestas([[-20, -62], [46, -52], [80, 26], [22, 40]], 6), frente = arestas([[-20, -62], [22, 40], [-68, 36]], 6);
    e.forma(lado, '#86CDBF', { sombras: [['#5BA99D', 0, 16]], largura: 4.8, ...reto });
    e.cor(arestas([[-13, -44], [53, -36], [60, -20], [-5, -25]], 6), '#F8CD48', { ...reto, desvio: 0.8 }); e.linha([[-12, -44], [53, -36]], 2.6); e.linha([[-5, -25], [60, -20]], 2.6);
    e.linha([[13, -56], [30, -10], [50, 33]], 2.3, { entrada: 8, saida: 14 });
    e.forma(frente, '#B4E4D9', { sombras: [['#86CDBF', 8, 0]], largura: 5.4, ...reto });
    e.forma(arestas([[-21, -34], [4, 39], [-44, 37]], 5), '#4A3027', { sombras: [['#2E1C17', 6, -4]], largura: 3.6, ...reto });
    e.forma([[-21, -36], [-28, -8], [-32, 16], [-46, 37], [-58, 36], [-44, 4]], '#D6F0E9', { sombras: [['#A5DACE', 4, 6]], largura: 3.4 });
    e.linha([[-14, 38], [-20, 18]], 2.2, { cor: '#8A6A55' });
    e.brilho([[-30, -30], [-42, 0]], 5);
    // mochila encostada
    e.forma([[24, 44], [21, 22], [28, 8], [42, 5], [55, 10], [60, 24], [58, 45], [40, 48]], '#B98BC4', { sombras: [['#8F63A0', 7, 5]], largura: 4.4 });
    e.forma([[29, 43], [29, 30], [40, 27], [52, 30], [52, 44], [40, 46]], '#CFA8D8', { sombras: [['#A678B4', 4, 3]], largura: 3 });
    e.linha([[27, 18], [41, 15], [56, 19]], 2.8); e.linha([[34, 6], [36, -1], [45, -2], [48, 5]], 3.2);
  },

  // tabuleta com uma bota pintada
  trilho: e => {
    e.riscos(-44, 58, 40, { altura: 9, espaco: 10 });
    e.forma(arestas([[-6, 42], [-5, -84], [8, -86], [10, 41]], 6), M.escuro, { sombras: [[M.tronco, 6, 0]], largura: 4.6, ...reto });
    e.linha([[1, 24], [2, 8]], 2.2); e.linha([[4, -4], [3, -10]], 2.2);
    const tabua = arestas([[-88, -43], [-60, -72], [66, -77], [70, -13], [-56, -11]], 6);
    e.forma(tabua, M.claro, { sombras: [[M.meio, 5, 8]], largura: 5.6, ...reto });
    e.linha([[-56, -29], [-36, -31]], 2.3); e.linha([[34, -55], [60, -56]], 2.3); e.linha([[38, -27], [56, -28]], 2.3); e.linha([[-62, -52], [-44, -54]], 2.2);
    e.ponto(-50, -63, 2.4); e.ponto(60, -67, 2.4); e.ponto(-48, -19, 2.4); e.ponto(61, -22, 2.4);
    // a bota
    e.forma([[-24, -65], [-5, -67], [3, -65], [4, -50], [16, -44], [29, -40], [33, -30], [30, -25], [-26, -24], [-28, -40]], '#C98B4E', { sombras: [['#9A6430', 5, 5]], largura: 4 });
    e.forma(arestas([[-30, -27], [33, -29], [34, -20], [-6, -20], [-8, -17], [-29, -18]], 4), '#4A4240', { largura: 2.6, ...reto, desvio: 0.6 });
    for (const [a, b] of [[[-6, -58], [4, -60]], [[-6, -51], [6, -53]], [[-2, -44], [11, -48]]]) e.linha([a, b], 2.6, { cor: '#FFFBF1', entrada: 1, saida: 2 });
    e.linha([[-25, -57], [-14, -56], [-7, -62]], 2.4); e.linha([[-24, -36], [-14, -33], [-4, -38]], 2.3);
    // pedra e ervas ao pé
    e.forma([[-50, 42], [-53, 28], [-42, 17], [-26, 15], [-13, 24], [-11, 38], [-20, 44]], '#D3CFC4', { sombras: [['#A9A9A6', 9, 6]], largura: 4.2 });
    e.linha([[-38, 24], [-32, 30], [-35, 37]], 2.4); e.brilho([[-47, 30], [-41, 22]], 4);
    for (const [x, dx, h] of [[18, -5, 20], [26, 1, 27], [34, 8, 22], [42, 12, 14]]) e.forma([[x - 3.4, 43], [x + dx * 0.35 - 3, 43 - h * 0.55], [x + dx, 43 - h], [x + dx * 0.4 + 3.4, 43 - h * 0.5], [x + 3.4, 43]], '#8DB163', { largura: 2.4, desvio: 0.6 });
  },

  // o carro das férias, carregado, a subir a serra
  estrada: e => {
    e.riscos(-74, 84, 38, { altura: 9, espaco: 10 });
    // bagagem no tejadilho
    e.forma(retangulo(-14, -64, 20, -46, 4), '#C98B4E', { sombras: [['#9A6430', 5, 4]], largura: 3.6, ...reto }); e.linha([[-4, -63], [-4, -47]], 2.4); e.linha([[11, -63], [11, -47]], 2.4);
    e.forma([[24, -48], [23, -57], [30, -61], [48, -60], [53, -54], [50, -47]], '#F8CD48', { sombras: [['#DDA526', 3, 5]], largura: 3.4 }); e.linha([[33, -60], [32, -48]], 2.4); e.linha([[43, -60], [43, -48]], 2.4);
    e.linha([[-26, -44], [12, -46], [58, -44]], 4, { entrada: 2, saida: 3 });
    const corpo = [[-80, 20], [-82, 2], [-78, -7], [-64, -12], [-44, -15], [-34, -33], [-26, -41], [0, -43], [42, -42], [56, -38], [66, -18], [76, -11], [80, 2], [79, 20], [60, 25], [-60, 25]];
    e.forma(corpo, '#5E9DBB', { sombras: [['#3E7694', 5, 13]], largura: 5.6 });
    e.forma(arestas([[-35, -14], [-24, -34], [-1, -36], [-1, -14]], 4), '#D6ECF3', { sombras: [['#A9CFDD', 4, 4]], largura: 3.4, ...reto });
    e.forma(arestas([[8, -14], [8, -36], [42, -35], [53, -15]], 4), '#D6ECF3', { sombras: [['#A9CFDD', 4, 4]], largura: 3.4, ...reto });
    e.brilho([[-24, -18], [-14, -31]], 3.8); e.brilho([[18, -18], [28, -31]], 3.8); e.brilho([[25, -18], [32, -27]], 2.4);
    e.linha([[3, -34], [4, 18]], 2.8); e.linha([[-38, -12], [-40, 16]], 2.6); e.linha([[-8, -5], [-1, -5.4]], 3.2, { entrada: 1, saida: 1 }); e.linha([[42, -5], [49, -5.4]], 3.2, { entrada: 1, saida: 1 });
    e.brilho([[-72, -3], [-58, -7], [-48, -8]], 4);
    e.forma(elipse(-75, 3, 6.4, 7, { n: 14 }), '#FFE9A8', { largura: 3, desvio: 0.5 });
    e.forma(retangulo(-88, 13, -56, 21, 4), '#E3E5E0', { sombras: [['#A9B2AF', 0, 4]], largura: 3, ...reto }); e.forma(retangulo(58, 13, 87, 21, 4), '#E3E5E0', { sombras: [['#A9B2AF', 0, 4]], largura: 3, ...reto });
    for (const x of [-46, 46]) { e.forma(elipse(x, 23, 17, 17, { n: 26 }), '#4A4240', { sombras: [['#2E2624', 5, 4]], largura: 4.4 }); e.forma(elipse(x, 23, 7.6, 7.6, { n: 14 }), '#E3E5E0', { sombras: [['#A9B2AF', 2.6, 2.6]], largura: 2.8, desvio: 0.4 }); }
  },

  // pinheiros plantados em linha, todos iguais, e os toros cortados
  floresta: e => {
    e.riscos(-76, 84, 42, { altura: 8, espaco: 11 });
    for (const [y, a, b] of [[-16, -66, 70], [10, -74, 78], [36, -80, 40]]) e.linha([[a, y + 3], [(a + b) / 2, y + 4.4], [b, y + 2.4]], 6, { cor: '#C7A457', entrada: 14, saida: 24, tremor: 0.6, passo: 7 });
    const pinho = (x, y, k) => {
      e.linha([[x, y + 1], [x, y - 12 * k]], 6 * k, { cor: M.tronco, entrada: 1, saida: 1, tremor: 0 });
      e.forma([[x, y - 62 * k], [x + 6 * k, y - 42 * k], [x + 11 * k, y - 26 * k], [x + 16 * k, y - 9 * k], [x + 5 * k, y - 5 * k], [x - 5 * k, y - 6 * k], [x - 16 * k, y - 9 * k], [x - 11 * k, y - 26 * k], [x - 6 * k, y - 42 * k]], '#6FAE6B', { sombras: [['#4C8A5A', 7 * k, 3 * k]], largura: 3.6, passo: 4.4 });
      e.linha([[x - 7 * k, y - 20 * k], [x - 3 * k, y - 25 * k], [x + 1.5 * k, y - 20 * k]], 2.1, { passo: 3 });
    };
    for (const x of [-54, -20, 14, 48]) pinho(x, -16, 0.92);
    for (const x of [-60, -24, 12, 48]) pinho(x, 10, 1);
    for (const x of [-66, -28, 10]) pinho(x, 37, 1.08);
    // toros empilhados, com os anéis à vista
    for (const [x, y] of [[43, 33], [66, 32], [54, 16]]) {
      e.forma(arestas([[x - 4, y - 11], [x + 18, y - 15], [x + 24, y + 4], [x + 4, y + 10]], 5), M.escuro, { sombras: [[M.tronco, 0, 8]], largura: 3.6, ...reto });
      e.forma(elipse(x, y, 10.4, 11, { n: 18 }), M.claro, { sombras: [[M.meio, 3, 3]], largura: 3.6 });
      e.linha(elipse(x + 0.6, y, 5, 5.2, { n: 12, de: 30, ate: 330 }), 1.9);
    }
  },
};

let k = 600;
export const ZONA_DESENHO = Object.fromEntries(Object.entries(RECEITAS).map(([id, r]) => [id, { cor: desenho(++k, e => r(leve(e))), lapis: esboco(++k, r) }]));

/* ---------- a torre do posto ---------- base em (0,0), telhado encarnado bem à vista */
export const TORRE = desenho(690, estojo => {
  const e = leve(estojo);
  e.riscos(-22, 30, 3, { altura: 7 });
  for (const s of [-1, 1]) e.linha([[s * 19, 3], [s * 11, -50]], 5.4, { entrada: 2, saida: 2, tremor: 0.4 });
  e.linha([[-16, -14], [12, -36]], 2.8); e.linha([[16, -14], [-12, -36]], 2.8); e.linha([[-17, -12], [17, -12]], 3.2, { entrada: 2, saida: 2 });
  e.forma(retangulo(-25, -56, 25, -49, 2), M.claro, { sombras: [[M.escuro, 0, 4]], largura: 3.6, ...reto });
  e.forma(retangulo(-19, -80, 19, -55, 2), '#F8F0E1', { sombras: [['#DCCDB4', 7, 0]], largura: 4, ...reto });
  for (const x of [-15.5, -4.6, 6.4]) e.forma(retangulo(x, -76, x + 8.6, -63, 1.4), '#8CC6DE', { largura: 2.5, ...reto, desvio: 0.5 });
  e.linha([[0, -100], [0, -118]], 2.8, { entrada: 2, saida: 2 }); e.forma([[1, -118], [16, -114], [22, -110], [14, -107], [1, -106]], '#F8CD48', { sombras: [['#DDA526', 0, 4]], largura: 2.6, desvio: 0.6 });
  e.forma(arestas([[-31, -79], [-14, -101], [14, -101], [31, -79]], 4), '#E04A3A', { sombras: [['#B3342A', 10, 3]], largura: 4.8, ...reto });
  e.linha([[-14, -89], [-4, -88]], 2.2); e.linha([[4, -94], [12, -93]], 2.2); e.linha([[-2, -83], [10, -83]], 2.2);
  e.brilho([[-21, -85], [-13, -96]], 4.4);
});

/* ---------- Meia Encosta ---------- a faixa de folhosas plantada em março (Diário da Época).
   Caixa de -104..104 por -52..52: arvorezinhas novas com o tutor, dentro de uma cerca a tracejado. */
export const MEIA_ENCOSTA = desenho(695, estojo => {
  const e = leve(estojo);
  const cerca = [[-98, 6], [-84, -26], [-40, -42], [20, -44], [72, -34], [98, -8], [92, 26], [48, 42], [-20, 44], [-76, 34]];
  e.cor(cerca, '#CBE08F', { desvio: 0 });
  const volta = reamostrar(curva(cerca, { fechada: true }), 3);
  for (let i = 0; i + 5 < volta.length; i += 8) e.linha([volta[i], volta[i + 2], volta[i + 5]], 3.6, { entrada: 2, saida: 4, tremor: 0.3, passo: 4 });
  for (const [x, y, k] of [[-66, -12, 0.92], [-34, -20, 1], [2, -23, 1.06], [38, -20, 0.96], [70, -10, 1]]) {
    e.linha([[x + 9 * k, y + 4], [x + 9 * k, y - 20 * k]], 2.2, { cor: '#8B5A30', entrada: 1, saida: 2 });
    e.linha([[x, y + 5], [x, y - 12 * k]], 4, { cor: '#8B5A30', entrada: 1, saida: 1 });
    e.forma([[x - 11 * k, y - 13 * k], [x - 13 * k, y - 23 * k], [x - 5 * k, y - 32 * k], [x + 6 * k, y - 32 * k], [x + 13 * k, y - 22 * k], [x + 10 * k, y - 12 * k], [x, y - 9 * k]], '#9CC462', { sombras: [['#74A04C', 5, 4]], largura: 3.2 });
    e.linha([[x - 6 * k, y - 19 * k], [x - 2 * k, y - 23 * k], [x + 2 * k, y - 18 * k]], 2, { passo: 3 });
  }
});

/* ---------- selos dos estados ---------- caixa de 28 x 28, para as etiquetas e a legenda */
export const SELOS = {
  concluida: desenho(701, e => {
    e.forma(elipse(14, 14, 11.4, 11.4, { n: 22 }), '#4C8A5A', { sombras: [['#33664A', 3, 3]], largura: 3, desvio: 0.6 });
    e.linha([[8, 14.4], [12.4, 19], [20.4, 9]], 4, { cor: '#FFFBF1', entrada: 2, saida: 3, suave: false, tremor: 0.2 });
  }),
  // uma bandeirola: há aqui trabalho por fazer
  'por-explorar': desenho(702, e => {
    e.forma([[8, 3.4], [16, 5], [25.4, 9.4], [17, 13.4], [8, 16]], '#F8CD48', { sombras: [['#DDA526', 0, 4]], largura: 2.8, desvio: 0.6 });
    e.linha([[7.6, 2.4], [7, 26]], 3.6, { entrada: 2, saida: 2, tremor: 0.3 });
  }),
  // o cadeado, a lápis azul como o resto do que ainda está fechado
  bloqueada: desenho(703, e => {
    e.linha([[8.6, 14], [8.4, 8.6], [10.8, 4.8], [14.2, 3.6], [17.6, 4.9], [19.6, 8.8], [19.6, 14]], 3.4, { entrada: 1, saida: 1, tremor: 0.2 });
    e.forma(retangulo(4.4, 12.6, 23.6, 25.4, 2.6), '#DCE7F3', { sombras: [['#A9BEDA', 4, 3]], largura: 2.8, ...reto, desvio: 0.5 });
    e.ponto(14, 17.8, 2.1); e.linha([[14, 18], [14, 22]], 2.6, { entrada: 1, saida: 2, tremor: 0 });
  }, { tinta: '#3F5E8A' }),
};

// marca do chão de cada zona: a clareira onde o desenho assenta
export const CLAREIRA = [[-84, 22], [-92, 4], [-78, -18], [-46, -28], [0, -33], [48, -28], [84, -16], [94, 6], [86, 28], [58, 44], [16, 52], [-32, 51], [-66, 42]];
export const chao = (semente, cor, borda, tinta) => desenho(semente, e => {
  const p = CLAREIRA.map(([x, y], i) => [x * (1 + 0.03 * Math.sin(semente * 3 + i * 1.7)), y * (1 + 0.06 * Math.cos(semente + i * 2.1))]);
  e.sombra(p, borda, 0, 8, e.cor(p, cor, { desvio: 0, passo: 12 }));
  if (tinta) for (const [a, b] of [[9, 12.4], [13, 15.2], [6.2, 8]]) e.linha(curva(p, { fechada: true }).slice(Math.round(a * 10), Math.round(b * 10)), 2.8, { cor: tinta, passo: 7, entrada: 12, saida: 18 });
});
// o anel à caneta de quem marca um sítio num mapa de papel: fecha torto e passa do sítio
const VOLTA = [[-34, -96], [-78, -84], [-106, -52], [-111, -10], [-96, 34], [-56, 60], [0, 67], [58, 62], [98, 38], [113, -4], [106, -50], [74, -86], [22, -101], [-28, -97], [-58, -84], [-74, -66]];
const anel = (semente, tinta) => desenho(semente, e => {
  e.linha(VOLTA, 12.5, { cor: '#FFFBF1', entrada: 6, saida: 10, tremor: 1.2, passo: 9 });
  e.linha(VOLTA, 6, { cor: tinta, entrada: 18, saida: 40, tremor: 1.2, passo: 8, pressao: 0.24 });
});
export const ANEL = anel(710), ANEL_FOCO = anel(712, '#2B4A73');
// a linha do meio do anel, para uma máscara o ir destapando como se a caneta o fizesse agora
export const VOLTA_D = 'M' + curva(VOLTA, { por: 5 }).map(p => p.map(v => Math.round(v)).join(' ')).join('L');
// risquinhos de atenção à volta da zona sugerida
export const ATENCAO = desenho(711, e => {
  for (const a of [-158, -140, -122, -58, -40, -22]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), l = Math.abs(a + 90) > 60 ? 15 : 20; e.linha([[c * 96, -8 + s * 88], [c * (96 + l), -8 + s * (88 + l)]], 5, { entrada: 3, saida: 8, tremor: 0.4 }); }
  e.forma(brilhoDe4(92, -86, 13), '#F8CD48', { largura: 2.8, desvio: 0.8, ...reto });
});

/* ---------- legenda ---------- caixa de 46 x 22 */
export const AMOSTRA_ESTRADA = desenho(721, e => {
  const cima = [[2, 9], [16, 5], [30, 7], [44, 4]], baixo = [[2, 19], [16, 15], [30, 17], [44, 14]];
  e.cor([...cima, ...[...baixo].reverse()], '#F6E6BD', { ...reto, desvio: 0.4 });
  e.linha(cima, 2.6, { entrada: 2, saida: 4 }); e.linha(baixo, 2.8, { entrada: 2, saida: 4 });
  for (const [x, y] of [[8, 12.4], [21, 10.6], [34, 11]]) e.linha([[x - 3.4, y], [x + 3.4, y - 0.4]], 2, { entrada: 1, saida: 2 });
});
export const AMOSTRA_TRILHO = desenho(722, e => {
  for (const [x, y, d] of [[6, 14, -2], [18, 9.4, -1], [30, 10.4, 2], [41, 13, 0]]) e.linha([[x - 4, y - d / 2], [x + 4, y + d / 2]], 3.6, { entrada: 1, saida: 3 });
});
