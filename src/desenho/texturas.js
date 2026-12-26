/* O grão da impressão: tinta que falha e papel que se vê por baixo. É um azulejo só, feito ao
   arrancar e guardado numa variável de CSS, para pousar por cima de qualquer cor lisa. */
import { aleatorio } from './recorte.js';

const LADO = 768;
function ruidoEmAzulejo(semente, escala) {
  const n = Math.round(LADO / escala), r = aleatorio(semente), g = Float32Array.from({ length: n * n }, () => r());
  return (x, y) => { const X = x / LADO * n, Y = y / LADO * n, i = X | 0, j = Y | 0, u = X - i, v = Y - j, i1 = (i + 1) % n, j1 = (j + 1) % n; return (g[j * n + i] * (1 - u) + g[j * n + i1] * u) * (1 - v) + (g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u) * v; };
}
export function porTexturas(raiz = document.documentElement) {
  const c = document.createElement('canvas'), x = c.getContext?.('2d');
  if (!x?.createImageData) return;
  c.width = c.height = LADO;
  const d = x.createImageData(LADO, LADO), q = d.data, f = ruidoEmAzulejo(1, 1.8), m = ruidoEmAzulejo(2, 6), z = ruidoEmAzulejo(3, 60);
  for (let j = 0, i = 0; j < LADO; j++) for (let k = 0; k < LADO; k++, i += 4) {
    const a = f(k, j), b = m(k, j); let n = (a * 0.5 + b * 0.5 - 0.5) * 22 + (z(k, j) - 0.5) * 8;
    if (a < 0.09 && b < 0.32) n += 26;   // uma falha da tinta
    q[i] = n < 0 ? 18 : 255; q[i + 1] = n < 0 ? 47 : 248; q[i + 2] = n < 0 ? 55 : 230; q[i + 3] = Math.min(60, Math.abs(n) * 1.7);
  }
  x.putImageData(d, 0, 0);
  c.toBlob?.(b => { if (b) raiz.style.setProperty('--grao-tinta', `url(${URL.createObjectURL(b)})`); });
}
// o mesmo azulejo como imagem, para o cartão que se guarda; null se o navegador não o fez
export function grao(raiz = document.documentElement) {
  const url = getComputedStyle(raiz).getPropertyValue('--grao-tinta').match(/url\("?([^")]+)"?\)/)?.[1];
  return url ? new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; }) : null;
}
