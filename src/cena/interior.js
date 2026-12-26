/* O interior da cabine, onde a abertura acaba: a parede de tábuas ao alto, a viga do teto, o
   candeeiro aceso e o que está pendurado. Por baixo continua a página do posto, com a mesma
   parede: as tábuas têm sempre a mesma largura, contadas do lado esquerdo do ecrã. */
import { gravar, imprimir, oval, faca } from '../desenho/recorte.js';

export const TABUA = 96;                                   // largura de cada tábua, igual à de base.css
export const PAREDE = { a: '#C3CDA9', b: '#BBC6A1', junta: '#A5B38D', luz: '#D3DAB6', luz2: '#E2E3BF', sombra: '#9FAE8C' };
const TINTAS = {
  viga: '#234E4C', vigaS: '#183B3E', vigaL: '#3F6E6E', esmalte: '#122F37', esmalteL: '#2C5A55', lampada: '#F8D77E', sombra: PAREDE.sombra,
  papel: '#F3E8CB', papelS: '#DCCFA8', monte: '#8FA978', monte2: '#4F8262', monte3: '#234E4C', agua: '#5E9A9C', vermelho: '#D04A2F', madeira: '#7A4A33', madeiraL: '#B98A5A', madeiraS: '#3A2B2B', farda: '#2F5D45', fardaL: '#4B8260', fardaS: '#21443A',
};

// a carta do parque, presa à parede por quatro tachas
function carta(e) {
  e.cor([[-126, -86], [134, -80], [136, 104], [-122, 100]], 'sombra'); e.cor([[-132, -94], [128, -90], [130, 94], [-130, 92]], 'papel');
  e.cor(faca([[-108, 40], [-96, -30], [-60, -66], [-4, -74], [54, -60], [98, -26], [106, 30], [70, 66], [10, 74], [-60, 70]], 3, 10, 26), 'monte');
  e.cor(faca([[-74, 24], [-66, -22], [-30, -48], [16, -52], [56, -24], [64, 20], [30, 44], [-30, 44]], 5, 9, 22), 'monte2'); e.cor(faca([[-34, 6], [-22, -26], [10, -32], [32, -8], [18, 18], [-14, 22]], 8, 7, 16), 'monte3');
  e.fita([[-88, 62], [-50, 48], [-34, 20], [-52, -6], [-36, -36], [-6, -60]], 4, 'agua'); e.fita([[104, 58], [70, 42], [78, 12], [44, 2], [30, -26]], 3, 'papel');
  for (const [x, y] of [[-46, 28], [40, 30], [-12, -44], [66, -14], [8, 56]]) { e.oval(x, y, 6, 6, 'vermelho', 9); }
  for (const [x, y] of [[-122, -84], [118, -80], [120, 84], [-120, 82]]) e.oval(x, y, 3.6, 3.6, 'madeiraS', 8);
}
// o cabide, com o boné, os binóculos e a corda
function cabide(e) {
  e.cor([[-124, -10], [132, -10], [132, 12], [-124, 12]], 'sombra'); e.cor([[-130, -18], [126, -18], [126, 4], [-130, 4]], 'madeira'); e.cor([[-130, -18], [126, -18], [126, -13], [-130, -13]], 'madeiraL');
  for (const x of [-92, -2, 88]) e.cor([[x - 4, -8], [x + 4, -8], [x + 5, 14], [x - 5, 14]], 'madeiraS');
  // o boné, pendurado de lado
  e.cor([[-122, 46], [-120, 26], [-108, 13], [-88, 8], [-70, 14], [-61, 30], [-60, 46]], 'farda'); e.cor([[-122, 46], [-120, 26], [-108, 13], [-98, 10], [-104, 28], [-104, 46]], 'fardaL'); e.cor([[-122, 40], [-60, 40], [-59, 50], [-122, 50]], 'fardaS'); e.cor([[-122, 42], [-152, 54], [-151, 59], [-122, 52]], 'fardaS'); e.oval(-111, 27, 5.4, 6, 'lampada', 8);
  // binóculos
  e.fita([[-22, 62], [-12, 22], [-2, 10], [8, 22], [18, 62]], 3, 'madeiraS'); e.cor([[-32, 60], [-8, 60], [-6, 104], [-34, 104]], 'esmalte'); e.cor([[4, 60], [28, 60], [30, 104], [2, 104]], 'esmalte'); e.cor([[-8, 66], [4, 66], [4, 82], [-8, 82]], 'esmalte'); e.cor([[-32, 60], [-25, 60], [-26, 104], [-34, 104]], 'esmalteL'); e.cor([[4, 60], [10, 60], [9, 104], [2, 104]], 'esmalteL');
  // a lanterna
  e.fita([[76, 46], [79, 22], [88, 14], [97, 22], [100, 46]], 2.6, 'madeiraS'); e.cor([[76, 38], [100, 38], [106, 48], [70, 48]], 'vermelho'); e.cor([[72, 48], [104, 48], [104, 84], [72, 84]], 'lampada'); e.cor([[84, 82], [83, 68], [88, 56], [93, 68], [92, 82]], 'vermelho'); for (const x of [72, 86.6, 101.4]) e.cor([[x, 48], [x + 2.8, 48], [x + 2.8, 84], [x, 84]], 'madeiraS'); e.cor([[66, 84], [110, 84], [106, 102], [70, 102]], 'vermelho');
}

export function interior(ctx, W, H) {
  ctx.fillStyle = PAREDE.a; ctx.fillRect(0, 0, W, H);
  const u = Math.min(1.25, Math.max(0.62, W / 1440)), cx = W / 2, cy = H * 0.4, estreito = W < 760;
  ctx.fillStyle = PAREDE.b; for (let x = TABUA; x < W; x += TABUA * 2) ctx.fillRect(x, 0, TABUA, H);
  // a luz do candeeiro na parede, em dois recortes
  for (const [r, cor] of [[1, PAREDE.luz], [0.6, PAREDE.luz2]]) {
    const p = new Path2D(); oval(cx, cy, 560 * u * r, 350 * u * r, 14, 0.2).forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath();
    ctx.fillStyle = cor; ctx.fill(p);
  }
  ctx.fillStyle = PAREDE.junta; for (let x = 0; x < W; x += TABUA) ctx.fillRect(x, 0, 2, H);
  imprimir(ctx, gravar(e => {
    const alto = 74 * u;
    if (estreito) e.em(W * 0.5, H * 0.74, { escala: u * 1.5 }, cabide); else { e.em(W * 0.185, H * 0.44, { escala: u * 1.12 }, carta); e.em(W * 0.815, H * 0.4, { escala: u * 1.05 }, cabide); }
    e.caixa(0, 0, W, alto, 'viga'); e.caixa(0, alto - 14 * u, W, alto, 'vigaS'); e.caixa(0, 0, W, 9 * u, 'vigaL');
    for (const x of [0.34, 0.66]) { const a = W * x; e.cor([[a - 30 * u, 0], [a + 30 * u, 0], [a + 30 * u, alto + 18 * u], [a - 30 * u, alto + 18 * u]], 'vigaS'); e.cor([[a - 30 * u, 0], [a - 18 * u, 0], [a - 18 * u, alto + 18 * u], [a - 30 * u, alto + 18 * u]], 'vigaL'); }
    e.em(cx, cy - 40 * u, { escala: u }, () => {
      e.barra([0, -700], [0, -58], 3.4, 'esmalte'); e.caixa(-11, -72, 11, -44, 'esmalte');
      e.cor([[-26, -46], [26, -46], [96, 14], [-96, 14]], 'esmalte'); e.cor([[-26, -46], [-8, -46], [-44, 14], [-96, 14]], 'esmalteL'); e.caixa(-100, 12, 100, 20, 'esmalte'); e.cor([[-34, 20], [34, 20], [24, 38], [-24, 38]], 'lampada');
    });
  }), TINTAS);
}
