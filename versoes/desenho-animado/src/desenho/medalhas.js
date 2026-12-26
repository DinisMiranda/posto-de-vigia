/* As quatro insígnias como medalhas de esmalte, cada uma com a sua silhueta para se conhecerem
   ao longe, e a estrela dos níveis. Caixa de 120 x 132, centro em (60, 62). */
import { arestas, elipse, retangulo } from './tinta.js';
import { desenho } from './svg.js';
import { esboco } from './lapis.js';
import { brilhoDe4 } from './cabine.js';

const reto = { suave: false };
const recortada = (cx, cy, r, bicos, funda) => Array.from({ length: bicos * 6 }, (_, i) => {
  const a = i / (bicos * 6) * Math.PI * 2 - Math.PI / 2, k = r - funda * (0.5 - 0.5 * Math.cos(a * bicos + Math.PI / 2 * bicos));
  return [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
});
const fitas = (e, c1, c2) => {
  e.forma(arestas([[38, 92], [24, 126], [38, 121], [47, 130], [58, 100]], 4), c1, { sombras: [[c2, 5, 0]], largura: 5, ...reto });
  e.forma(arestas([[82, 92], [96, 126], [82, 121], [73, 130], [62, 100]], 4), c1, { sombras: [[c2, 5, 0]], largura: 5, ...reto });
};

const RECEITAS = {
  // a serra com um pinheiro à frente
  'conhecedor-serra': e => {
    fitas(e, '#F8CD48', '#DDA526');
    e.forma(recortada(60, 60, 52, 10, 5), '#4C8A5A', { sombras: [['#33664A', 7, 7]], largura: 6.6 });
    const dentro = elipse(60, 60, 38, 38, { n: 40 });
    e.cor(dentro, '#CDE7F0', { desvio: 0.6 });
    e.forma(arestas([[23, 70], [42, 40], [52, 54], [68, 31], [97, 70], [88, 86], [60, 98], [32, 86]], 5), '#D3CFC4', { sombras: [['#A9A9A6', 9, -3]], largura: 4.4, ...reto });
    e.linha([[67, 42], [63, 50], [68, 56]], 3); e.linha([[42, 50], [39, 57]], 2.8);
    e.cor([[26, 77], [60, 70], [95, 76], [88, 88], [60, 98], [32, 88]], '#B9D07A', { desvio: 0.4 });
    e.linha([[25, 77], [44, 72], [70, 71], [95, 76]], 3.6);
    e.forma(arestas([[50, 88], [58, 74], [53, 74], [61, 60], [69, 74], [64, 74], [72, 88]], 3), '#6FAE6B', { sombras: [['#4C8A5A', 6, 2]], largura: 4, ...reto });
    e.contorno(dentro, 4.8, { peso: -0.2 });
    e.brilho([[17, 50], [22, 36], [32, 24]], 6);
  },
  // escudo com a folha verde que não ardeu e um visto
  estrategista: e => {
    e.forma([[60, 8], [78, 17], [104, 19], [106, 52], [98, 84], [78, 106], [60, 118], [42, 106], [22, 84], [14, 52], [16, 19], [42, 17]], '#86CDBF', { sombras: [['#3F877F', 9, 5]], largura: 6.8 });
    const dentro = [[60, 21], [76, 28], [93, 31], [94, 54], [87, 78], [73, 95], [60, 104], [47, 95], [33, 78], [26, 54], [27, 31], [44, 28]];
    e.forma(dentro, '#F9F2E3', { sombras: [['#EADFC8', 6, 4]], largura: 4.2 });
    e.forma([[43, 88], [36, 66], [44, 46], [64, 34], [84, 33], [84, 54], [74, 76], [56, 87]], '#6FAE6B', { sombras: [['#4C8A5A', 7, 6]], largura: 4.8 });
    e.linha([[37, 96], [48, 80], [62, 62], [76, 42]], 3.6);
    e.linha([[52, 74], [50, 60]], 2.8); e.linha([[56, 69], [70, 68]], 2.8); e.linha([[64, 59], [62, 47]], 2.6);
    e.brilho([[24, 50], [25, 34], [35, 28]], 5.6);
  },
  // a torre de vigia numa noite de estrelas
  observador: e => {
    fitas(e, '#E9EEF2', '#B9C6D2');
    e.forma(elipse(60, 60, 51, 51, { n: 44 }), '#5E9DBB', { sombras: [['#3E7694', 7, 7]], largura: 6.6 });
    const dentro = elipse(60, 60, 39, 39, { n: 40 });
    e.cor(dentro, '#2B4A73', { desvio: 0.5 }); e.sombra(dentro, '#1F3A63', -8, -8);
    for (const [x, y, r] of [[34, 44, 7], [87, 52, 6], [42, 66, 4.6]]) e.forma(brilhoDe4(x, y, r), '#FFE9A8', { largura: 1.9, desvio: 0.4, ...reto });
    e.linha([[52, 72], [47, 97]], 6); e.linha([[70, 72], [75, 97]], 6); e.linha([[50, 84], [72, 84]], 4);
    e.forma(retangulo(46, 50, 76, 74, 2), '#F8F0E1', { sombras: [['#DCCDB4', 6, 0]], largura: 4.2, ...reto });
    e.forma(retangulo(52, 55, 70, 66, 1.5), '#FFD56A', { largura: 3.2, ...reto });
    e.forma(arestas([[40, 51], [52, 33], [70, 33], [82, 51]], 3), '#E04A3A', { sombras: [['#B3342A', 7, 3]], largura: 4.6, ...reto });
    e.contorno(dentro, 4.8, { peso: -0.2 });
    e.brilho([[16, 52], [20, 38], [30, 25]], 5.6);
  },
  // dois sóis: duas épocas, dois finais
  'outro-verao': e => {
    e.forma(recortada(60, 61, 54, 14, 6.4), '#F8CD48', { sombras: [['#DDA526', 7, 7]], largura: 6.4 });
    const dentro = elipse(60, 61, 37, 37, { n: 40 });
    e.cor(dentro, '#CDE7F0', { desvio: 0.5 });
    e.forma(elipse(49, 55, 13, 13, { n: 20 }), '#F58A3C', { sombras: [['#D9743E', 4, 4]], largura: 4 });
    for (let a = 150; a <= 330; a += 36) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); e.linha([[49 + c * 18, 55 + s * 18], [49 + c * 25, 55 + s * 25]], 3.4, { entrada: 2, saida: 4 }); }
    e.forma(elipse(75, 68, 11, 11, { n: 18 }), '#FFE08A', { sombras: [['#F0B93A', 3, 3]], largura: 4 });
    e.cor([[24, 76], [60, 70], [97, 77], [88, 89], [60, 98], [32, 89]], '#8DB163', { desvio: 0.4 });
    e.linha([[24, 76], [44, 72], [72, 73], [97, 77]], 4);
    e.contorno(dentro, 4.8, { peso: -0.2 });
    e.brilho([[16, 58], [18, 42], [28, 28]], 5.4);
  },
};
let k = 300;
export const MEDALHAS = Object.fromEntries(Object.entries(RECEITAS).map(([id, r]) => [id, { ganha: desenho(++k, r), porGanhar: esboco(++k, r, { grossura: 0.55, minimo: 2, maximo: 3.4 }) }]));

// a estrela de quem sobe de nível
export const ESTRELA_NIVEL = desenho(330, e => {
  fitas(e, '#86CDBF', '#3F877F');
  const pts = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, r = i % 2 ? 27 : 56; return [60 + Math.cos(a) * r, 62 + Math.sin(a) * r]; });
  e.forma(arestas(pts, 4), '#F8CD48', { sombras: [['#DDA526', 8, 6]], largura: 6.4, ...reto });
  e.brilho([[36, 48], [47, 45]], 5.6); e.brilho([[55, 28], [51, 37]], 4.4);
  e.linha([[84, 58], [76, 63]], 3); e.linha([[62, 82], [60, 74]], 3);
});
