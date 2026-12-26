/* O fogo e o fumo, em recorte. A fogueira mal apagada começa em (0, 0); daí o lume cresce pela
   clareira e a coluna de fumo sobe até sair do quadro. `passo` conta as imagens da animação. */
import { aleatorio, ruido, entre, curva, faca, facaAberta, oval, suave } from '../desenho/recorte.js';
import { copa } from '../desenho/natureza.js';

// uma língua de fogo assente em (x, y), com h de altura e w de meia largura
const lingua = (x, y, h, w, v, k = 1) => curva([[x - w * k, y - h * 0.16 * k], [x - w * 0.72 * k, y - h * 0.46 * k], [x + v * 0.25 * k, y - h * 0.74 * k], [x + v * k, y - h * k], [x + (w * 0.42 + v * 0.3) * k, y - h * 0.6 * k], [x + w * k, y - h * 0.22 * k], [x, y + 3]], { fechada: true, por: 5 });
function chama(e, x, y, h, w, v, s) {
  e.cor(faca(lingua(x, y, h, w, v), s, 6, 14), 'fogo'); e.cor(faca(lingua(x, y, h, w, v, 0.68), s + 9, 5, 11), 'fogo2'); e.cor(faca(lingua(x, y, h, w, v, 0.36), s + 20, 4, 9), 'fogo3');
}
// a fogueira mal apagada: três línguas pequenas
export function fogueira(e, f, v) {
  const q = aleatorio(40 + v);
  e.cor([[-13, 1], [-6, -3], [8, -3], [14, 1], [6, 4], [-6, 4]], 'brasa');
  for (const [x, h] of [[-4, 13], [5, 11], [1, 20]]) chama(e, x, 1, h * f * (0.85 + q() * 0.35) + 2, 4.4 * f + 1, (q() - 0.4) * 7, v * 7 + x + 60);
}
// o lume a alastrar pela clareira, f de 0 a 1
export function chamas(e, f, v) {
  const L = entre(26, 176, f), n = Math.round(entre(4, 15, f)), linguas = [];
  e.cor(faca(oval(-8 * f, -1, L, entre(6, 26, f), 26), 9, 14, 30), 'brasa');
  for (let i = 0; i < n; i++) {
    const z = aleatorio(i * 7 + 2), m = aleatorio(i * 31 + v * 977 + 5), x = entre(-0.8, 0.86, (i + 0.5) / n) * L + z() * 10 * f, y = entre(-2, 6, f) + (z() - 0.6) * 24 * f;
    linguas.push([x, y, (26 + z() * 40 + (i > n * 0.35 && i < n * 0.8 ? 30 : 0)) * entre(0.45, 1, f) * (0.86 + m() * 0.3), (11 + z() * 7) * entre(0.6, 1, f), (z() - 0.3) * 14 + (m() - 0.5) * 10]);
  }
  linguas.sort((a, b) => a[1] - b[1]).forEach(([x, y, h, w, d], i) => chama(e, x, y, h, w, d, i + v * 13));
  // as árvores da borda, já com a luz do lume
  if (f > 0.35) for (const [x, h, s] of [[60, 74, 4], [92, 60, 9], [-176, 58, 12]]) copa(e, x, 14, h, s, { cor: 'mataF', luz: 'fogo' });
}

/* A coluna de fumo: três fitas de tinta, da mais escura à mais clara, e bocados que sobem por
   dentro dela. g é quanto já cresceu (0 a 1). */
const N = ruido(8), ALTO = 700;
const eixo = t => [t * 130 + t * t * 170 + N(t * 4) * 30 * t, -t * ALTO];
export function fumo(e, g, passo = 0) {
  const grosso = entre(0.34, 1, suave(0, 0.75, g)), anda = passo * 0.11;
  const largo = t => (8 + t * 126) * grosso * (g < 0.98 ? Math.min(1, Math.sqrt(Math.max(0, (g - t) / 0.05)) * 0.9 + 0.1) : 1);
  const faixa = (larg, desl, tinta, s) => {
    const z = ruido(s), esq = [], dir = [], n = Math.max(8, Math.round(40 * g));
    for (let i = 0; i <= n; i++) { const t = i / n * g, [x, y] = eixo(t), w = largo(t) * larg * (1 + z(t * 13 - anda) * 0.34); esq.push([x - w + desl * t, y + z(t * 22 + 4 - anda) * 8]); dir.push([x + w + desl * t, y + z(t * 20 + 9 - anda) * 8]); }
    e.cor([...facaAberta(esq, s, 8, 26), ...facaAberta(dir, s + 1, 8, 26).reverse()], tinta);
  };
  faixa(1, 14, 'fumoF', 3); faixa(0.74, -8, 'fumoS', 5); faixa(0.36, -34, 'fumo', 7);
  if (g < 0.98) for (const [u, d, k, tinta] of [[0.5, 0.03, 0.8, 'fumoF'], [-0.55, 0.045, 0.74, 'fumoF'], [0.05, -0.005, 0.9, 'fumoF'], [-0.3, 0.02, 0.72, 'fumoS'], [0.32, 0.05, 0.66, 'fumoS'], [-0.36, 0.035, 0.42, 'fumo'], [0.1, 0.012, 0.36, 'fumo']]) {
    const t = Math.max(0.02, g - d * entre(0.5, 1, g) - 0.02), [x, y] = eixo(t), r = (10 + t * 112) * grosso;
    e.cor(faca(oval(x + u * r, y, r * k, r * k * 0.86, 18, anda), Math.round(u * 50) + 90, 7, 18), tinta);
  }
  const q = aleatorio(31);
  for (let i = 0; i < 34; i++) {
    const t0 = (q() + passo * 0.007) % 1 * 0.9 * g, c = (0.08 + q() * 0.13) * entre(0.4, 1, g), u = q() * 1.7 - 0.85, p = [];
    if (t0 + c > g * 0.97 && g < 0.98) continue;
    for (let k = 0; k <= 8; k++) { const t = t0 + c * k / 8, [x, y] = eixo(t); p.push([x + largo(t) * (u + Math.sin(t * 21 + u * 4) * 0.17), y]); }
    const max = (5 + t0 * 30) * grosso;
    e.fita(p, k => max * Math.sin(Math.PI * k) ** 0.75 + 0.4, u < -0.25 ? (i % 3 ? 'fumo' : 'fumoL') : u < 0.3 ? (i % 2 ? 'fumoS' : 'fumo') : 'fumoF');
  }
}
// fio de fumo de uma fogueira de piquenique
export function fio(e, passo) {
  const p = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [Math.sin(t * 5 - passo * 0.8) * 5 * t + t * 12, -t * 74]; });
  e.fita(p, t => 2 + Math.sin(Math.PI * Math.min(1, t * 1.05)) * 6, 'fumoL');
}
