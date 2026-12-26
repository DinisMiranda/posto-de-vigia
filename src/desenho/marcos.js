/* As cinco zonas do mapa, a tabuleta de estado e a legenda. Cada zona é uma cena pequena pousada
   numa clareira, na caixa -124 -122 248 200. Por abrir, é uma prova a uma só tinta. */
import { faca, oval, curva, desenho, emD, estojo } from './recorte.js';
import { DIA, prova } from './tintas.js';
import { penedo } from './natureza.js';
import { pinheiro, carvalho, eucalipto, arbusto, grelhador, mesa, tenda, placaTrilho, carro, lanternaLed, caminhante, pessoa } from './coisas.js';

const cepo = (e, x, y, r) => { e.oval(x, y, r, r * 0.94, 'madeira', 12); e.oval(x - r * 0.05, y - r * 0.05, r * 0.76, r * 0.7, 'madeiraL', 11); e.oval(x, y, r * 0.26, r * 0.24, 'madeira', 7); };

export const RECEITAS = {
  // domingo: mesa posta à sombra do carvalho e o grelhador de pedra aceso
  merendas: e => {
    e.em(-58, 14, {}, () => carvalho(e, 0, 0, 122, 5));
    e.em(58, 16, { escala: 0.8 }, () => { grelhador(e); e.fita([[0, -88], [4, -100], [-2, -112], [8, -126], [18, -136]], t => 3 + Math.sin(Math.PI * t) * 7, 'fumoL'); });
    e.em(97, 24, { escala: 0.36 }, () => pessoa(e, { roupa: ['azulL', 'azul', 'fardaS'], perto: [[7, 138], [2, 116], [-22, 112]] }));
    e.em(-14, 42, { escala: 0.66 }, () => {
      e.em(-68, -4, { escala: 0.62, espelhar: true }, () => pessoa(e, { pose: 'senta', roupa: ['telhaL', 'telhaL', 'telhaS'], longe: null, perto: [[6, 138], [2, 112], [-22, 106]] }));
      mesa(e);
      e.em(74, -4, { escala: 0.62 }, () => pessoa(e, { pose: 'senta', roupa: ['tecido', 'tecido', 'mochila'], comprido: true, longe: null, perto: [[6, 138], [2, 112], [-22, 106]] }));
    });
  },
  // duas tendas debaixo dos pinheiros
  campismo: e => {
    pinheiro(e, -72, 8, 104, 3); pinheiro(e, 78, 6, 118, 8); pinheiro(e, -48, 14, 82, 12);
    e.em(44, 28, { escala: 0.62 }, () => tenda(e, 'pano', 'panoS')); e.em(-30, 38, { escala: 0.86 }, () => tenda(e));
    e.em(34, 48, { escala: 0.52 }, lanternaLed);
  },
  // quem passa no trilho, a chegar à placa
  trilho: e => {
    const P = curva([[-46, 46], [-20, 34], [20, 24], [34, 8], [22, -8], [26, -24]], { por: 8 }), l = t => 26 - t * 21;
    e.fita(P.map(([x, y]) => [x + 2, y + 2]), l, 'sombraC'); e.fita(P, l, 'pano');
    e.em(70, 14, { escala: 0.62 }, () => pinheiro(e, 0, 0, 150, 5)); penedo(e, 82, 24, 0.24, 8);
    e.em(6, 24, { escala: 0.9 }, placaTrilho); arbusto(e, 40, 30, 0.34, 4);
    e.em(-54, 42, { escala: 0.94 }, caminhante);
  },
  // a estrada que sobe, com um carro carregado para férias
  estrada: (e, noMapa = true) => {
    pinheiro(e, 88, 2, 92, 5); pinheiro(e, 68, 0, 74, 9);
    // o troço da estrada do mapa que passa por baixo da clareira
    const P = curva([[116, 41], [60, 37], [4, 31], [-36, 20], [-74, 0], [-98, -30]], { por: 8 });
    if (noMapa) { e.fita(P.map(([x, y]) => [x + 2, y + 3]), t => 35 - t * 4, 'sombraC'); e.fita(P, t => 34 - t * 4, 'estrada'); }
    e.em(-4, 30, { escala: 0.8 }, () => carro(e, ['azulL', 'azul', 'fardaS'], { bagagem: true }));
    arbusto(e, -92, 24, 0.3, 4);
  },
  // eucaliptal em linhas e madeira cortada à espera do camião
  floresta: e => {
    [[-84, 6, 112, 3], [-52, 2, 124, 7], [-20, 5, 116, 12], [14, 1, 126, 5], [48, 5, 114, 9], [82, 3, 120, 14]].forEach(([x, y, h, s]) => eucalipto(e, x, y, h, s));
    pinheiro(e, -96, 20, 70, 4); pinheiro(e, -68, 26, 56, 8);
    // a pilha: topos dos troncos virados para nós
    const [x0, y0, r] = [-18, 41, 9.4], pilha = [[0, 5, 0], [1, 4, 9.6], [2, 3, 19.2]].flatMap(([fila, n, dx]) => Array.from({ length: n }, (_, i) => [x0 + dx + i * 19.4, y0 - fila * 16.6]));
    for (const [x, y] of pilha) { e.barra([x, y], [x + 40, y - 17], r * 1.96, 'madeiraS'); e.barra([x - 1.6, y - 4], [x + 38.4, y - 21], r * 1.1, 'madeira'); }
    for (const [x, y] of pilha) cepo(e, x, y, r);
    e.em(-54, 42, {}, () => { e.cor([[-12, 0], [-11, -13], [11, -13], [13, 0]], 'madeira'); e.oval(0, -13, 11, 3.8, 'madeiraL', 14); });
  },
};
const FECHADA = prova(DIA, '#54786F', '#D3D9B8', 6);
let k = 600;
export const MARCO = Object.fromEntries(Object.entries(RECEITAS).map(([id, r]) => [id, { cor: desenho(r, DIA, ++k), prova: desenho(r, FECHADA, k) }]));

/* A clareira onde a zona assenta: terra clara, terra por abrir ou a cor do perigo do dia. */
const TERRA = [[-86, 20], [-94, 3], [-80, -15], [-46, -25], [0, -30], [48, -25], [86, -14], [97, 6], [88, 27], [58, 43], [14, 51], [-34, 50], [-68, 41]];
export const chao = (cor, borda) => desenho(e => { const p = faca(curva(TERRA, { fechada: true }), 7, 10, 24); e.cor(p.map(([x, y]) => [x + 3, y + 5]), borda); e.cor(p, cor); }, {}, 1);
// o anel da zona escolhida
export const ANEL = (() => { const e = estojo(3), por = (k, d) => faca(curva(TERRA, { fechada: true }), 7, 10, 24).map(([x, y]) => [x * k, (y - 10) * k * d + 10]); return emD(por(1.13, 1.1)) + emD(por(1.08, 1.02)); })();
// "é aqui": a bandeirola do posto, espetada na zona de onde veio o alerta
export const ATENCAO = desenho(e => {
  e.barra([-100, 34], [-100, -52], 4, 'pau'); e.cor([[-102, -52], [-146, -40], [-102, -24]], 'pano'); e.cor([[-102, -30], [-124, -32.6], [-102, -24]], 'sombra');
}, { pau: '#3A2B2B', pano: '#D04A2F', sombra: '#8E2D27' });

/* Estados, para as etiquetas e a legenda: caixa 0 0 28 28. */
export const SELOS = {
  concluida: desenho(e => { e.oval(14, 14, 12.5, 12.5, 'a', 16); e.cor([[7.6, 14.4], [10.2, 11.8], [12.8, 14.5], [18.4, 8.4], [21, 10.8], [12.8, 19.8]], 'b'); }, { a: '#2F5D45', b: '#F3E8CB' }),
  'por-explorar': desenho(e => { e.barra([7, 26], [7, 2.6], 2.8, 'a'); e.cor([[8.4, 3], [25, 8.2], [8.4, 14.6]], 'b'); }, { a: '#122F37', b: '#B53C24' }),
  bloqueada: desenho(e => { e.cor([[8, 13], [8, 8], [11, 3.4], [17, 3.4], [20, 8], [20, 13], [17, 13], [17, 8.8], [15.6, 6.4], [12.4, 6.4], [11, 8.8], [11, 13]], 'a'); e.cor([[5, 12.4], [23, 12.4], [22.6, 25], [5.4, 25]], 'a'); e.oval(14, 17.4, 2.3, 2.3, 'b', 9); e.cor([[13, 18], [15, 18], [15.6, 22], [12.4, 22]], 'b'); }, { a: '#48574F', b: '#E5D8B2' }),
};
export const AMOSTRA_ESTRADA = desenho(e => { const P = curva([[0, 15], [14, 15], [30, 8], [46, 7]], { por: 8 }); e.fita(P.map(([x, y]) => [x, y + 2]), 9, 'b'); e.fita(P, 8, 'a'); }, { a: '#DDB97C', b: '#A98B55' });
export const AMOSTRA_TRILHO = desenho(e => { for (const [x, y] of [[2, 14], [18, 11], [34, 9]]) e.barra([x, y], [x + 10, y - 2], 4.4, 'a'); }, { a: '#8E2D27' });
