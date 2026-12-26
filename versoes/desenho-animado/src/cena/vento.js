/* O que o vento mexe: a manga no mastro, os riscos no ar e as folhas secas. Sopra da esquerda. */
import { curva } from '../desenho/tinta.js';
import { reto } from './caderno.js';
import { mover } from './formas.js';

const entre = (a, b, t) => a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);
// a manga presa em (0,0): sem vento cai junto ao mastro, com vento enche-se e estica
export function manga(e, forca, passo) {
  const o = [[0, 3, -2, -4, 2], [0, -2, 3, 5, -3], [0, -4, -3, 2, 5], [0, 2, 4, -3, -4]][passo % 4];
  const caida = [[3, 4], [13, 14], [18, 36], [19, 60], [17, 84]], cheia = [[3, 0], [32, 1], [62, 4 + o[1]], [92, 9 + o[2]], [120, 13 + o[3]]];
  const C = curva(entre(caida, cheia, forca), { por: 6 }), n = C.length, esq = [], dir = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = i / (n - 1);
    const r = (17 - 9 * q) * (0.72 + 0.28 * forca);
    esq.push([C[i][0] + (b[1] - a[1]) / l * r, C[i][1] - (b[0] - a[0]) / l * r]); dir.push([C[i][0] - (b[1] - a[1]) / l * r, C[i][1] + (b[0] - a[0]) / l * r]);
  }
  const faixa = (i, j) => reto([...esq.slice(i, j + 1), ...dir.slice(i, j + 1).reverse()]), toda = faixa(0, n - 1), p = e.cor(toda, 'manga');
  const m = Math.floor((n - 1) / 5);
  for (const k of [1, 3]) e.cor(faixa(k * m, (k + 1) * m), 'pano', { desvio: 0.8 });
  e.sombra(toda, 'manga2', 2, 8, p);
  for (const k of [1, 2, 3, 4]) e.linha([esq[k * m], [(esq[k * m][0] + dir[k * m][0]) / 2 + 3 * forca, (esq[k * m][1] + dir[k * m][1]) / 2], dir[k * m]], 2.8, { entrada: 2, saida: 3 });
  e.contorno(toda, 5);
  e.linha([esq[0], [(esq[0][0] + dir[0][0]) / 2 - 3, (esq[0][1] + dir[0][1]) / 2], dir[0]], 5, { entrada: 1, saida: 1 });
}

const RISCO = [[0, 0], [70, -9], [150, 2], [226, -7], [268, -26], [258, -47], [236, -44], [236, -30]];
export const risco = (e, z = 1) => { e.linha(RISCO.map(([x, y]) => [x * z, y * z]), 3.6, { entrada: 40, saida: 14 }); e.linha([[52, 16], [120, 22], [178, 15]].map(([x, y]) => [x * z, y * z]), 2.8, { entrada: 26, saida: 30 }); };
export function folha(e, cor) {
  e.forma(mover([[-10, 1], [-4, -6], [5, -6], [12, 0], [4, 5], [-4, 5]], 0, 0, 1), cor, { largura: 2.4, desvio: 0.8 });
  e.linha([[-13, 2], [-4, 0], [7, -1]], 1.8);
}
