/* A vida miúda do vale: o carro na estrada e quem está no parque de merendas. */
import { elipse } from '../desenho/tinta.js';
import { poli } from './formas.js';

export function carro(e) {
  e.forma([[-24, -5], [-25, -13], [-15, -16], [-9, -25], [9, -25], [16, -16], [25, -13], [25, -5], [0, -4]], 'carro', { sombras: [['ferro', 2, 5]], largura: 3.4 });
  e.forma(poli([[-9, -16], [-6, -22], [-1, -22], [-1, -16]]), 'pano', { largura: 2, desvio: 0.6 }); e.forma(poli([[2, -16], [2, -22], [7, -22], [12, -16]]), 'pano', { largura: 2, desvio: 0.6 });
  for (const x of [-14, 14]) e.forma(elipse(x, -4, 5.6, 5.6), 'ferro2', { largura: 2.4, desvio: 0.6 });
  e.ponto(-14, -4, 1.4, 'pano'); e.ponto(14, -4, 1.4, 'pano');
  e.linha([[-10, -26], [10, -26]], 2.6);
}

function pessoa(e, x, y, roupa, { alto = 0, cabelo = 'cabelo' } = {}) {
  e.forma([[x - 6.5, y], [x - 6.5, y - 9 - alto], [x, y - 13 - alto], [x + 6.5, y - 9 - alto], [x + 6.5, y]], roupa, { largura: 2.6, desvio: 0.8 });
  e.forma(elipse(x, y - 18 - alto, 5, 5.2), 'pele', { largura: 2.4, desvio: 0.6 });
  e.cor([[x - 5.4, y - 18 - alto], [x - 4, y - 24 - alto], [x + 3, y - 24.5 - alto], [x + 5.6, y - 19 - alto], [x + 1, y - 21 - alto]], cabelo, { desvio: 0 });
}
// ao fim da tarde o parque está cheio; (0,0) é o centro da clareira
export function gente(e) {
  pessoa(e, -84, 0, 'urze'); pessoa(e, -44, 0, 'agua'); pessoa(e, 52, -1, 'giesta'); pessoa(e, 94, 0, 'carro');
  pessoa(e, 28, 8, 'pano', { alto: 9 }); pessoa(e, -22, 14, 'manga', { alto: 3 });
}

// de manhã, o rebanho pasta no lameiro
export function rebanho(e) {
  for (const [x, y, z, h] of [[0, 0, 1, false], [38, -14, 0.86, true], [66, 6, 0.96, false], [-34, 12, 1.04, true], [18, 24, 1.06, false]]) e.em(x, y, { escala: z, espelhar: h }, () => {
    for (const a of [-6, -2, 5, 9]) e.linha([[a, -4], [a, 3]], 2.6, { entrada: 1, saida: 1 });
    e.forma([[-14, -7], [-13, -14], [-6, -19], [2, -18], [9, -20], [15, -13], [14, -5], [6, -2], [-3, -3], [-10, -2]], 'pano', { sombras: [['pano2', 3, 4]], largura: 2.8, desvio: 0.8 });
    e.forma([[-19, -8], [-17, -14], [-12, -14], [-11, -8], [-14, -3], [-18, -3]], 'ferro2', { largura: 2, desvio: 0 });
    e.linha([[1, -14], [4, -12], [7, -14]], 1.8, { entrada: 2, saida: 2 });
  });
}
