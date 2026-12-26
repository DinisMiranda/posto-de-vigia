/* O céu, às faixas de tinta lisa, em quatro momentos: manhã, tarde, poente e noite. */
import { aleatorio, ruido, faca, facaAberta, oval, estojo } from '../desenho/recorte.js';
import { mistura } from '../desenho/tintas.js';
import { ESQ, DIR } from './serra.js';

// de cima para baixo; a última é a que toca na serra
export const CEUS = [
  ['#4F8D92', '#8DB8A9', '#BFD0AC', '#EBDDB0'],
  ['#5F7A84', '#B28C74', '#E2AC70', '#F7D08C'],
  ['#1F2F4B', '#57405E', '#B24E40', '#EF9447'],
  ['#12263B', '#19324A', '#22425A', '#305566'],
];
export const ceuEm = q => { const i = Math.min(2, Math.floor(q)), t = q - i; return CEUS[i].map((c, k) => mistura(c, CEUS[i + 1][k], t)); };

// cada faixa é um caminho com a borda em y = 0, que se estica para baixo; traz os farrapos de nuvem por cima
export const FAIXAS = [1, 2, 3].map(i => {
  const e = estojo(i), n = ruido(i * 9), r = aleatorio(77 + i), t = [], alt = x => n(x / 210) * 34 + n(x / 70 + 9) * 7;
  for (let x = ESQ; x <= DIR; x += 12) t.push([x, alt(x)]);
  e.cor([...facaAberta(t, i, 18, 60), [DIR, 900], [ESQ, 900]], 'a');
  for (let k = 0; k < 11; k++) { const a = ESQ + r() * (DIR - ESQ), l = 90 + r() * 240, b = alt(a) - 14 - r() * 34, g = 3 + r() * 5; e.cor([[a - l / 2, b], [a - l * 0.2, b - g], [a + l * 0.24, b - g * 0.7], [a + l / 2, b + 1], [a + l * 0.1, b + g * 0.8]], 'a'); }
  return e.pecas[0].formas;
});

export const sol = e => e.cor(faca(oval(0, 0, 52), 3, 7, 12), 'sol');
// o crescente é a parte do círculo que outro, um pouco ao lado, não tapa
export const lua = e => { const de = 0.62, ate = 5.06, arco = (cx, cy, r, a, b) => Array.from({ length: 22 }, (_, i) => { const t = a + (b - a) * i / 21; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; }), fora = arco(0, 0, 36, de, ate), [x0, y0] = fora.at(-1), [x1, y1] = fora[0], cx = 15, cy = -9, r = Math.hypot(x0 - cx, y0 - cy); e.cor(faca([...fora, ...arco(cx, cy, r, Math.atan2(y0 - cy, x0 - cx) + Math.PI * 2, Math.atan2(y1 - cy, x1 - cx))], 4, 4, 9), 'lua'); };
export const estrela = (e, t) => e.cor([[0, -t], [t * 0.8, 0], [0, t], [-t * 0.8, 0]], 'estrela');

// nuvem de fundo direito, com a barriga à sombra
export function nuvem(e, s, z) {
  const q = aleatorio(s), t = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (1 - i / 16); t.push([Math.cos(a) * 118 * z, -(Math.sin(a) ** 0.7) * (34 + q() * 22) * z]); }
  e.cor([...facaAberta(t, s, 9, 22), [96 * z, 9 * z], [-60 * z, 12 * z]], 'nuvem');
  e.cor([[-104, -4], [-30, -11], [14, -3], [70, -12], [116, -2], [92, 9], [-60, 12]].map(([a, b]) => [a * z, b * z]), 'nuvemS');
}
// o vento: farpas claras a passar, e folhas secas
export const farpa = (e, l) => e.cor([[-l, 0], [-l * 0.3, -2.6], [l * 0.4, -1.6], [l, 0.6], [l * 0.2, 2.2]], 'creme');
export const folha = (e, tinta) => { e.cor([[-6, 0], [0, -3.4], [7, 0], [0, 3]], tinta); };
