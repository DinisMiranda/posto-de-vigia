/* Os instrumentos do painel do vigia: a placa de perigo em meia-lua, com ponteiro, como as que
   há à entrada dos parques; os cinco pinheiros das zonas; os parafusos da chapa. */
import { arestas, curva, elipse } from './tinta.js';
import { desenho } from './svg.js';
import { esboco } from './lapis.js';
import { CLASSES } from '../logica/regras.js';

const reto = { suave: false };
export const escuro = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

/* ---------- perigo ---------- caixa de 220 x 124, eixo do ponteiro em (110, 108) */
export const EIXO = [110, 108];
const setor = (r0, r1, de, ate) => {
  const [cx, cy] = EIXO, n = 9, p = (r, a) => [cx - Math.cos(a * Math.PI / 180) * r, cy - Math.sin(a * Math.PI / 180) * r];
  return [...Array.from({ length: n }, (_, i) => p(r1, de + (ate - de) * i / (n - 1))), ...Array.from({ length: n }, (_, i) => p(r0, ate - (ate - de) * i / (n - 1)))];
};
export const MOSTRADOR = desenho(401, e => {
  const [cx, cy] = EIXO;
  const placa = [...elipse(cx, cy, 104, 102, { de: 180, ate: 360, n: 40 }), [cx + 103, cy + 9], [cx - 103, cy + 9]];
  e.forma(arestas(placa, 5), '#F9F2E3', { sombras: [['#DCCDB4', 0, 6]], largura: 5, ...reto });
  CLASSES.forEach((c, i) => {
    const s = arestas(setor(47, 93, i * 36 + 0.8, i * 36 + 35.2), 4);
    e.sombra(s, escuro(c.cor, 0.8), 3, 5, e.cor(s, c.cor, { ...reto, desvio: 1.1 }), reto);
  });
  const arco = r => elipse(cx, cy, r, r, { de: 180, ate: 360, n: Math.round(r / 2) });
  e.linha(arco(93), 3.6, { entrada: 6, saida: 14 }); e.linha(arco(47), 3, { entrada: 6, saida: 14 });
  for (const a of [36, 72, 108, 144]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); e.linha([[cx - c * 47, cy - s * 47], [cx - c * 93, cy - s * 93]], 2.8, { entrada: 5, saida: 8 }); }
  e.brilho([[27, 76], [36, 55], [50, 38]], 4.6);
});
// aponta para cima; roda à volta do eixo
export const PONTEIRO = desenho(402, e => {
  const [cx, cy] = EIXO;
  e.forma(arestas([[cx - 6, cy + 2], [cx - 2.4, cy - 60], [cx - 9, cy - 58], [cx, cy - 80], [cx + 9, cy - 58], [cx + 2.4, cy - 60], [cx + 6, cy + 2]], 4), '#231C18', { largura: 2.4, ...reto, desvio: 0 });
  e.forma(elipse(cx, cy, 11, 11, { n: 18 }), '#F8CD48', { sombras: [['#DDA526', 3, 3]], largura: 4 });
});

/* ---------- zonas concluídas ---------- caixa de 30 x 40 */
const pinheirinho = e => {
  e.forma(arestas([[12.4, 28], [12, 38], [18, 38], [17.6, 28]], 3), '#B67F47', { largura: 2.6, ...reto, desvio: 0.5 });
  e.forma([[15, 3], [20, 13], [18, 13], [25, 22], [21, 22], [28, 31], [15, 33], [2, 31], [9, 22], [5, 22], [12, 13], [10, 13]], '#6FAE6B', { sombras: [['#4C8A5A', 4, 2]], largura: 3, suave: false, passo: 3, desvio: 0.8 });
};
export const PINHEIRINHO = desenho(410, pinheirinho);
export const PINHEIRINHO_LAPIS = esboco(411, pinheirinho, { minimo: 1.7 });

export const PARAFUSO = desenho(412, e => {
  e.forma(elipse(10, 10, 6.4, 6.4, { n: 14 }), '#E3E5E0', { sombras: [['#A9B2AF', 2.4, 2.4]], largura: 2.8, desvio: 0.6 });
  e.linha([[6.6, 12.6], [13.4, 7.4]], 2.2, { entrada: 2, saida: 2 });
});

// o alfinete que prende as fichas: a ponta entra no papel em (0,0)
export const PREGO = desenho(413, e => {
  e.linha([[0, 0], [1, -9]], 2.6, { entrada: 5, saida: 1 });
  e.forma([[-6, -9], [-5, -13], [-3.4, -16], [-7, -21], [-2, -24.4], [6, -23], [8, -18.6], [4.4, -15], [7.4, -10.4], [6, -7.6], [0, -6.8]], '#8CC6DE', { sombras: [['#5E9DBB', 3, 2.4]], largura: 3, desvio: 0.6, passo: 3 });
  e.brilho([[-3.4, -20], [0, -21.6]], 2.4);
});

/* ---------- papel e lápis ---------- */
// contagem à mão: quatro traços e o quinto a cortá-los. Caixa de 56 x 42.
const TRACOS = [[[9, 5], [8.4, 20], [9, 38]], [[20.6, 4], [20.8, 21], [19.8, 37]], [[32, 6], [31.4, 21], [32.4, 39]], [[43.6, 4], [44, 20], [43, 37]], [[1, 31], [17, 24], [35, 16], [54, 8]]];
export const RISQUINHOS = TRACOS.map((p, i) => ({
  tinta: desenho(430 + i, e => e.linha(p, 5, { entrada: 5, saida: 14, tremor: 0.5 })),
  lapis: desenho(440 + i, e => e.linha(p, 2.7, { entrada: 4, saida: 8, tremor: 0.5 }), { tinta: '#4C6E9E' }),
}));
// círculo à volta da letra escolhida. Caixa de 48 x 48.
const LETRA = [[27, 4], [15, 5], [5, 15], [4, 28], [13, 41], [28, 44], [41, 36], [45, 22], [38, 9], [25, 3], [13, 7]];
export const ANEL_LETRA = desenho(450, e => e.linha(LETRA, 3.4, { entrada: 8, saida: 20, passo: 4 }));
export const ANEL_LETRA_D = 'M' + curva(LETRA, { por: 5 }).map(p => p.map(v => Math.round(v * 10) / 10).join(' ')).join('L');
