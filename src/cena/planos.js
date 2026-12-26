/* Cada plano da paisagem imprime-se uma vez por luz para uma folha à parte. Em cada imagem basta
   pousar a folha da luz de agora e, por cima, a da luz seguinte, tanto mais opaca quanto mais
   perto estiver: as formas são as mesmas, só mudam as tintas. */
import { gravar, imprimir } from '../desenho/recorte.js';
import { LUZES } from '../desenho/tintas.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };

/* `ancora` prende o plano a um lado do ecrã, para a moldura ficar sempre na borda. */
export function plano({ k = 1, solto = false, ancora = null, caixa, semente = 1, desenhar }) {
  let gravado = null, folhas = [], s0 = 1, dens = 1, vista = caixa;
  return {
    k, solto, ancora, desvio: 0,
    // `v` é a parte do plano que a câmara chega a mostrar; o resto não se guarda
    medir(escala, densidade, v) {
      s0 = escala; dens = densidade; folhas = [];
      vista = [Math.max(caixa[0], v[0] - 6), Math.max(caixa[1], v[1] - 6), Math.min(caixa[2], v[2] + 6), Math.min(caixa[3], v[3] + 6)];
    },
    vazio: () => vista[2] <= vista[0] || vista[3] <= vista[1],
    preparar(i) {
      if (this.vazio() || folhas[i]) return;
      gravado ??= gravar(desenhar, semente);
      // a origem cai num píxel certo, para os cortes não saírem esborratados
      const q = s0 * dens, x0 = Math.floor(vista[0] * q) / q, y0 = Math.floor(vista[1] * q) / q;
      const c = tela(Math.ceil((vista[2] - x0) * q), Math.ceil((vista[3] - y0) * q)), x = c.getContext('2d');
      x.setTransform(q, 0, 0, q, -x0 * q, -y0 * q);
      imprimir(x, gravado, LUZES[i]);
      folhas[i] = { c, x0, y0, w: c.width / q, h: c.height / q };
    },
    // luz de 0 a 2; se uma folha ainda não está pronta, usa-se a que houver
    por(ctx, luz, [x, y, s]) {
      const i = Math.min(1, Math.floor(luz)), t = luz - i, a = folhas[i] ?? folhas[i + 1] ?? folhas.find(Boolean), b = folhas[i + 1] ?? a;
      if (!a) return;
      const pousar = f => ctx.drawImage(f.c, x + f.x0 * s, y + f.y0 * s, f.w * s, f.h * s);
      if (t < 0.999) pousar(a);
      if (t > 0.001 && (b !== a || t >= 0.999)) { ctx.globalAlpha = t; pousar(b); ctx.globalAlpha = 1; }
    },
  };
}

// guarda desenhos já gravados, para cada pose só se calcular uma vez
export function gaveta() {
  const g = new Map();
  return (chave, receita, semente = 3) => { if (!g.has(chave)) g.set(chave, gravar(receita, semente)); return g.get(chave); };
}
