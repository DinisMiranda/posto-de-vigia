/* Cada plano da paisagem desenha-se uma vez para folhas à parte: uma por luz (só cor) e uma por
   versão do traço (só tinta). Em cada imagem basta sobrepô-las: a cor das duas luzes vizinhas,
   que se fundem, e por cima a tinta. A cor fica escondida debaixo do contorno e pode ser menos
   densa; nítida, só a primeira versão da tinta, que é a que se vê com o scroll parado. */
import { caderno, imprimir, VERSOES } from './caderno.js';
import { tela } from '../desenho/pincel.js';
import { PALETAS, LUZES } from './paleta.js';

export function plano({ k = 1, solto = false, caixa, semente = 1, desenhar }) {
  let e = null, cores = [], tintas = [], s0 = 1, dens = {}, vista = caixa;
  const folha = (modo, densidade) => {
    if (!e) { e = caderno({ semente }); desenhar(e); }
    // a origem cai num píxel certo, para o traço não sair esborratado
    const q = s0 * densidade, x0 = Math.floor(vista[0] * q) / q, y0 = Math.floor(vista[1] * q) / q;
    const c = tela(Math.ceil((vista[2] - x0) * q), Math.ceil((vista[3] - y0) * q)), x = c.getContext('2d');
    x.setTransform(q, 0, 0, q, -x0 * q, -y0 * q);
    imprimir(x, e, { ...modo, grao: s0 });
    return { c, x0, y0, w: c.width / q, h: c.height / q };
  };
  const por = (ctx, f, [x, y, s]) => ctx.drawImage(f.c, x + f.x0 * s, y + f.y0 * s, f.w * s, f.h * s);
  return {
    k, solto,
    // `v` é a parte do plano que a câmara chega a mostrar; o resto não se guarda
    medir(escala, densidades, v) {
      const m = 6;
      s0 = escala; dens = densidades; cores = []; tintas = [];
      vista = [Math.max(caixa[0], v[0] - m), Math.max(caixa[1], v[1] - m), Math.min(caixa[2], v[2] + m), Math.min(caixa[3], v[3] + m)];
    },
    vazio: () => vista[2] <= vista[0] || vista[3] <= vista[1],
    prepararCor(i) { if (!this.vazio()) cores[i] ??= folha({ paleta: PALETAS[LUZES[i]], modo: 'cor' }, dens.cor); },
    prepararTinta(v) { if (!this.vazio()) tintas[v] ??= folha({ paleta: PALETAS.dia, modo: 'tinta', versao: v }, v ? dens.ferve : dens.tinta); },
    // luz de 0 a 2; se uma folha ainda não está pronta, usa-se a que houver
    cor(ctx, luz, T) {
      const i = Math.min(1, Math.floor(luz)), t = luz - i, a = cores[i] ?? cores[i + 1] ?? cores.find(Boolean), b = cores[i + 1] ?? a;
      if (!a) return;
      if (t < 0.999) por(ctx, a, T);
      if (t > 0.001 && (b !== a || t >= 0.999)) { ctx.globalAlpha = t; por(ctx, b, T); ctx.globalAlpha = 1; }
    },
    tinta(ctx, v, T) { const f = tintas[v % VERSOES] ?? tintas[0]; if (f) por(ctx, f, T); },
  };
}

/* Um boneco: o que muda de pose. Só se volta a pintar quando a chave muda; entre mudanças é uma
   imagem que acompanha a câmara. */
export function boneco([x0, y0, x1, y1]) {
  let folha = null, ultima = '', q = 1;
  return {
    pintar(chave, escala, densidade, f) {
      if (chave === ultima && folha) return;
      q = escala * densidade; ultima = chave;
      const w = Math.ceil((x1 - x0) * q), h = Math.ceil((y1 - y0) * q);
      if (!folha || folha.width !== w || folha.height !== h) folha = tela(w, h);
      const x = folha.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
      x.setTransform(q, 0, 0, q, -x0 * q, -y0 * q);
      f(x);
    },
    por(ctx, [x, y, s]) { if (folha) ctx.drawImage(folha, x + x0 * s, y + y0 * s, folha.width / q * s, folha.height / q * s); },
    largar() { folha = null; ultima = ''; },
  };
}

// guarda desenhos já gravados, para uma pose só se calcular uma vez
export function gaveta() {
  const g = new Map();
  return (chave, f, opcoes = {}) => { if (!g.has(chave)) { const e = caderno({ semente: 3, ...opcoes }); f(e); g.set(chave, e); } return g.get(chave); };
}
