/* Os instrumentos do painel: o mostrador do perigo de incêndio, como os que há à entrada dos
   parques, e o pinheiro que se acende por cada zona concluída. */
import { desenho } from './recorte.js';
import { copa } from './natureza.js';
import { CLASSES } from '../logica/regras.js';

export const EIXO = [110, 106];
const em = (g, r) => { const a = Math.PI * (1 + g / 180); return [EIXO[0] + Math.cos(a) * r, EIXO[1] + Math.sin(a) * r]; };
const leque = (g0, g1, r0, r1, n = 6) => [...Array.from({ length: n + 1 }, (_, i) => em(g0 + (g1 - g0) * i / n, r1)), ...Array.from({ length: n + 1 }, (_, i) => em(g1 - (g1 - g0) * i / n, r0))];

export const MOSTRADOR = desenho(e => {
  e.cor([[2, 116], ...leque(0, 180, 0, 106, 20).slice(0, 21), [218, 116]], 'folha');
  CLASSES.forEach((c, i) => e.cor(leque(i * 36 + 1.4, i * 36 + 34.6, 48, 97), c.cor));
}, { folha: '#F3E8CB' });
// o ponteiro aponta para cima; roda à volta do eixo
export const PONTEIRO = desenho(e => {
  const [x, y] = EIXO;
  e.cor([[x - 5.5, y + 4], [x - 1, y - 86], [x + 1, y - 86], [x + 5.5, y + 4]], 'tinta'); e.oval(x, y, 11, 11, 'tinta', 14); e.oval(x, y, 4, 4, 'folha', 10);
}, { tinta: '#122F37', folha: '#F3E8CB' });

const pinheirinho = e => copa(e, 15, 37, 34, 5, { cor: 'cor', luz: 'luz', pe: 'pe' });
export const PINHEIRINHO = desenho(pinheirinho, { cor: '#F2C230', luz: '#F9DE8B', pe: '#C08A1B' });
export const PINHEIRINHO_APAGADO = desenho(pinheirinho, { cor: '#183B3E', luz: '#1F4746', pe: '#183B3E' });
