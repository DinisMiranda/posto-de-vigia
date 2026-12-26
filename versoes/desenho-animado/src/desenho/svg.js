/* O estojo para SVG: os mesmos gestos do pincel (cor, sombra dura, contorno, brilho), mas em
   vez de pintar devolve uma lista de peças prontas a mostrar com <DesenhoTinta :pecas="…" />.
   Cada desenho gera-se uma só vez, ao carregar o módulo. */
import { aleatorio, traco, pintura, elipse, emD } from './tinta.js';

export const TINTA = '#231C18';
const n1 = v => Math.round(v * 10) / 10;

export function desenho(semente, receita, { desvio = 1.6, tinta = TINTA } = {}) {
  const pecas = [];
  let s = semente * 1000, classe;
  const nova = () => ++s;
  // peças seguidas da mesma cor juntam-se num só caminho, para o DOM não pesar
  const juntar = p => {
    const u = pecas[pecas.length - 1];
    if (u && u.cor === p.cor && !u.recorte && !p.recorte && u.classe === classe) u.d += p.d;
    else pecas.push({ ...p, classe });
  };
  const cor = (pts, c, o = {}) => {
    const d = emD(pintura(pts, { desvio, vaguear: 0.7, passo: 6, semente: nova(), ...o }));
    // a cor tapa o que está por baixo, por isso é sempre uma peça nova
    pecas.push({ d, cor: c, classe });
    return d;
  };
  // a forma menos ela própria chegada à luz: fica um crescente do lado da sombra
  const sombra = (pts, c, dx, dy, recorte, { suave } = {}) => {
    const o = { desvio: 0, passo: 6, suave };
    const furo = emD(pintura(pts, { ...o, vaguear: 0.8, semente: nova() }).map(([x, y]) => [x - dx, y - dy]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), f = 40 + Math.abs(dx) + Math.abs(dy);
    const [x0, y0, x1, y1] = [Math.min(...xs) - f, Math.min(...ys) - f, Math.max(...xs) + f, Math.max(...ys) + f].map(n1);
    pecas.push({ d: `M${x0} ${y0}H${x1}V${y1}H${x0}Z${furo}`, cor: c, recorte: recorte ?? emD(pintura(pts, { ...o, vaguear: 0, semente: 1 })), classe });
  };
  const linha = (pts, largura, o = {}) => juntar({ d: emD(traco(pts, { largura, passo: Math.max(3, largura * 0.7), semente: nova(), ...o })), cor: o.cor ?? tinta });
  const contorno = (pts, largura, o = {}) => linha(pts, largura, { fechada: true, entrada: 14, saida: 20, ...o });
  const brilho = (pts, largura = 5, o = {}) => linha(pts, largura, { cor: '#FFFBF1', entrada: 6, saida: 10, tremor: 0.3, ...o });
  const ponto = (x, y, r = 2.4, c = tinta) => juntar({ d: emD(elipse(x, y, r, r * 0.92, { n: 8 })), cor: c });
  // riscos curtos e paralelos, para sombras de contacto: de x0 a x1, à volta da altura y
  const riscos = (x0, x1, y, { altura = 9, espaco = 9, largura = 2.2 } = {}) => {
    const r = aleatorio(nova());
    for (let x = x0; x < x1; x += espaco * (0.75 + r() * 0.5)) {
      const h = altura * (0.6 + r() * 0.6) * Math.sin(Math.PI * Math.min(1, Math.max(0.12, (x - x0) / (x1 - x0))));
      linha([[x + h * 0.35, y - h / 2], [x, y], [x - h * 0.35, y + h / 2]], largura, { entrada: 3, saida: 5, tremor: 0.3 });
    }
  };
  // cor, até duas sombras [cor, dx, dy] e o contorno, por esta ordem
  const forma = (pts, c, { sombras = [], largura = 5, ...o } = {}) => {
    const d = cor(pts, c, o);
    for (const [cs, dx, dy] of sombras) sombra(pts, cs, dx, dy, d, o);
    if (largura) contorno(pts, largura, o);
    return d;
  };
  // tudo o que se desenhar lá dentro leva esta classe (para animar ou esconder)
  const grupo = (nome, f) => { const antes = classe; classe = nome; f(); classe = antes; };
  receita({ cor, sombra, linha, contorno, brilho, ponto, riscos, forma, grupo, nova });
  return pecas;
}
