/* O céu: cera sobre papel, o sol e a lua com contorno, as nuvens com tinta. */
import { elipse } from '../desenho/tinta.js';
import { folhaCera, tela } from '../desenho/pincel.js';
import { mover } from './formas.js';

const degrau = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/* Cada céu é um papel com camadas de lápis: [cor, pressão conforme a altura (0 em cima), ângulo] */
const CEUS = {
  dia: { papel: '#F0E7D5', cera: [
    ['#CFE6EA', v => 0.98 - 0.62 * degrau(0.5, 1, v), -14],
    ['#8CC6DE', v => 0.8 - 0.62 * degrau(0.05, 0.86, v), -22],
  ] },
  tarde: { papel: '#FBE3B4', cera: [
    ['#F9C27C', v => 0.2 + 0.62 * degrau(0.2, 0.8, v), -10],
    ['#F2A08E', v => 0.72 - 0.5 * degrau(0.18, 0.75, v), -20],
    ['#B99BB8', v => 0.62 - 0.62 * degrau(0, 0.42, v), -28],
  ] },
  poente: { papel: '#E8896A', cera: [
    ['#F2A063', v => 0.1 + 0.7 * degrau(0.45, 0.95, v), -10],
    ['#A9688F', v => 0.86 - 0.62 * degrau(0.3, 0.85, v), -20],
    ['#54598F', v => 0.9 - 0.9 * degrau(0.02, 0.62, v), -26],
  ] },
  noite: { papel: '#2B4A73', cera: [
    ['#365986', v => 0.12 + 0.5 * degrau(0.45, 1, v), -12],
    ['#1F3A63', v => 0.84 - 0.66 * degrau(0.05, 0.9, v), -22],
  ] },
};
export const NOMES_CEU = Object.keys(CEUS);
// pinta uma camada de cada vez, para o trabalho se poder partir em bocados
export function* pintarCeu(nome, w, h) {
  const { papel, cera } = CEUS[nome], c = tela(w, h), x = c.getContext('2d');
  x.fillStyle = papel; x.fillRect(0, 0, c.width, c.height);
  for (const [cor, pressao, angulo] of cera) { yield; x.drawImage(folhaCera(c.width, c.height, cor, pressao, { angulo }), 0, 0); }
  return c;
}

const NUVENS = [
  [[-92, 16], [-104, -4], [-88, -24], [-60, -26], [-48, -56], [-10, -70], [30, -58], [46, -34], [74, -40], [98, -20], [104, 4], [84, 18], [20, 22], [-40, 20]],
  [[-110, 12], [-114, -8], [-92, -20], [-74, -18], [-62, -42], [-28, -50], [-6, -36], [16, -58], [52, -54], [68, -28], [94, -30], [114, -8], [104, 12], [40, 18], [-50, 18]],
  [[-64, 12], [-74, -4], [-60, -20], [-36, -18], [-22, -40], [12, -44], [32, -24], [56, -24], [72, -6], [60, 12], [0, 16]],
];
export function nuvem(e, v, z = 1) {
  const f = mover(NUVENS[v], 0, 0, z);
  e.forma(f, 'nuvem', { sombras: [['nuvem2', 4, 15 * z]], largura: 4.8 });
  for (const l of [[[-40, -22], [-28, -34], [-14, -34]], [[26, -18], [38, -26], [50, -22]]]) e.linha(mover(l, 0, 0, z), 2.8);
}

/* sol: disco, um crescente de sombra, risquinhos à volta e um halo de cera que é parte do céu */
export function sol(e, { raio = 44 } = {}) {
  e.cera(elipse(0, 0, raio * 3.1, raio * 3), 'solHalo2', 0.36, { angulo: 26 });
  e.cera(elipse(0, 0, raio * 2, raio * 1.95), 'solHalo', 0.62, { angulo: 26 });
  e.forma(elipse(0, 0, raio), 'sol', { sombras: [['sol2', 9, 10]], largura: 6 });
  for (let i = 0; i < 16; i++) { const a = (i * 22.5 + 6) * Math.PI / 180, r0 = raio * 1.3, r1 = raio * (i % 2 ? 1.52 : 1.68); e.linha([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]], 5, { entrada: 4, saida: 8 }); }
}
export function lua(e, raio = 34) {
  const f = [];
  for (let i = 0; i <= 18; i++) { const a = (-128 + i * 256 / 18) * Math.PI / 180; f.push([-Math.cos(a) * raio, Math.sin(a) * raio]); }
  for (let i = 0; i <= 12; i++) { const a = (118 - i * 236 / 12) * Math.PI / 180; f.push([raio * 0.44 - Math.cos(a) * raio * 0.78, -Math.sin(a) * raio * 0.8 * -1]); }
  e.cera(elipse(-4, 0, raio * 2.1, raio * 2), 'luaHalo', 0.4, { angulo: 26 });
  e.forma(f, 'lua', { sombras: [['lua2', 5, 6]], largura: 5, suave: false });
}
// brilho de quatro pontas
export function estrela(e, r, cor = 'estrela') {
  const f = [];
  for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); f.push([Math.sign(c) * Math.abs(c) ** 3 * r * 0.8, Math.sign(s) * Math.abs(s) ** 3 * r * 1.15]); }
  e.forma(f, cor, { largura: Math.max(2.4, r * 0.16), suave: false, desvio: 1 });
}
