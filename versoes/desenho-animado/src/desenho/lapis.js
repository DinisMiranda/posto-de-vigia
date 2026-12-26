/* A mesma receita, antes de levar tinta: só o esboço a lápis azul, por cima do papel. É assim que
   se mostra o que ainda está fechado no mapa e as insígnias por ganhar: por desenhar, não avariado. */
import { desenho } from './svg.js';
import { ruido, reamostrar } from './tinta.js';

export const LAPIS = '#4C6E9E';

// o lápis passa duas vezes e nunca pelo mesmo sítio
const outraMao = (pts, semente, fora = 1.7) => {
  const a = ruido(semente), b = ruido(semente + 50);
  return pts.map(([x, y], i) => [x + a(i / 5) * fora + 0.7, y + b(i / 5) * fora - 0.5]);
};

export function esboco(semente, receita, { papel = '#F9F2E3', grossura = 0.5, minimo = 1.5, maximo = 2.6 } = {}) {
  let s = semente * 77;
  const fino = l => Math.min(maximo, Math.max(minimo, l * grossura));
  return desenho(semente, e => {
    const linha = (pts, l = 3, o = {}) => {
      const { cor, sombras, desvio, ...resto } = o;
      e.linha(pts, fino(l), { passo: 5, ...resto, tremor: 0.7, pressao: 0.4 });
    };
    const contorno = (pts, l = 4, o = {}) => {
      linha(pts, l, { fechada: true, entrada: 14, saida: 22, sobrepor: 0.07, ...o });
      if (pts.length > 3) linha(outraMao(o.suave === false ? pts : reamostrar(pts, 9, true), ++s), l * 0.62, { fechada: true, entrada: 20, saida: 40, sobrepor: 0.02, ...o });
    };
    receita({
      ...e, linha, contorno,
      cor: (pts, c, o = {}) => e.cor(pts, papel, { ...o, passo: 9, desvio: 0 }),
      forma: (pts, c, o = {}) => { const d = e.cor(pts, papel, { ...o, passo: 9, desvio: 0 }); if (o.largura !== 0) contorno(pts, o.largura ?? 5, o); return d; },
      sombra() {}, brilho() {}, riscos() {},
      ponto: (x, y, r = 2.4) => e.ponto(x, y, Math.min(r, 1.9)),
    });
  }, { tinta: LAPIS, desvio: 0 });
}
