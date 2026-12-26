/* A vida pequena no vale: quem faz o piquenique, o rebanho com o pastor, o carro e as aves. */
import { aleatorio, oval, barra } from '../desenho/recorte.js';

/* Pessoa ao longe, com h de altura. Poses: 'pe', 'anda', 'senta'. */
export function pessoa(e, x, y, h, { pose = 'pe', roupa = 'telhaL', calcas = 'azul', cabelo = 'cabelo', virar = 1 } = {}) {
  e.em(x, y, { escala: h / 100, espelhar: virar < 0 }, () => {
    const U = pts => pts.map(([a, b]) => [a, -b]);
    if (pose === 'senta') {
      e.cor(U([[-10, 24], [22, 28], [24, 6], [30, 0], [16, 0], [15, 18], [-10, 14]]), calcas); e.cor(U([[-13, 22], [-12, 48], [-6, 58], [6, 58], [11, 46], [9, 22]]), roupa); e.cor(U([[4, 54], [24, 40], [22, 35], [2, 44]]), roupa);
      e.cor(U(oval(1, 67, 6.6, 8, 10)), 'pele'); e.cor(U([[-7, 66], [-6, 76], [4, 77], [7, 71], [1, 71], [-2, 62]]), cabelo); return;
    }
    const anda = pose === 'anda';
    e.cor(U(anda ? [[-9, 50], [-14, 24], [-22, 2], [-14, 0], [-5, 24], [1, 38], [8, 22], [10, 0], [18, 0], [15, 26], [9, 50]] : [[-9, 50], [-10, 28], [-9, 0], [-2, 0], [0, 34], [3, 0], [10, 0], [10, 30], [9, 50]]), calcas);
    e.cor(U([[-12, 46], [-14, 70], [-9, 83], [9, 83], [14, 70], [12, 46]]), roupa); e.cor(U([[-13, 78], [-20, 60], [anda ? -14 : -18, 44], [anda ? -9 : -13, 45], [-14, 60], [-8, 72]]), roupa); e.cor(U([[13, 78], [20, 60], [anda ? 26 : 18, 46], [anda ? 21 : 13, 45], [14, 60], [8, 72]]), roupa);
    e.cor(U(oval(0, 91, 6.4, 8, 10)), 'pele'); e.cor(U([[-7, 90], [-6.6, 99], [0, 101], [6.6, 99], [7, 90], [3, 95], [-4, 95]]), cabelo);
  });
}
// o piquenique, à volta do centro da clareira
export function gente(e) {
  pessoa(e, -84, -4, 36, { pose: 'senta', roupa: 'pano', virar: 1 }); pessoa(e, -50, -3, 35, { pose: 'senta', roupa: 'telhaL', virar: -1 });
  pessoa(e, 44, 1, 38, { pose: 'senta', roupa: 'fardaL', virar: 1 }); pessoa(e, 80, 2, 36, { pose: 'senta', roupa: 'flor', calcas: 'madeiraS', virar: -1 });
  pessoa(e, 40, -11, 34, { roupa: 'azul', calcas: 'madeiraS' }); pessoa(e, -34, 9, 38, { roupa: 'farda', calcas: 'madeiraS' });
  pessoa(e, 108, 2, 38, { pose: 'anda', roupa: 'telhaL', calcas: 'azul', virar: -1 }); pessoa(e, 124, 3, 25, { pose: 'anda', roupa: 'flor', virar: -1 });
}
export function rebanho(e) {
  const q = aleatorio(6);
  for (let i = 0; i < 11; i++) {
    const x = i * 13 + q() * 8, y = (i % 3) * 6 + q() * 3, z = 0.85 + q() * 0.3;
    e.em(x, y, { escala: z }, () => { e.cor([[-6, -3], [-7, -8], [-2, -11], [5, -10], [8, -6], [6, -3]], 'pano'); e.cor([[-6, -3], [6, -3], [8, -6], [2, -5]], 'panoS'); for (const p of [-4, 4]) e.barra([p, -3], [p, 1], 1.4, 'caoS'); e.cor([[-7, -9], [-11, -7], [-11, -4.6], [-7, -5]], 'caoS'); });
  }
  pessoa(e, 164, 8, 36, { roupa: 'madeira', calcas: 'madeiraS', cabelo: 'madeiraS' }); e.cor(barra([171, 9], [175, -34], 1.6), 'madeiraS');
}
export function carro(e) { e.cor([[-6, 0], [-6.4, -2.6], [-3.6, -3], [-2, -5.4], [2.6, -5.4], [4.2, -3], [6.4, -2.4], [6.4, 0]], 'telhaL'); e.cor([[-2.6, -3], [-1.5, -4.7], [2.2, -4.7], [3.3, -3]], 'creme'); e.oval(-3.4, 0, 1.5, 1.5, 'madeiraS', 8); e.oval(3.6, 0, 1.5, 1.5, 'madeiraS', 8); }
// ave a planar; `asa` de 0 a 1 é quanto as asas sobem
export const ave = (e, asa) => e.cor([[-22, -4 - asa * 7], [-9, -3], [0, 0], [9, -3], [22, -4 - asa * 7], [10, 0], [2, 4], [-2, 4], [-10, 0]], 'frente');
