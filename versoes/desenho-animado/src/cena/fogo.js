/* O fogo a sério: quem conta a história é a coluna de fumo. Volutas grandes, com contorno e
   tracejado na sombra, que sobem devagar e aos saltos, dobradas pelo vento para a direita.
   As chamas são pequenas, de duas cores lisas, e o clarão é cera laranja. */
import { elipse, aleatorio, curva } from '../desenho/tinta.js';
import { caderno, imprimir, reto } from './caderno.js';
import { mover } from './formas.js';

/* ---------- volutas ---------- */
const BOSSAS = 8;
function voluta(e, r, v, aceso) {
  const g = aleatorio(70 + v * 13), amp = Array.from({ length: BOSSAS }, () => 0.75 + g() * 0.5), fase = g() * 6;
  const raio = t => { const k = (t + fase) / (Math.PI * 2) * BOSSAS, i = Math.floor(k); return r * (0.8 + 0.23 * Math.abs(Math.sin(Math.PI * k)) ** 0.75 * amp[((i % BOSSAS) + BOSSAS) % BOSSAS]); };
  const f = [], n = 96;
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; f.push([Math.cos(t) * raio(t), Math.sin(t) * raio(t) * 0.92]); }
  reto(f);
  const largura = 2.6 + r * 0.032, p = e.cor(f, 'fumo');
  e.sombra(f, 'fumo2', r * 0.24, r * 0.3, p);
  e.sombra(f, 'fumo3', r * 0.09, r * 0.12, p);
  if (aceso) e.sombra(f, 'clarao', 0, r * 0.22, p);
  // tracejado só na barriga, à sombra
  if (r > 30 && !aceso) {
    const arco = (k, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [Math.cos(t) * r * k, Math.sin(t) * r * k * 0.92]; });
    e.tracejado([...arco(0.84, 8, 78, 8), ...arco(0.58, 74, 12, 8)], { angulo: -52, espaco: 5 + r * 0.075, largura: 1.7 + r * 0.009 });
  }
  e.contorno(f, largura, { peso: 0.42 });
  // a volta de dentro, solta
  const c = (cx, cy, k, a0, a1) => elipse(cx * r, cy * r, k * r, k * r * 0.88, { de: a0, ate: a1, n: 12 });
  if (r > 16) e.linha(c(-0.16, -0.1, 0.42, 150 + v * 20, 350 + v * 14), largura * 0.62, { entrada: 6, saida: 14 });
  if (r > 30) { e.linha(c(0.3, 0.12, 0.26, 200, 380), largura * 0.52, { entrada: 5, saida: 10 }); e.linha(c(-0.36, 0.32, 0.2, 160, 330), largura * 0.48, { entrada: 5, saida: 10 }); }
}
const TAMANHOS = [18, 40, 84];
let caixaVolutas = null;
const volutas = () => (caixaVolutas ??= TAMANHOS.map((r, i) => [0, 1, 2].map(v => [false, true].map(a => { const e = caderno({ semente: 40 + i * 10 + v }); voluta(e, r, v + i, a); return e; }))));

/* A coluna: do pé (0,0) para cima, a alargar. `g` é quanto já cresceu (0 a 1), `passo` conta as
   imagens; `fogo` acende as volutas de baixo. */
const N = 17;
export const ALTURA_FUMO = 760;
export const eixoFumo = q => [26 * q + 330 * q ** 1.9, -ALTURA_FUMO * q];
export function colunaDeFumo(ctx, { g, passo, fogo, paleta, base, pe = 0 }) {
  const V = volutas(), lista = [];
  if (!ctx) return;      // só para as deixar prontas
  for (let i = 0; i < N; i++) {
    const u = (i + (passo * 0.045) % 1) / N, q = u ** 1.12;
    if (q > g) continue;
    const id = ((i - Math.floor(passo * 0.045)) % 60 + 60) % 60;
    // junto ao cimo a coluna ainda está a nascer: volutas mais pequenas
    const topo = Math.min(1, (g - q) / 0.12 + 0.35);
    lista.push({ q, id, r: (15 + 112 * q ** 0.86) * topo * (0.92 + 0.16 * ((id * 37) % 10) / 10) });
  }
  // da mais alta para a mais baixa, para o pé ficar à frente
  for (const { q, id, r } of lista.sort((a, b) => b.q - a.q)) {
    const [x, y] = eixoFumo(q), lado = (id % 2 ? 1 : -1) * r * 0.34 * Math.min(1, q * 5);
    const t = r < 27 ? 0 : r < 58 ? 1 : 2, e = V[t][id % 3][fogo > 0.05 && q < 0.13 + fogo * 0.1 ? 1 : 0], k = r / TAMANHOS[t];
    ctx.save(); ctx.translate(x + lado + pe, y); ctx.scale(id % 4 < 2 ? k : -k, k);
    imprimir(ctx, e, { paleta, versao: (passo + id) % 3, grao: base * k });
    ctx.restore();
  }
}
// um fio de fumo da fogueira mal apagada
export function fioDeFumo(e, h, passo) {
  const w = [0, 3, 5, 2][passo % 4];
  e.linha([[0, 0], [5 - w * 0.4, -h * 0.2], [-3 + w, -h * 0.42], [8 - w, -h * 0.66], [5 + w, -h * 0.86], [16, -h]], 4.2, { entrada: 6, saida: 24 });
  if (h > 40) e.linha([[9, -h * 0.24], [13 + w * 0.4, -h * 0.42], [8 - w * 0.4, -h * 0.58], [19, -h * 0.76]], 3, { entrada: 5, saida: 16 });
}

/* ---------- chamas ---------- */
const LINGUAS = [
  [[-11, 3], [-15, -9], [-11, -20], [-12, -31], [-4, -26], [0, -46], [9, -32], [10, -22], [15, -27], [15, -11], [11, 3], [0, 6]],
  [[-12, 3], [-15, -8], [-16, -22], [-8, -19], [-5, -36], [5, -49], [7, -30], [14, -34], [13, -18], [15, -8], [11, 3], [0, 6]],
  [[-11, 3], [-14, -10], [-9, -18], [-12, -28], [-2, -31], [5, -42], [10, -54], [12, -34], [11, -21], [15, -12], [11, 3], [0, 6]],
];
const DENTRO = [[-6.5, 4], [-8, -5], [-4, -13], [2, -25], [5, -14], [8, -6], [6.5, 4], [0, 5]];
/* Um molho de chamas é uma mancha só: primeiro a tinta de todas, depois a cor por cima, e assim o
   contorno só se vê por fora. `focos` são [x, y, tamanho]; v é a versão, para tremer aos saltos. */
function molho(e, focos, v) {
  const f = focos.map(([x, y, z], i) => mover(LINGUAS[(v + i * 2) % 3], x, y, z * (0.93 + 0.08 * ((v + i) % 3)), (v + i) % 2 === 1 && z < 0.7));
  f.forEach((c, i) => e.contorno(c, 4.6 + focos[i][2], { entrada: 6, saida: 8 }));
  for (const c of f) e.cor(c, 'chama', { desvio: 0.5 });
  focos.forEach(([x, y, z], i) => e.cor(mover(DENTRO, x + (i % 2 ? -1 : 1), y, z * (0.9 + 0.14 * ((v + i) % 3))), 'chama2', { desvio: 0.5 }));
}
// a fogueira mal apagada, antes de o lume saltar
export const fogueira = (e, f, v) => { e.cera(elipse(2, 4, 40 + 36 * f, 15), 'clarao', 0.6, { angulo: 8 }); molho(e, [[-8, 1, 0.34 * f], [9, 1, 0.4 * f], [0, 0, 0.74 * f]], v); };
// por ordem: a fogueira, a erva seca e a orla do pinhal, para onde sopra o vento: [x, y, tamanho, quando]
const FOCOS = [[-13, 1, 0.44, 0], [2, 0, 0.72, 0], [18, 2, 0.5, 0.04], [33, 1, 0.38, 0.1], [47, 2, 0.6, 0.15], [62, 0, 0.42, 0.2], [80, 1, 0.76, 0.26], [100, -1, 1.02, 0.32], [122, -2, 1.36, 0.38], [150, -3, 1.86, 0.46], [178, -2, 1.5, 0.54], [203, -2, 1.74, 0.62], [226, -1, 0.9, 0.72]];
export function chamas(e, f, v) {
  // as maiores ficam atrás
  const l = FOCOS.map(([x, y, z, de]) => [x, y, z * Math.min(1, Math.max(0, (f - de) / 0.24))]).filter(([, , z]) => z > 0.16);
  molho(e, l.sort((a, b) => b[2] - a[2]), v);
}
/* O clarão: cera laranja no chão e nas copas de trás; nas da frente, a barriga acesa. */
export function claraoAtras(e) {
  e.cera(elipse(110, 6, 176, 22), 'clarao', 0.56, { angulo: 8 });
  e.cera(elipse(128, -46, 130, 36), 'clarao', 0.44, { angulo: -30 });
}
export function claraoCopas(e, copas) {
  for (const c of copas) {
    const ys = c.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    e.sombra(c, 'clarao', -7, 13);
    e.recortar(c, () => e.cera(elipse(c[0][0], y1, 130, (y1 - y0) * 0.62), 'clarao', 0.44, { angulo: 20 }));
  }
}
