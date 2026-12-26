/* O que se vê e o que está pousado na cabine: a janela corrida, com a noite da abertura vista de
   dentro, e a mata que fecha a página em baixo. */
import { aleatorio, ruido, entre, faca, facaAberta, oval, gravar, imprimir } from './recorte.js';
import { NOITE } from './tintas.js';
import { copa } from './natureza.js';
import { pinheiro } from './coisas.js';
import { crista, alturaEm, cheio, encosta } from '../cena/serra.js';
import { CEUS, lua } from '../cena/ceu.js';
import { chamas, fumo } from '../cena/fogo.js';

const TINTAS = {
  ...NOITE, verga: '#234E4C', vergaL: '#3F6E6E', vergaS: '#183B3E', parede: '#9FAE8C',
  ferro: '#3A2B2B', ferroL: '#6B5140', ferroS: '#241A1C', caixaR: '#C9A46C', caixaRL: '#E9CC97', caixaRS: '#7A4A33', aro: '#F3E8CB', caneca: '#D04A2F', canecaL: '#E4694A', canecaS: '#9E3429', latao: '#F2C230',
};
const V = 0.46;   // a paisagem desenha-se maior e imprime-se reduzida, para o corte ficar fino

function panorama(e, L, A, susto) {
  const r = aleatorio(5), alto = (y, amp, n, s) => Array.from({ length: n + 1 }, (_, i) => [-60 + (L + 120) * i / n, y + (ruido(s)(i * 0.83)) * amp]);
  const n = Math.max(6, Math.round(L / 300)), SERRA = crista(alto(A * 0.42, 34, n, 4), 5, 46, 5), MONTES = crista(alto(A * 0.68, 16, n, 8), 5, 80, 11);
  const dobras = (passo, s) => { const q = aleatorio(s), d = []; for (let x = -40; x < L + 40; x += passo * (0.75 + q() * 0.6)) d.push([Math.round(x), 34 + q() * 62, 0.24 + q() * 0.22]); return d; };
  for (let i = 0; i < L / 26; i++) { const t = 1.6 + r() ** 3 * 3; const x = r() * L, y = r() * A * 0.4; e.cor([[x, y - t], [x + t * 0.8, y], [x, y + t], [x - t * 0.8, y]], 'estrela'); }
  e.em(L * 0.79, A * 0.21, { escala: 0.95 }, lua);
  encosta(e, SERRA, A * 0.86, dobras(120, 3), ['serraL', 'serraS', 'serraF'], 12);
  const al = alturaEm(SERRA), c = L * 0.36;
  for (const [x, t] of [[c, 11], [c + 32, 9.5]]) { const y = al(x); e.caixa(x - t * 0.7, y - 5, x + t * 0.7, y + 8, 'serraS'); e.cor(faca(oval(x, y - t * 0.8, t, t, 20), 2, 3, 6), 'cupula'); e.cor([[x + t * 0.2, y - t * 1.75], [x + t, y - t * 0.9], [x + t * 0.7, y - t * 0.1], [x + t * 0.1, y]], 'cupulaS'); }
  encosta(e, MONTES, A * 1.1, dobras(130, 9), ['monteL', 'monteS', 'monteF'], 44);
  // o incêndio ao longe, a noroeste; e as cinzas de julho, se as houver
  const fogo = L * 0.115;
  e.em(fogo, A * 0.88, { escala: 0.42 }, () => fumo(e, 1, 0)); e.em(fogo, A * 0.88, { escala: 0.36 }, () => chamas(e, 0.7, 1));
  if (susto) e.em(L * 0.56, A * 0.88, { escala: 0.3 }, () => fumo(e, 0.62, 3));
  const q = ruido(2), z = aleatorio(9);
  for (const [y, h, passo, cor, luz] of [[A * 0.92, 40, 17, 'mata', 'mataL'], [A * 1.04, 58, 25, 'mataF', 'mata']]) for (let x = -20; x < L + 20; x += passo * (0.7 + z() * 0.7)) copa(e, x, y + q(x / 90) * 5, h * (0.7 + z() * 0.5) * (1 + q(x / 130) * 0.3), (x + y) | 0, { cor, luz });
}

/* A janela corrida: verga em cima, caixilhos a espaços e o parapeito com as coisas do vigia. */
export function pintarJanela(ctx, W, H, susto = false) {
  const verga = 13, peitoril = 24, sombra = 7, G = H - verga - peitoril - sombra, vaos = Math.max(3, Math.round(W / 206));
  ctx.save(); ctx.beginPath(); ctx.rect(0, verga, W, G); ctx.clip();
  const ceu = CEUS[3], n = ruido(6);
  ctx.fillStyle = ceu[0]; ctx.fillRect(0, verga, W, G);
  for (const [i, f] of [[1, 0.14], [2, 0.32], [3, 0.5]]) { ctx.fillStyle = ceu[i]; ctx.beginPath(); const p = facaAberta(Array.from({ length: Math.ceil(W / 14) + 2 }, (_, k) => [k * 14, verga + G * f + n(k / 9 + i * 7) * 6]), i, 14, 50); p.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(W + 20, H); ctx.lineTo(0, H); ctx.fill(); }
  ctx.translate(0, verga); ctx.scale(V, V);
  imprimir(ctx, gravar(e => panorama(e, W / V, G / V, susto), 21), TINTAS);
  ctx.restore();
  imprimir(ctx, gravar(e => {
    const y = verga + G;
    e.caixa(0, 0, W, verga, 'verga'); e.caixa(0, 0, W, 3, 'vergaL'); e.caixa(0, verga - 3, W, verga, 'vergaS');
    for (let i = 1; i < vaos; i++) { const x = Math.round(W * i / vaos); e.caixa(x - 6, verga - 3, x + 6, y, 'verga'); e.caixa(x - 6, verga, x - 3, y, 'vergaL'); e.caixa(x + 3, verga, x + 6, y, 'vergaS'); }
    e.caixa(0, y + peitoril, W, y + peitoril + sombra, 'parede');
    e.caixa(0, y, W, y + 8, 'vergaL'); e.caixa(0, y + 8, W, y + peitoril, 'verga'); e.caixa(0, y + peitoril - 3, W, y + peitoril, 'vergaS');
    const meio = W < 700 ? 0.7 : 0.5;
    e.em(W * meio, y + 5, { escala: 0.94 }, binoculos); e.em(W * meio + 74, y + 5, { escala: 0.94 }, caneca);
    if (W >= 700) e.em(W * meio - 78, y + 5, { escala: 0.94 }, radio);
  }, 22), TINTAS);
}
function binoculos(e) {
  for (const s of [-1, 1]) {
    const X = v => s * v;
    e.cor([[X(27), 0], [X(25), -25], [X(19), -43], [X(8), -43], [X(5), -25], [X(4), 0]], 'ferro');
    e.cor([[X(20), -49], [X(7), -49], [X(7), -42], [X(20), -42]], 'ferroS'); e.cor([[X(28), 0], [X(28), -7], [X(3), -7], [X(3), 0]], 'ferroS');
  }
  e.cor([[-25, -25], [-19, -43], [-15, -43], [-19, -25], [-20, -7], [-26.5, -7]], 'ferroL'); e.cor([[5, -25], [8, -43], [12, -43], [10, -25], [10, -7], [4.4, -7]], 'ferroL');
  e.cor([[-7, -34], [7, -34], [7, -19], [-7, -19]], 'ferroS'); e.cor([[-2.6, -40], [2.6, -40], [2.6, -30], [-2.6, -30]], 'latao');
}
function caneca(e) {
  e.cor([[13, -23], [24, -21], [26, -11], [13, -4], [13, -9], [20, -12], [19, -17], [13, -18]], 'canecaS');
  e.cor([[-15, -28], [15, -28], [14, 0], [-14, 0]], 'caneca'); e.cor([[-15, -28], [-8, -28], [-8, 0], [-14, 0]], 'canecaL'); e.cor([[9, -28], [15, -28], [14, 0], [9, 0]], 'canecaS'); e.cor([[-16, -31], [16, -31], [16, -27], [-16, -27]], 'aro');
}
function radio(e) {
  e.cor([[21, -38], [24, -38], [32, -78], [30, -78]], 'aro');
  e.cor([[-32, -38], [32, -38], [32, 0], [-32, 0]], 'caixaR'); e.cor([[-32, -38], [32, -38], [32, -34], [-32, -34]], 'caixaRL'); e.cor([[-32, -38], [-27, -38], [-27, 0], [-32, 0]], 'caixaRL'); e.cor([[27, -34], [32, -34], [32, 0], [27, 0]], 'caixaRS');
  e.cor([[-22, -29], [6, -29], [6, -6], [-22, -6]], 'ferro'); for (const y of [-25, -20.4, -15.8, -11.2]) e.caixa(-19, y, 3, y + 2, 'caixaR');
  e.caixa(10, -29, 24, -21, 'aro'); e.caixa(17, -29, 18.4, -21, 'caneca'); e.oval(17, -12, 5, 5, 'ferro', 12); e.oval(17, -12, 2, 2, 'caixaRL', 8);
}

/* A mata em baixo da página: três filas, da mais clara à mais escura, que é a cor do rodapé. */
export function pintarMata(ctx, W, H) {
  imprimir(ctx, gravar(e => {
    const n = ruido(3), z = aleatorio(4);
    for (const [y, h, passo, cor, luz, fundo] of [[H - 20, 60, 25, 'a', 'aL', 'aF'], [H - 8, 76, 35, 'b', 'bL', 'bF'], [H + 12, 90, 44, 'c', 'cL', 'cF']]) {
      e.cor([[0, y - 8], [W, y - 8], [W, H + 2], [0, H + 2]], cor);
      for (let x = -20; x < W + 30; x += passo * (0.6 + z() * 0.8)) pinheiro(e, x, y + n(x / 70) * 4, h * (0.7 + z() * 0.45) * (1 + n(x / 190) * 0.3), (x + y) | 0, { cor, luz, fundo });
    }
  }, 31), { a: '#8FA978', aL: '#A6BA8B', aF: '#839D70', b: '#3F6E6E', bL: '#588786', bF: '#386464', c: '#122F37', cL: '#204A50', cF: '#0E272E', madeira: '#122F37', madeiraS: '#122F37' });
}
