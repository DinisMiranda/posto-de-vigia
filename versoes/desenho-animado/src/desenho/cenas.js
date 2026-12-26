/* Os elementos das cenas dos desafios, desenhados com a caneta. Cada um tem a base em (0,0) e
   cresce para cima (y negativo), à escala 1, dentro da caixa de toque definida em DesafioCena. */
import { arestas, elipse, retangulo } from './tinta.js';
import { desenho } from './svg.js';

const C = {
  verde: ['#6FAE6B', '#4C8A5A'], folha: ['#8DBB5E', '#6A9A4B'], seco: ['#E3C877', '#C2A04F'],
  madeira: ['#D9A96B', '#B67F47'], tronco: ['#B67F47', '#8B5A30'], pedra: ['#D3CFC4', '#A9A9A6'],
  ferro: ['#8B8F92', '#5F6468'], lume: ['#F58A3C', '#FFD56A'], brasa: '#E04A3A', cinza: ['#A5A09A', '#7C7772'],
  agua: ['#8CC6DE', '#5E9DBB'], bidao: ['#5FA37A', '#3F7D5B'],
};
const canto = (pts, passo = 4) => arestas(pts, passo);
const reto = { suave: false };

/* ---------- vegetação ---------- */
// uma saia de ramos, com a barra em ondas
const saia = (topo, base, meia) => {
  const h = base - topo;
  return [[0, topo], [meia * 0.34, topo + h * 0.46], [meia * 0.74, topo + h * 0.8], [meia, base], [meia * 0.62, base + 7], [meia * 0.3, base], [0, base + 8], [-meia * 0.34, base], [-meia * 0.66, base + 7], [-meia, base - 1], [-meia * 0.7, topo + h * 0.78], [-meia * 0.32, topo + h * 0.44]];
};
const pinheiro = desenho(21, e => {
  e.riscos(-46, 50, 2);
  e.forma(canto([[-8, 0], [-6, -48], [6, -48], [9, 0]]), C.tronco[0], { sombras: [[C.tronco[1], 5, 0]], largura: 4.4, ...reto });
  for (const [t, b, m] of [[-112, -36, 60], [-150, -74, 48], [-180, -112, 35]]) {
    e.forma(saia(t, b, m), C.verde[0], { sombras: [[C.verde[1], 11, 9]], largura: 5 });
    e.linha([[-m * 0.45, b - 12], [-m * 0.36, b - 20], [-m * 0.24, b - 13]], 2.3);
    e.linha([[m * 0.08, b - 24], [m * 0.18, b - 32], [m * 0.3, b - 25]], 2.3);
  }
});
const carvalho = desenho(22, e => {
  e.riscos(-34, 40, 2);
  e.forma([[-13, 1], [-8, -34], [-26, -72], [-14, -78], [0, -54], [16, -84], [28, -78], [10, -36], [15, 1]], C.tronco[0], { sombras: [[C.tronco[1], 6, 0]], largura: 4.6 });
  e.linha([[-3, -12], [-1, -24]], 2.2); e.linha([[5, -22], [4, -34]], 2);
  const copa = [[-66, -78], [-78, -96], [-68, -118], [-50, -122], [-44, -146], [-18, -156], [2, -148], [22, -160], [48, -148], [54, -128], [74, -118], [78, -94], [62, -76], [40, -80], [22, -70], [0, -78], [-24, -69], [-46, -80]];
  e.forma(copa, C.folha[0], { sombras: [[C.folha[1], 13, 15]], largura: 5.4 });
  for (const [x, y] of [[-46, -100], [-14, -128], [22, -112], [46, -132], [-12, -94]]) e.linha([[x - 8, y + 2], [x - 3, y - 5], [x + 1, y + 1], [x + 6, y - 5], [x + 10, y + 1]], 2.3);
});
const folhinha = (e, x, y, dx, h, c = C.seco[0], w = 7) => e.forma([[x - w / 2, y], [x + dx * 0.35 - w / 2, y - h * 0.55], [x + dx, y - h], [x + dx * 0.4 + w / 2, y - h * 0.5], [x + w / 2, y]], c, { largura: 2.1, desvio: 0.8 });
// mato seco: uma moita espetada, com ramos partidos a sair
const arbusto = desenho(23, e => {
  e.riscos(-52, 60, 5);
  for (const [x, a, b] of [[-26, -42, -54], [20, 26, -66], [40, 58, -44]]) e.linha([[x, -12], [(x + a) / 2 - 2, (b - 12) / 2], [a, b]], 3, { entrada: 3, saida: 7 });
  const moita = [[-50, 2], [-63, -13], [-49, -15], [-56, -32], [-39, -28], [-38, -48], [-23, -36], [-13, -57], [-3, -41], [9, -60], [16, -41], [31, -53], [34, -33], [50, -37], [46, -20], [63, -17], [52, 2], [30, 6], [2, 4], [-28, 6]];
  e.forma(canto(moita, 5), C.seco[0], { sombras: [[C.seco[1], 9, 10]], largura: 4.4, ...reto });
  for (const [x, a, b, m] of [[-24, -33, -21, -15], [-2, -9, -30, 5], [22, 15, -23, 30], [38, 34, -14, 45], [-38, -44, -13, -33]]) e.linha([[a, b], [x, -4], [m, b + 4]], 2.2, { entrada: 5, saida: 6, suave: false });
});
const erva = desenho(24, e => {
  for (const [x, dx, h] of [[-28, -14, 32], [-14, 4, 42], [-2, -11, 36], [8, -2, 46], [18, 13, 36], [28, 12, 24]]) folhinha(e, x, 1, dx, h);
});

/* ---------- fumo e lume ---------- */
// um fio de fumo desenhado: sobe às curvas e desfaz-se
const fumo = (e, x, y, h, lado = 1, w = 3) => e.linha([[x, y], [x + 7 * lado, y - h * 0.22], [x - 5 * lado, y - h * 0.46], [x + 8 * lado, y - h * 0.72], [x + 1 * lado, y - h]], w, { cor: '#6B635C', entrada: 10, saida: 26 });
const lingua = (x, b, l, h, inc = 0) => [[x - l, b], [x - l * 1.12, b - h * 0.34], [x - l * 0.5 + inc * 0.4, b - h * 0.62], [x + inc, b - h], [x + l * 0.45 + inc * 0.4, b - h * 0.6], [x + l * 1.06, b - h * 0.32], [x + l, b], [x, b + 4]];

/* ---------- parque de merendas ---------- */
const fogueira = desenho(31, e => {
  e.riscos(-50, 54, 4);
  e.grupo('fumo', () => { fumo(e, -6, -74, 42, 1); fumo(e, 14, -62, 34, -1, 2.4); });
  for (const p of [[[-32, -16], [26, -4]], [[-26, -3], [30, -17]]]) {
    const [[x0, y0], [x1, y1]] = p, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * 5, ny = (x1 - x0) / l * 5;
    e.forma(canto([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]), C.tronco[0], { sombras: [[C.tronco[1], 0, 4]], largura: 3.6, ...reto });
  }
  e.grupo('chamas', () => {
    e.forma([[-22, -10], [-27, -28], [-17, -40], [-15, -56], [-4, -46], [2, -72], [13, -52], [16, -40], [24, -46], [25, -24], [20, -10], [0, -5]], C.lume[0], { sombras: [[C.brasa, -7, -2]], largura: 4.2 });
    e.forma(lingua(1, -10, 10, 32, 2), C.lume[1], { largura: 2.4, desvio: 1 });
  });
  for (const [x, y, r] of [[-40, 0, 10], [-23, 4, 11], [-3, 6, 11], [18, 5, 11], [37, 1, 10]]) e.forma(elipse(x, y - 3, r, r * 0.76, { rodar: x }), C.pedra[0], { sombras: [[C.pedra[1], 4, 4]], largura: 3.6 });
});
const cinzas = desenho(32, e => {
  e.riscos(-46, 48, 4);
  e.grupo('fumo', () => { fumo(e, -8, -26, 44, 1, 2.8); fumo(e, 14, -24, 32, -1, 2.3); });
  e.forma([[-44, 1], [-36, -12], [-22, -16], [-10, -26], [6, -24], [18, -16], [34, -12], [44, 1], [20, 5], [-20, 5]], C.cinza[0], { sombras: [[C.cinza[1], 9, 8]], largura: 4.6 });
  for (const [x, y, r] of [[-15, -8, 5], [5, -13, 4.4], [20, -5, 4.6], [-29, -3, 3.4]]) e.forma(elipse(x, y, r * 1.25, r, { rodar: 15 }), C.lume[0], { sombras: [[C.brasa, 2, 2]], largura: 2.4, desvio: 0.6 });
  for (const [x, y] of [[-4, -4], [12, -17], [30, -4], [-22, -12]]) e.ponto(x, y, 1.6);
  for (const [x, dx, h] of [[-45, -8, 20], [45, 9, 22], [38, 3, 15]]) folhinha(e, x, 4, dx, h);
});
const descartavel = desenho(33, e => {
  for (const [x, dx, h] of [[-40, -10, 24], [-30, -5, 17], [38, 9, 26], [30, 3, 18]]) folhinha(e, x, 3, dx, h);
  e.riscos(-36, 38, 4);
  e.forma(canto([[-34, -18], [34, -18], [27, 1], [-27, 1]], 3), '#DDE0DE', { sombras: [['#A9B2AF', 6, 5]], largura: 4, ...reto });
  for (const x of [-18, -7, 4, 15]) e.linha([[x, -12], [x - 1, -4]], 2);
  e.forma(elipse(0, -18, 34, 6), '#4A4240', { largura: 3.6 });
  for (const [x, y] of [[-20, -18], [-9, -20], [3, -17], [13, -20], [22, -18]]) e.forma(elipse(x, y, 4.4, 2.5), C.lume[0], { largura: 0, desvio: 0.4 });
  e.linha([[-32, -20], [0, -23], [32, -20]], 2.2); e.linha([[-30, -16], [0, -14], [30, -16]], 2);
  e.grupo('fumo', () => { fumo(e, -12, -27, 20, 1, 2.2); fumo(e, 4, -29, 19, -1, 2.2); fumo(e, 18, -26, 18, 1, 2.2); });
  for (const [x, dx, h] of [[-22, -7, 14], [-6, 3, 11], [14, 5, 14]]) folhinha(e, x, 7, dx, h);
});
const grelhador = desenho(34, e => {
  e.riscos(-50, 54, 3);
  e.forma(canto([[-47, 0], [-46, -58], [46, -58], [47, 0]]), C.pedra[0], { sombras: [[C.pedra[1], 13, 0]], largura: 5, ...reto });
  e.linha([[-44, -40], [-10, -41], [44, -39]], 2.4); e.linha([[-44, -20], [6, -21], [44, -19]], 2.4);
  for (const [x, a, b] of [[-16, -57, -41], [18, -57, -40], [-30, -39, -21], [2, -39, -21], [29, -38, -20], [-12, -19, -2], [20, -19, -2]]) e.linha([[x, a], [x + 1, b]], 2.2);
  e.forma(canto([[-52, -66], [52, -66], [50, -57], [-50, -57]], 3), '#7E7A76', { sombras: [['#5A5654', 0, 4]], largura: 4, ...reto });
  for (const x of [-26, -10, 7, 23]) e.forma(elipse(x, -69, 6.5, 4), C.lume[0], { largura: 0, desvio: 0.6 });
  e.linha([[-42, -73], [42, -73]], 3.6, { entrada: 4, saida: 4 });
  for (const x of [-36, -24, -12, 0, 12, 24, 36]) e.linha([[x, -76], [x, -67]], 2.2, { entrada: 2, saida: 3 });
  e.grupo('fumo', () => fumo(e, -4, -78, 15, 1, 2.4));
});
const balde = desenho(35, e => {
  e.riscos(-16, 20, 2, { altura: 7 });
  e.linha([[-18, -30], [-12, -46], [0, -51], [12, -46], [18, -30]], 3);
  e.forma(canto([[-19, -31], [19, -31], [14, 0], [-14, 0]], 3), C.agua[0], { sombras: [[C.agua[1], 6, 2]], largura: 4.2, ...reto });
  e.forma(elipse(0, -31, 19, 5), '#D6ECF3', { largura: 3 });
  e.linha([[-15, -12], [0, -9], [15, -12]], 2.2);
  e.brilho([[-11, -23], [-9, -14]], 4);
});
const contentor = desenho(36, e => {
  e.riscos(-26, 30, 3);
  for (const x of [-15, 15]) e.forma(elipse(x, -3, 5, 5), '#4A4240', { largura: 3 });
  e.forma(canto([[-23, -54], [23, -54], [19, -4], [-19, -4]], 3), C.bidao[0], { sombras: [[C.bidao[1], 7, 0]], largura: 4.6, ...reto });
  for (const x of [-9, 1, 11]) e.linha([[x, -44], [x * 0.86, -14]], 2.3);
  e.forma(canto([[-28, -62], [-20, -69], [20, -69], [28, -62], [26, -54], [-26, -54]], 3), C.bidao[0], { sombras: [[C.bidao[1], 0, 6]], largura: 4.4, ...reto });
  e.brilho([[-19, -63], [-6, -65]], 3.4);
});
const mesa = desenho(37, e => {
  e.riscos(-70, 74, 3);
  for (const s of [-1, 1]) {
    e.forma(canto([[s * 30, -44], [s * 40, -44], [s * 58, 1], [s * 47, 1]], 3), C.madeira[1], { largura: 3.8, ...reto });
    e.forma(canto([[s * 46, -44], [s * 36, -44], [s * 20, 1], [s * 30, 1]], 3), C.madeira[0], { largura: 3.8, ...reto });
  }
  e.forma(retangulo(-80, -26, 80, -16, 3), C.madeira[0], { sombras: [[C.madeira[1], 0, 4]], largura: 4, ...reto });
  e.forma(retangulo(-70, -52, 70, -40, 3), '#EFD3A0', { sombras: [[C.madeira[0], 0, 5]], largura: 4.4, ...reto });
  e.linha([[-54, -47], [-20, -46]], 2); e.linha([[4, -46], [44, -47]], 2); e.linha([[-60, -21], [-34, -21]], 2); e.linha([[20, -21], [58, -22]], 2);
});

/* ---------- pessoas ----------
   A cor da camisola escolhe também a pele e o cabelo, para não serem todas iguais. */
const GENTE = {
  '#3F7FA6': { pele: ['#E8B184', '#CF9468'], cabelo: '#4A3226', tipo: 'curto' },
  '#C0572B': { pele: ['#C98E62', '#AD744A'], cabelo: '#2E211B', tipo: 'apanhado' },
};
const guardadas = new Map();
export function pessoa(papel, cor) {
  const chave = papel + cor;
  if (guardadas.has(chave)) return guardadas.get(chave);
  const g = GENTE[cor] ?? { pele: ['#DDA274', '#C2875A'], cabelo: '#5B3B25', tipo: papel === 'caminhante' ? 'chapeu' : 'curto' };
  const escuro = '#' + [1, 3, 5].map(i => Math.round(parseInt(cor.slice(i, i + 2), 16) * 0.76).toString(16).padStart(2, '0')).join('');
  const p = desenho(papel.length * 7 + parseInt(cor.slice(1, 4), 16) % 90, e => {
    e.riscos(-18, 20, 2, { altura: 6 });
    if (papel === 'caminhante') e.forma(retangulo(6, -74, 27, -38, 8), C.madeira[1], { sombras: [[C.tronco[1], 5, 3]], largura: 3.6, ...reto });
    if (g.tipo === 'apanhado') e.forma([[9, -98], [21, -96], [24, -84], [17, -74], [10, -84]], g.cabelo, { largura: 3 });
    // pernas e botas
    for (const s of [-1, 1]) {
      e.forma(retangulo(s < 0 ? -13 : 2, -36, s < 0 ? -2 : 13, -4, 3), '#6E7F95', { sombras: [['#51617A', 4, 0]], largura: 3.4, ...reto });
      e.forma([[s * 8 - 8, 1], [s * 8 - 7, -7], [s * 8 + 5, -7], [s * 8 + 7, 1]], C.tronco[1], { largura: 3 });
    }
    // corpo
    e.forma([[-15, -34], [-17, -56], [-12, -71], [0, -74], [12, -71], [17, -56], [15, -34], [0, -31]], cor, { sombras: [[escuro, 6, 3]], largura: 4 });
    // braços
    if (papel === 'fumador') {
      e.forma([[-13, -68], [-20, -58], [-20, -42], [-14, -40], [-12, -54]], cor, { largura: 3.2 });
      e.forma([[10, -68], [22, -66], [25, -78], [19, -84], [15, -76], [9, -74]], g.pele[0], { largura: 3.2 });
    } else if (papel === 'caminhante') {
      e.forma([[13, -68], [22, -58], [20, -44], [14, -44], [12, -54]], g.pele[0], { largura: 3.2 });
      // a garrafa reutilizável na mão, bem à vista
      e.forma(retangulo(-36, -66, -22, -40, 4, 3), '#7FC4DC', { sombras: [['#4C97B5', 4, 3]], largura: 3.2, ...reto }); e.forma(retangulo(-33, -73, -25, -66, 2, 3), '#E3E5E0', { largura: 2.6, desvio: 0.5, ...reto });
      e.linha([[-34, -57], [-24, -57.6]], 2); e.brilho([[-32, -62], [-32, -48]], 2.4);
      e.forma([[-10, -68], [-20, -60], [-28, -52], [-25, -45], [-14, -52]], g.pele[0], { largura: 3.2 });
    } else {
      e.forma([[-13, -68], [-22, -58], [-20, -44], [-14, -44], [-12, -54]], g.pele[0], { largura: 3.2 });
      e.forma([[13, -68], [22, -58], [20, -44], [14, -44], [12, -54]], g.pele[0], { largura: 3.2 });
    }
    // cabeça
    const cabeca = elipse(0, -87, 14.5, 14);
    e.forma(cabeca, g.pele[0], { sombras: [[g.pele[1], 5, 4]], largura: 4 });
    if (g.tipo === 'chapeu') {
      e.forma([[-24, -92], [-10, -96], [10, -96], [24, -92], [12, -89], [-12, -89]], C.seco[0], { sombras: [[C.seco[1], 0, 3]], largura: 3.4 });
      e.forma([[-11, -94], [-9, -103], [9, -103], [11, -94]], C.seco[0], { largura: 3.2 });
    } else e.forma([[-15, -86], [-15, -98], [-4, -104], [8, -103], [16, -94], [14, -86], [8, -94], [-6, -95]], g.cabelo, { largura: 3 });
    // cara: dois pontos, um sorriso e as faces coradas
    e.cor(elipse(-8.5, -82.5, 3, 2), '#F39486', { desvio: 0, vaguear: 0.3 }); e.cor(elipse(8.5, -82.5, 3, 2), '#F39486', { desvio: 0, vaguear: 0.3 });
    e.ponto(-5, -86.5, 1.9); e.ponto(5, -86.5, 1.9);
    if (papel === 'fumador') e.linha([[2, -80], [8, -81]], 2, { entrada: 2, saida: 2 });
    else e.linha([[-4, -81], [0, -78.6], [4, -81]], 2, { entrada: 2, saida: 3 });
    if (papel === 'fumador') {
      e.forma(canto([[8, -83], [23, -86], [23.6, -83], [8.6, -80]], 3), '#FFFBF1', { largura: 1.8, desvio: 0.3, ...reto });
      e.grupo('brilho', () => e.forma(elipse(24.5, -84.6, 3, 2.6), C.lume[0], { largura: 1.8, desvio: 0.2 }));
      e.grupo('fumo', () => fumo(e, 28, -88, 20, 1, 2.2));
    }
  });
  guardadas.set(chave, p);
  return p;
}

/* ---------- parque de campismo ---------- */
const tons = cor => '#' + [1, 3, 5].map(i => Math.round(parseInt(cor.slice(i, i + 2), 16) * 0.74).toString(16).padStart(2, '0')).join('');
const TENDAS = { '#C0572B': ['#F0A04B', '#CF7A2C'], '#3F7FA6': ['#86CDBF', '#5BA99D'] };
export function tenda(cor) {
  const chave = 'tenda' + cor;
  if (guardadas.has(chave)) return guardadas.get(chave);
  const [clara, escura] = TENDAS[cor] ?? [cor, tons(cor)];
  // as duas tendas do parque ficam viradas uma para a outra
  const v = pts => (cor === '#3F7FA6' ? pts.map(([x, y]) => [-x, y]).reverse() : pts);
  const p = desenho(41 + parseInt(cor.slice(1, 3), 16) % 9, e => {
    e.riscos(-84, 90, 4);
    e.linha(v([[-34, -52], [-70, -12], [-98, 4]]), 2.4, { entrada: 3, saida: 3 }); e.linha(v([[-100, -5], [-95, 8]]), 4.4, { entrada: 2, saida: 2 });
    e.linha(v([[40, -48], [74, -10], [102, 3]]), 2.4, { entrada: 3, saida: 3 }); e.linha(v([[104, -6], [99, 7]]), 4.4, { entrada: 2, saida: 2 });
    e.forma(v(canto([[-2, -100], [46, -86], [86, -2], [28, 2]], 5)), escura, { sombras: [[tons(escura), 0, 13]], largura: 4.6, ...reto });
    e.forma(v(canto([[-2, -100], [28, 2], [-82, 1]], 5)), clara, { sombras: [[escura, 9, 0]], largura: 5.2, ...reto });
    e.linha(v([[14, -92], [42, -40], [58, -4]]), 2.2, { entrada: 8, saida: 14 });
    e.forma(v(canto([[-6, -58], [10, 1], [-42, 1]], 5)), '#4A3027', { sombras: [['#2E1C17', 6, -4]], largura: 3.6, ...reto });
    e.forma(v([[-6, -60], [-16, -34], [-24, -14], [-42, 1], [-56, 0], [-38, -28]]), '#FFF3DC', { sombras: [['#E3CFA8', 4, 6]], largura: 3.2 });
    e.linha(v([[-2, -98], [-1, -110]]), 3.4, { entrada: 2, saida: 3 });
  });
  guardadas.set(chave, p);
  return p;
}
// botija com o bico aceso; o lume é o mesmo no chão e na bancada, só o sítio muda
const fogao = (e, y) => {
  e.forma(retangulo(-14, y - 24, 14, y, 5, 3), '#5E9DBB', { sombras: [['#3E7694', 6, 3]], largura: 4, ...reto });
  e.brilho([[-9, y - 18], [-9, y - 8]], 3);
  e.forma(retangulo(-20, y - 32, 20, y - 24, 2, 3), C.ferro[0], { sombras: [[C.ferro[1], 0, 3]], largura: 3.4, ...reto });
  e.grupo('chamas', () => { for (const [x, h, i] of [[-10, 14, -1], [0, 20, 1], [10, 13, 2]]) e.forma(lingua(x, y - 33, 4.6, h, i), C.lume[0], { largura: 2.2, desvio: 0.5 }); });
};
const fogareiro = desenho(42, e => {
  for (const [x, dx, h] of [[-36, -8, 26], [-26, -3, 32], [28, 5, 30], [38, 10, 22]]) folhinha(e, x, 4, dx, h);
  e.riscos(-24, 28, 4);
  fogao(e, 0);
  for (const [x, dx, h] of [[-18, -5, 15], [-4, 3, 11], [12, 5, 16], [23, 7, 12]]) folhinha(e, x, 7, dx, h);
});
const bancada = desenho(43, e => {
  e.riscos(-60, 66, 3);
  e.forma(canto([[-56, -44], [56, -44], [57, 0], [-57, 0]]), C.pedra[0], { sombras: [[C.pedra[1], 14, 0]], largura: 4.8, ...reto });
  e.linha([[-54, -29], [6, -30], [54, -28]], 2.3); e.linha([[-54, -14], [-8, -15], [54, -14]], 2.3);
  for (const [x, a, b] of [[-24, -43, -31], [22, -42, -30], [-40, -28, -16], [4, -28, -16], [38, -27, -15], [-20, -13, -2], [20, -13, -2]]) e.linha([[x, a], [x + 1, b]], 2.1);
  e.forma(canto([[-63, -54], [63, -54], [61, -44], [-61, -44]], 4), '#E6E1D4', { sombras: [[C.pedra[1], 0, 4]], largura: 4.2, ...reto });
  fogao(e, -54);
  e.forma(retangulo(32, -78, 50, -54, 4, 3), C.agua[0], { sombras: [[C.agua[1], 5, 2]], largura: 3.4, ...reto });
  e.linha([[33, -70], [41, -68], [49, -70]], 2);
});
const lanterna = desenho(44, e => {
  e.grupo('brilho', () => { for (let a = 200; a <= 340; a += 28) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); e.linha([[c * 34, -24 + s * 38], [c * 42, -24 + s * 48]], 3.2, { cor: '#F8CD48', entrada: 3, saida: 6 }); } });
  e.forma([[-17, -44], [-12, -52], [0, -54], [12, -52], [17, -44], [22, -6], [18, 1], [0, 4], [-18, 1], [-22, -6]], '#FFD56A', { sombras: [['#F0A040', 8, 6]], largura: 4.6 });
  e.linha([[-8, -50], [-10, -26], [-9, 0]], 2.1); e.linha([[8, -50], [10, -26], [9, 0]], 2.1);
  e.linha([[-20, 1], [0, 13], [20, 1]], 2.4, { entrada: 2, saida: 2 });
  e.grupo('chamas', () => { e.forma(lingua(0, 11, 6, 21, 1), C.lume[0], { largura: 2.8, desvio: 0.6 }); e.cor(lingua(0, 10, 3, 10), C.lume[1], { desvio: 0 }); });
});
const led = desenho(45, e => {
  e.grupo('brilho', () => { for (const a of [195, 225, 315, 345]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); e.linha([[c * 20, -24 + s * 24], [c * 28, -24 + s * 33]], 3, { cor: '#E9F6FF', entrada: 3, saida: 6 }); } });
  e.linha([[-10, -38], [-8, -50], [0, -54], [8, -50], [10, -38]], 3);
  e.forma(retangulo(-12, -36, 12, -10, 5, 3), '#F4FBFF', { sombras: [['#CFE3EE', 5, 3]], largura: 3.8, ...reto });
  e.linha([[-4, -32], [-4, -14]], 2, { cor: '#9CC4D6' }); e.linha([[4, -32], [4, -14]], 2, { cor: '#9CC4D6' });
  e.forma(retangulo(-15, -42, 15, -35, 3, 3), C.ferro[0], { largura: 3.2, ...reto });
  e.forma(retangulo(-15, -11, 15, 0, 3, 3), C.ferro[0], { sombras: [[C.ferro[1], 5, 3]], largura: 3.6, ...reto });
});
const extintor = desenho(46, e => {
  e.riscos(-14, 20, 2, { altura: 7 });
  e.forma(canto([[-5, 0], [-5, -108], [5, -108], [6, 0]]), C.madeira[1], { sombras: [[C.tronco[1], 4, 0]], largura: 4, ...reto });
  e.forma(canto([[-44, -132], [44, -133], [43, -106], [-43, -105]], 4), '#FFFBF1', { sombras: [['#E0D3BB', 0, 4]], largura: 4.2, ...reto });
  e.linha([[14, -90], [30, -84], [31, -62]], 3.2, { entrada: 2, saida: 3 });
  e.forma(canto([[7, -98], [26, -98], [24, -91], [9, -91]], 3), '#4A4240', { largura: 2.8, ...reto });
  e.forma([[8, -86], [17, -91], [26, -86], [27, -46], [17, -43], [7, -46]], '#E04A3A', { sombras: [['#B3342A', 6, 3]], largura: 4 });
  e.brilho([[11, -80], [11, -58]], 3.2);
});
const fogocampo = desenho(47, e => {
  e.riscos(-58, 62, 4);
  e.grupo('fumo', () => { fumo(e, -8, -96, 32, 1); fumo(e, 16, -84, 30, -1, 2.5); });
  for (const [x0, y0, x1, y1] of [[-44, -20, 34, -2], [-34, -1, 42, -22], [-8, 1, 6, -34]]) {
    const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * 6.4, ny = (x1 - x0) / l * 6.4;
    e.forma(canto([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]), C.tronco[0], { sombras: [[C.tronco[1], 0, 5]], largura: 3.8, ...reto });
  }
  e.grupo('chamas', () => {
    e.forma([[-29, -10], [-36, -32], [-25, -50], [-24, -72], [-10, -58], [-3, -94], [12, -66], [18, -50], [29, -62], [34, -34], [27, -10], [0, -4]], C.lume[0], { sombras: [[C.brasa, -8, -2]], largura: 4.8 });
    e.forma([[-13, -9], [-15, -26], [-6, -36], [2, -54], [9, -36], [16, -28], [13, -9], [0, -6]], C.lume[1], { largura: 2.6, desvio: 1 });
  });
  e.grupo('faulha', () => { for (const [x, y] of [[-20, -98], [22, -92], [30, -112], [-10, -118]]) e.ponto(x, y, 2.6, C.lume[0]); });
});

/* ---------- trilho ---------- */
const beata = desenho(51, e => {
  for (const [x, dx, h] of [[-34, -9, 20], [-24, -3, 25], [26, 5, 24], [35, 10, 17]]) folhinha(e, x, 4, dx, h);
  e.riscos(-18, 18, 3, { altura: 6 });
  e.grupo('fumo', () => { fumo(e, 14, -10, 36, 1, 2.5); });
  e.forma(canto([[-18, -5], [8, -9.5], [9, -2.5], [-17, 2.5]], 3), '#FFFBF1', { sombras: [['#D9D3CB', 0, 3]], largura: 2.8, desvio: 0.6, ...reto });
  e.forma(canto([[-18, -5], [-8, -6.8], [-7, 0.6], [-17, 2.5]], 3), '#E39A4A', { largura: 2.4, desvio: 0.4, ...reto });
  e.grupo('brilho', () => e.forma(elipse(10.5, -6.4, 4.6, 4), C.lume[0], { sombras: [[C.brasa, 2, 1.6]], largura: 2.4, desvio: 0.4 }));
  for (const [x, dx, h] of [[-12, -4, 11], [2, 3, 9], [17, 5, 12]]) folhinha(e, x, 7, dx, h);
});
const garrafa = desenho(52, e => {
  e.riscos(-44, 46, 6, { altura: 7 });
  for (const [x, dx, h] of [[-48, -8, 18], [46, 8, 20]]) folhinha(e, x, 6, dx, h);
  e.forma([[-30, -14], [8, -21], [20, -20], [33, -23], [36, -15], [23, -11], [12, -5], [-26, 3], [-33, -4]], '#6DAE7C', { sombras: [['#46835A', 4, 6]], largura: 4 });
  e.brilho([[-23, -9], [2, -14]], 3.4); e.forma(canto([[-14, -15.5], [2, -18.6], [5, -7], [-11, -3.6]], 3), '#FFF3DC', { largura: 2.4, desvio: 0.5, ...reto });
  e.forma(canto([[-57, 3], [-55, -7], [-48, -12], [-39, -11], [-33, -5], [-32, 3], [-39, 10], [-50, 10]], 3), '#F9F2E3', { sombras: [['#D9CDB4', 4, 4]], largura: 3, ...reto });
  e.linha([[-55, -3], [-46, -4], [-41, 2], [-43, 9]], 2); e.linha([[-46, -4], [-42, -10]], 1.9); e.linha([[-41, 2], [-34, -1]], 1.9);
  e.forma(canto([[30, 6], [31, -9], [45, -9], [46, 6]], 3), '#D3D8DA', { sombras: [['#A3ACB0', 4, 2]], largura: 3, ...reto }); e.forma(elipse(38, -9, 7.4, 2.6), '#F1F4F4', { largura: 2.3, desvio: 0.4 });
});
const placa = desenho(53, e => {
  e.riscos(-14, 18, 2, { altura: 7 });
  e.forma(canto([[-5, 0], [-6, -112], [6, -113], [7, 0]]), C.madeira[1], { sombras: [[C.tronco[1], 4, 0]], largura: 4.2, ...reto });
  e.forma(canto([[-62, -117], [48, -119], [66, -103], [48, -87], [-61, -86]], 4), '#EFD3A0', { sombras: [[C.madeira[0], 3, 6]], largura: 4.6, ...reto });
  e.ponto(-1, -112, 1.8); e.ponto(-1, -91.5, 1.8);
  e.forma(canto([[-34, -80], [30, -81], [30, -73.5], [-34, -73]], 3), '#F8CD48', { largura: 0, desvio: 0.4, ...reto }); e.forma(canto([[-34, -73], [30, -73.5], [30, -66], [-34, -66]], 3), '#E04A3A', { largura: 0, desvio: 0.4, ...reto });
  e.contorno(canto([[-34, -80], [30, -81], [30, -66], [-34, -66]], 3), 3, reto);
});
const banco = desenho(54, e => {
  e.riscos(-58, 62, 3);
  for (const x of [-44, 40]) e.forma(canto([[x, 0], [x + 1, -54], [x + 9, -54], [x + 9, 0]]), C.madeira[1], { largura: 3.6, ...reto });
  for (const [y, a] of [[-60, 11], [-44, 11]]) e.forma(retangulo(-56, y, 58, y + a, 3), '#EFD3A0', { sombras: [[C.madeira[0], 0, 4]], largura: 3.8, ...reto });
  e.forma(canto([[-60, -29], [62, -29], [66, -18], [-64, -18]], 4), '#EFD3A0', { sombras: [[C.madeira[0], 0, 5]], largura: 4.2, ...reto });
  e.linha([[-40, -54], [-12, -54]], 2); e.linha([[10, -39], [40, -39]], 2); e.linha([[-30, -24], [4, -24]], 2);
});

/* ---------- estrada ---------- */
const eucalipto = desenho(61, e => {
  e.riscos(-18, 24, 2, { altura: 7 });
  e.forma([[-7, 1], [-4, -70], [-6, -150], [3, -152], [5, -70], [9, 1]], '#E3D6BC', { sombras: [['#BFAE8E', 5, 0]], largura: 4.2 });
  e.linha([[2, -104], [16, -124], [24, -140]], 3.4); for (const y of [-24, -56, -86]) e.linha([[-3, y], [2, y - 9]], 2.1);
  for (const p of [[[4, -146], [2, -122], [18, -110], [38, -118], [42, -142], [30, -156], [12, -158]], [[-40, -160], [-42, -136], [-28, -122], [-8, -126], [0, -148], [-8, -170], [-28, -174]], [[-20, -184], [-22, -206], [-6, -224], [16, -222], [28, -202], [24, -178], [2, -168]]]) e.forma(p, '#7FB3A6', { sombras: [['#558C80', 8, 9]], largura: 4.6 });
  for (const [x, y] of [[-26, -146], [2, -200], [20, -134]]) e.linha([[x, y - 6], [x + 3, y + 4], [x - 1, y + 10]], 2.2);
});
function carro(e, x0, y0, [clara, escura]) {
  const q = pts => pts.map(([x, y]) => [x + x0, y + y0]);
  e.forma(q([[-100, -20], [-103, -42], [-95, -54], [-76, -59], [-48, -62], [-35, -83], [-24, -91], [6, -94], [44, -92], [58, -87], [73, -63], [92, -56], [102, -45], [101, -20], [78, -14], [-78, -14]]), clara, { sombras: [[escura, 6, 14]], largura: 5.4 });
  e.forma(q(canto([[-39, -61], [-26, -83], [-2, -86], [-2, -61]])), '#D6ECF3', { sombras: [['#A9CFDD', 4, 4]], largura: 3.4, ...reto });
  e.forma(q(canto([[8, -61], [8, -86], [43, -84], [57, -61]])), '#D6ECF3', { sombras: [['#A9CFDD', 4, 4]], largura: 3.4, ...reto });
  e.brilho(q([[18, -65], [28, -80]]), 3.4); e.brilho(q([[26, -65], [33, -76]]), 2.2);
  e.linha(q([[3, -84], [4, -22]]), 2.6); e.linha(q([[-42, -58], [-45, -24]]), 2.4); e.linha(q([[-10, -50], [-2, -50.6]]), 3, { entrada: 1, saida: 1 }); e.linha(q([[46, -50], [54, -50.6]]), 3, { entrada: 1, saida: 1 });
  e.brilho(q([[-88, -48], [-70, -53], [-56, -55]]), 3.6);
  e.forma(q(elipse(-94, -42, 6.4, 7, { n: 14 })), '#FFE9A8', { largura: 2.8, desvio: 0.5 });
  e.forma(q(retangulo(-108, -28, -72, -19, 4)), '#E3E5E0', { sombras: [['#A9B2AF', 0, 4]], largura: 3, ...reto }); e.forma(q(retangulo(76, -28, 108, -19, 4)), '#E3E5E0', { sombras: [['#A9B2AF', 0, 4]], largura: 3, ...reto });
  for (const x of [-60, 62]) { e.forma(q(elipse(x, -17, 18, 18, { n: 26 })), '#4A4240', { sombras: [['#2E2624', 5, 4]], largura: 4.2 }); e.forma(q(elipse(x, -17, 8, 8, { n: 14 })), '#E3E5E0', { sombras: [['#A9B2AF', 2.6, 2.6]], largura: 2.6, desvio: 0.4 }); }
}
const CARROS = { amarelo: ['#F8CD48', '#DDA526'], vermelho: ['#E77A5B', '#BF5138'], azul: ['#5E9DBB', '#3E7694'], cinza: ['#A9B6BD', '#7D8C95'] };
const carroerva = desenho(62, e => {
  for (const [x, dx, h] of [[-112, -10, 30], [-96, -5, 38], [-30, -4, 34], [0, 3, 40], [28, 5, 32], [98, 6, 40], [112, 10, 28]]) folhinha(e, x, 2, dx, h, C.seco[0], 9);
  e.grupo('fumo', () => { fumo(e, 110, -16, 62, 1, 3.6); fumo(e, 94, -52, 40, -1, 3); });
  carro(e, 0, -2, CARROS.amarelo);
  for (const [x, dx, h] of [[-104, -6, 20], [-82, 4, 27], [-62, -4, 21], [-36, 5, 29], [-12, -4, 23], [10, 5, 30], [34, -3, 22], [58, 5, 26], [82, -4, 29], [102, 6, 20]]) folhinha(e, x, 7, dx, h, C.seco[0], 9);
});
const carrojanela = desenho(63, e => {
  e.riscos(-90, 96, 4, { altura: 8 });
  carro(e, 0, 2, CARROS.vermelho);
  e.forma([[-14, -66], [-28, -60], [-41, -56], [-39, -49], [-24, -52], [-10, -58]], '#E8B184', { sombras: [['#CF9468', 0, 4]], largura: 3.2 });
  // a beata a cair, em três tempos
  e.linha([[-48, -46], [-62, -30], [-74, -10], [-82, 6]], 2.2, { cor: '#F9F2E3', entrada: 4, saida: 12 });
  for (const [x, y, r] of [[-54, -40, 30], [-86, 9, 62]]) {
    const c = Math.cos(r * Math.PI / 180) * 8.5, n = Math.sin(r * Math.PI / 180) * 8.5;
    e.linha([[x - c, y - n], [x + c * 0.5, y + n * 0.5]], 7.6, { entrada: 0.5, saida: 0.5, tremor: 0 }); e.linha([[x - c, y - n], [x + c * 0.5, y + n * 0.5]], 4.2, { cor: '#FFFBF1', entrada: 0.5, saida: 0.5, tremor: 0 });
    e.grupo('brilho', () => e.forma(elipse(x + c * 1.05, y + n * 1.05, 4.8, 4.4), C.lume[0], { largura: 2.4, desvio: 0.2 }));
  }
});
const atrelado = desenho(64, e => {
  e.riscos(-140, -44, 4, { altura: 8 }); e.riscos(6, 188, 4, { altura: 8 });
  e.forma(canto([[-152, -66], [-40, -66], [-44, -20], [-148, -20]], 5), C.madeira[0], { sombras: [[C.madeira[1], 6, 6]], largura: 4.8, ...reto });
  e.linha([[-148, -50], [-90, -51], [-42, -50]], 2.4); e.linha([[-146, -35], [-80, -36], [-42, -35]], 2.4);
  for (const [x, r] of [[-128, 11], [-106, 13], [-82, 12], [-62, 10]]) e.forma(elipse(x, -72, r, r * 0.7), C.verde[0], { sombras: [[C.verde[1], 4, 4]], largura: 3.4 });
  e.forma(elipse(-96, -15, 15.5, 15.5, { n: 24 }), '#4A4240', { sombras: [['#2E2624', 4, 4]], largura: 4 }); e.forma(elipse(-96, -15, 6.6, 6.6, { n: 12 }), '#E3E5E0', { largura: 2.5, desvio: 0.4 });
  e.linha([[-42, -28], [-10, -29]], 5.4, { entrada: 2, saida: 2 });
  carro(e, 92, 0, CARROS.azul);
  // a corrente solta, elo a elo, e as faíscas onde raspa no alcatrão
  for (const [x, y, r] of [[-30, -21, 80], [-31, -12, 95], [-36, -4, 130], [-45, 0, 170], [-55, 2, 175], [-65, 2, 185], [-74, 0, 200]]) e.contorno(elipse(x, y, 5.6, 3.2, { rodar: r, n: 12 }), 2.4);
  e.grupo('faiscas', () => {
    for (const [a, l] of [[150, 17], [185, 20], [215, 18], [245, 14], [120, 12]]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); e.linha([[-80 + c * 6, -s * -6], [-80 + c * (6 + l), s * (6 + l)]], 5, { entrada: 2, saida: 8, tremor: 0 }); e.linha([[-80 + c * 7, s * 7], [-80 + c * (4 + l), s * (4 + l)]], 2.6, { cor: '#FFD56A', entrada: 2, saida: 6, tremor: 0 }); }
  });
});
const estacionamento = desenho(65, e => {
  const chao = canto([[-150, 10], [-122, -42], [150, -42], [172, 10]], 7);
  e.forma(chao, '#C9BDA2', { sombras: [['#A89B7E', 0, 8]], largura: 4.2, ...reto });
  e.linha([[-86, -38], [-104, 6]], 3.6, { cor: '#FFFBF1' }); e.linha([[96, -38], [108, 6]], 3.6, { cor: '#FFFBF1' });
  e.forma(canto([[-131, -30], [-130, -122], [-123, -122], [-123, -30]]), C.ferro[0], { sombras: [[C.ferro[1], 3, 0]], largura: 3.4, ...reto });
  e.forma(retangulo(-149, -160, -104, -116, 8), '#4B86B4', { sombras: [['#33648C', 0, 6]], largura: 4.6, ...reto });
  carro(e, 0, -12, CARROS.cinza);
});
const faixa = desenho(66, e => {
  e.forma(canto([[-150, 0], [-138, -42], [150, -42], [162, 0]], 7), '#EAD9B0', { sombras: [['#CDB886', 0, 8]], largura: 4.2, ...reto });
  for (let i = 0; i < 9; i++) { const x = -122 + i * 30; e.linha([[x, -9], [x + 2, -17]], 2.4, { cor: '#8B6B33' }); e.linha([[x + 14, -25], [x + 15, -32]], 2.2, { cor: '#8B6B33' }); }
  e.forma(canto([[95, -20], [96, -104], [104, -104], [105, -20]]), C.madeira[1], { sombras: [[C.tronco[1], 3, 0]], largura: 3.8, ...reto });
  e.forma(retangulo(52, -131, 150, -100, 5), '#5FA37A', { sombras: [['#3F7D5B', 0, 5]], largura: 4.4, ...reto });
});

export const DESENHOS = {
  pinheiro, carvalho, arbusto, erva, fogueira, cinzas, descartavel, grelhador, balde, contentor, mesa,
  fogareiro, bancada, lanterna, led, extintor, fogocampo, beata, garrafa, placa, banco,
  eucalipto, carroerva, carrojanela, atrelado, estacionamento, faixa,
};
/** O desenho de um símbolo; as pessoas e as tendas mudam com a cor. */
const COR = { pessoa: '#3F7FA6', caminhante: '#5A7D60', fumador: '#8A5A9A', tenda: '#3F7FA6' };
export const desenhoDe = (s, cor = COR[s]) => (['pessoa', 'caminhante', 'fumador'].includes(s) ? pessoa(s, cor) : s === 'tenda' ? tenda(cor) : DESENHOS[s]);
/** O que está escrito nas placas: [x, y, tamanho, texto, cor] */
export const LETREIROS = {
  extintor: [0, -114, 15, 'Extintor', '#B3342A'], placa: [-3, -97.6, 13.4, 'PR3 Fervença', '#231C18'],
  estacionamento: [-126.5, -126, 34, 'P', '#FFFBF1'], faixa: [101, -110.5, 14, 'Faixa limpa', '#FFFBF1'],
};
