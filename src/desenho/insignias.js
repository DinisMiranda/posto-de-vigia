/* As insígnias, bordadas como os emblemas dos parques: cada uma com o seu recorte. Por ganhar, é
   uma prova a uma só tinta. */
import { faca, oval, curva, desenho } from './recorte.js';
import { DIA, prova } from './tintas.js';
import { copa } from './natureza.js';

const PALETA = { ...DIA, aba: '#F3E8CB', fundo: '#122F37', ceu: '#4F8D92', ceuL: '#8DB8A9', ceuLL: '#EBDDB0', queimado: '#C9532C', queimadoL: '#E3872D', cinza: '#3A2B2B' };
const dentro = (pts, d, [cx, cy]) => pts.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy); return [x - (x - cx) / l * d, y - (y - cy) / l * d]; });
// corta uma forma pela borda do emblema: só fica o que está dentro (o contorno é convexo)
function cortar(pts, borda) {
  let P = pts;
  for (let i = 0; i < borda.length && P.length; i++) {
    const [ax, ay] = borda[i], [bx, by] = borda[(i + 1) % borda.length], lado = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax), Q = [];
    P.forEach((p, k) => { const q = P[(k + 1) % P.length], a = lado(p), b = lado(q); if (a >= 0) Q.push(p); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); Q.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
    P = Q;
  }
  return P;
}
function emblema(e, borda, centro, miolo) {
  const vivo = dentro(borda, 5.5, centro);
  e.cor(borda, 'aba');
  const c = { ...e, cor: (pts, tinta) => { const q = cortar(pts, vivo); if (q.length > 2) e.cor(q, tinta); }, tudo: tinta => e.cor(vivo, tinta) };
  c.faca = (pts, tinta, a, b) => c.cor(faca(pts, e.nova(), a, b), tinta); c.oval = (cx, cy, rx, ry, tinta, n = 18) => c.cor(oval(cx, cy, rx, ry, n), tinta); c.barra = e.barra;
  miolo(c);
}
const arco = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });

const RECEITAS = {
  // a serra ao nascer do sol, com o pinhal à frente
  'conhecedor-serra': e => emblema(e, [[10, 120], ...arco(60, 56, 50, 180, 360, 18), [110, 120]], [60, 74], c => {
    c.tudo('ceu'); c.cor([[0, 46], [40, 42], [80, 47], [120, 43], [120, 130], [0, 130]], 'ceuL'); c.cor([[0, 62], [60, 58], [120, 63], [120, 130], [0, 130]], 'ceuLL'); c.oval(78, 52, 15, 15, 'flor', 16);
    c.cor([[0, 86], [18, 70], [30, 58], [38, 38], [44, 33], [52, 50], [62, 56], [74, 52], [88, 62], [104, 72], [120, 80], [120, 130], [0, 130]], 'serraL');
    c.cor([[44, 33], [52, 50], [62, 56], [60, 68], [66, 80], [58, 92], [50, 78], [46, 60], [48, 48]], 'serraS'); c.cor([[74, 52], [88, 62], [104, 72], [98, 84], [88, 90], [84, 74], [76, 64]], 'serraS'); c.cor([[30, 58], [36, 46], [34, 66], [26, 84], [24, 72]], 'serraS');
    c.cor([[0, 90], [30, 84], [66, 92], [96, 86], [120, 92], [120, 130], [0, 130]], 'monteL');
    [[22, 122, 40], [40, 126, 46], [60, 128, 38], [80, 126, 48], [99, 122, 40]].forEach(([x, y, h], i) => copa(c, x, y, h, i + 3)); c.cor([[0, 114], [120, 114], [120, 130], [0, 130]], 'mata');
  }),
  // a mata de um lado, o fogo do outro, e a faixa limpa a meio
  estrategista: e => emblema(e, [[12, 15], [60, 8], [108, 15], [109, 62], [98, 92], [60, 122], [22, 92], [11, 62]], [60, 62], c => {
    c.tudo('ceuLL'); c.cor([[70, 0], [120, 0], [120, 130], [64, 130]], 'fundo'); c.cor([[0, 88], [60, 84], [60, 130], [0, 130]], 'monteL');
    copa(c, 27, 96, 58, 4); copa(c, 45, 106, 72, 8);
    c.faca(curva([[75, 96], [77, 74], [88, 58], [87, 34], [101, 56], [104, 80], [97, 100], [84, 108]], { fechada: true }), 'fogo', 5, 12); c.faca(curva([[80, 96], [83, 78], [91, 66], [98, 82], [94, 98], [86, 103]], { fechada: true }), 'fogo2', 5, 11); c.faca(curva([[85, 96], [89, 82], [94, 92], [89, 101]], { fechada: true }), 'fogo3', 4, 9);
    c.cor([[56, 0], [70, 0], [70, 130], [54, 130]], 'colina'); c.cor([[56, 0], [61, 0], [60, 130], [54, 130]], 'colinaL');
  }),
  // os binóculos, com a serra nas lentes
  observador: e => emblema(e, oval(60, 64, 54, 54, 30), [60, 64], c => {
    c.tudo('ceu'); c.cor([[0, 78], [30, 70], [64, 80], [96, 70], [120, 76], [120, 130], [0, 130]], 'monteS');
    for (const s of [-1, 1]) {
      const X = v => 60 + s * v;
      c.cor([[X(3), 46], [X(8), 32], [X(25), 32], [X(29), 48], [X(35), 78], [X(3), 78]], 'fundo'); c.cor([[X(8), 27], [X(25), 27], [X(25), 35], [X(8), 35]], 'aba');
      c.oval(X(21), 82, 20, 20, 'fundo', 20); c.oval(X(21), 82, 15, 15, 'ceuLL', 18);
      c.cor([[X(21) - 14, 88], [X(21) - 5, 76], [X(21) + 1, 82], [X(21) + 6, 78], [X(21) + 14, 88], [X(21) + 9, 95], [X(21), 97], [X(21) - 9, 95]], 'mata');
    }
    c.cor([[52, 50], [68, 50], [68, 68], [52, 68]], 'fundo');
  }),
  // a mesma árvore em dois verões
  'outro-verao': e => emblema(e, [[60, 6], [72, 12], [108, 50], [114, 62], [108, 74], [72, 112], [60, 118], [48, 112], [12, 74], [6, 62], [12, 50], [48, 12]], [60, 62], c => {
    c.tudo('ceuLL'); c.cor([[60, 0], [130, 0], [130, 130], [60, 130]], 'queimado'); c.cor([[0, 88], [60, 86], [60, 130], [0, 130]], 'monteL'); c.cor([[60, 86], [120, 88], [120, 130], [60, 130]], 'cinza');
    c.cor([[60, 24], [48, 26], [40, 34], [30, 38], [27, 50], [21, 58], [27, 68], [36, 76], [48, 76], [60, 80]], 'mata'); c.cor([[52, 32], [42, 38], [34, 46], [30, 58], [40, 60], [48, 50], [54, 42]], 'mataL');
    c.cor([[60, 60], [55, 72], [54, 100], [60, 100]], 'madeiraS'); c.cor([[60, 40], [63, 62], [66, 78], [67, 100], [60, 100]], 'cinza');
    for (const [a, b, g] of [[[62, 74], [84, 54], 4], [[62, 60], [76, 36], 3.4], [[74, 63], [92, 62], 2.6], [[69, 48], [84, 42], 2.2], [[61, 50], [64, 24], 3]]) c.barra(a, b, g, 'cinza', 1);
  }),
};
// por ganhar, a tinta é um pouco mais clara ou mais escura do que aquilo onde a insígnia assenta
const SEM_TINTA = { chapa: prova(PALETA, '#17393C', '#4C7A76'), papel: prova(PALETA, '#C6B688', '#EBDFBD'), madeira: prova(PALETA, '#5C3722', '#A9785A') };
export const INSIGNIA = Object.fromEntries(Object.keys(RECEITAS).map((id, i) => [id, { ganha: desenho(RECEITAS[id], PALETA, i + 60), porGanhar: Object.fromEntries(Object.entries(SEM_TINTA).map(([onde, p]) => [onde, desenho(RECEITAS[id], p, i + 60)])) }]));

/* Subir de nível: a tabuleta da torre, com o sol por trás. */
export const NIVEL_NOVO = desenho(e => emblema(e, arco(60, 62, 56, 0, 345, 23), [60, 62], c => {
  c.tudo('ceu'); for (let i = 0; i < 9; i++) { const a = (200 + i * 17.5) * Math.PI / 180, b = a + 0.15; c.cor([[60, 74], [60 + Math.cos(a) * 90, 74 + Math.sin(a) * 90], [60 + Math.cos(b) * 90, 74 + Math.sin(b) * 90]], 'ceuL'); }
  c.oval(60, 72, 25, 25, 'flor', 20); c.cor([[0, 88], [26, 80], [60, 90], [92, 80], [120, 86], [120, 130], [0, 130]], 'monteS');
  c.cor([[36, 48], [60, 30], [84, 48]], 'telhaL'); c.cor([[60, 30], [84, 48], [62, 48]], 'telhaS'); c.cor([[42, 48], [78, 48], [78, 64], [42, 64]], 'parede'); c.cor([[63, 48], [78, 48], [78, 64], [63, 64]], 'paredeS'); c.cor([[45, 51], [60, 51], [60, 59], [45, 59]], 'vidro'); c.cor([[66, 51], [76, 51], [76, 59], [66, 59]], 'vidroS'); c.cor([[36, 63], [84, 63], [84, 68], [36, 68]], 'madeira');
  for (const [a, b, g] of [[[44, 68], [38, 108], 4], [[76, 68], [82, 108], 4], [[43, 74], [79, 90], 2], [[77, 74], [41, 90], 2], [[41, 90], [82, 107], 2], [[79, 90], [38, 107], 2], [[41, 90], [79, 90], 2.4]]) c.barra(a, b, g, 'madeiraS');
  c.cor([[0, 106], [120, 104], [120, 130], [0, 130]], 'mata');
}), PALETA, 71);
