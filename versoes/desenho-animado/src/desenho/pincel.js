/* O estojo: usa a caneta (tinta.js) para pintar num canvas. Cor lisa, sombra dura, brilho,
   lápis de cera, trama de pontos e tracejado, tudo desenhado aqui, sem imagens. */
import { aleatorio, traco, pintura, emCaminho, elipse } from './tinta.js';

export const TINTA = '#231C18';
const T = 512;
const suavizar = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const emRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/* ---------- papel e cera ---------- */
// ruído que se repete sem costura, com células de `cel` píxeis
function ruidoTela(cel, semente) {
  const g = Math.round(T / cel), r = aleatorio(semente);
  const v = Float32Array.from({ length: g * g }, () => r());
  const saida = new Float32Array(T * T);
  for (let y = 0; y < T; y++) {
    const fy = y * g / T, y0 = fy | 0, ty = fy - y0, uy = ty * ty * (3 - 2 * ty), l0 = (y0 % g) * g, l1 = ((y0 + 1) % g) * g;
    for (let x = 0; x < T; x++) {
      const fx = x * g / T, x0 = fx | 0, tx = fx - x0, ux = tx * tx * (3 - 2 * tx), a = x0 % g, b = (x0 + 1) % g;
      saida[y * T + x] = (v[l0 + a] * (1 - ux) + v[l0 + b] * ux) * (1 - uy) + (v[l1 + a] * (1 - ux) + v[l1 + b] * ux) * uy;
    }
  }
  return saida;
}
let texturas = null;
function fazerTexturas() {
  if (texturas) return texturas;
  const a = ruidoTela(4.57, 3), b = ruidoTela(2.29, 4), c = ruidoTela(1.14, 5);
  const relevo = new Float32Array(T * T), dente = new Float32Array(T * T), cera = new Float32Array(T * T);
  let soma = 0, soma2 = 0;
  for (let i = 0; i < T * T; i++) { const v = a[i] + 0.55 * b[i] + 0.4 * c[i]; relevo[i] = v; soma += v; soma2 += v * v; }
  const media = soma / (T * T), desvio = Math.sqrt(soma2 / (T * T) - media * media);
  for (let i = 0; i < T * T; i++) dente[i] = Math.min(1, Math.max(0, 0.5 + (relevo[i] - media) / desvio / 3.6));
  // riscos do lápis: linhas finas, cada uma com a sua força, que se repetem sem costura
  const r = aleatorio(9), riscos = 200;
  const forca = Array.from({ length: riscos }, r), onda = Array.from({ length: riscos }, () => 2 + (r() * 5 | 0)), fase = Array.from({ length: riscos }, () => r() * 7);
  for (let y = 0; y < T; y++) {
    const j = y * riscos / T, j0 = j | 0, t = j - j0, j1 = (j0 + 1) % riscos;
    for (let x = 0; x < T; x++) {
      const f = forca[j0] * (1 - t) + forca[j1] * t;
      const m = 0.5 + 0.5 * Math.sin(x / T * Math.PI * 2 * onda[j0] + fase[j0]);
      cera[y * T + x] = 0.55 * dente[y * T + x] + 0.45 * (0.62 * f + 0.38 * m);
    }
  }
  return (texturas = { relevo, dente, cera, desvio });
}

// azulejo do papel, com o grão iluminado de cima e da esquerda; usa-se em «multiply» por cima de tudo
export function azulejoPapel(forca = 1) {
  const { relevo, desvio } = fazerTexturas();
  const c = tela(T, T), x = c.getContext('2d'), im = x.createImageData(T, T);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const e = relevo[j * T + (i + T - 1) % T], d = relevo[j * T + (i + 1) % T], s = relevo[((j + T - 1) % T) * T + i], b = relevo[((j + 1) % T) * T + i];
    const luz = Math.max(-3, Math.min(3, (0.55 * (d - e) + 0.83 * (b - s)) / desvio * 1.6));
    const v = 247 + forca * luz * 5, k = (j * T + i) * 4;
    im.data[k] = v; im.data[k + 1] = v; im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return c;
}

const padroes = new Map();
// a cera só apanha o cimo do grão: `pressao` de 0 a 1
export function azulejoCera(cor, pressao) {
  const chave = cor + Math.round(pressao * 40);
  if (!padroes.has(chave)) {
    const { cera } = fazerTexturas(), [r, g, b] = emRgb(cor);
    const c = tela(T, T), x = c.getContext('2d'), im = x.createImageData(T, T), lim = 1 - pressao;
    for (let i = 0; i < T * T; i++) { im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 242 * suavizar(lim - 0.13, lim + 0.13, cera[i]); }
    x.putImageData(im, 0, 0);
    padroes.set(chave, c);
  }
  return padroes.get(chave);
}

// os azulejos pesam 1 MB cada; quem pinta muita coisa de uma vez pode largá-los no fim
export const largarCera = () => padroes.clear();

// uma folha inteira riscada a cera, com a pressão a mudar de cima para baixo (céus)
export function folhaCera(w, h, cor, pressao, { angulo = -20, escala = 1 } = {}) {
  const { cera } = fazerTexturas(), [r, g, b] = emRgb(cor), a = angulo * Math.PI / 180, ca = Math.cos(a) / escala, sa = Math.sin(a) / escala;
  const c = tela(w, h), x = c.getContext('2d'), im = x.createImageData(c.width, c.height);
  for (let j = 0; j < c.height; j++) {
    const lim = 1 - pressao(j / c.height);
    for (let i = 0; i < c.width; i++) {
      const u = (i * ca + j * sa) & (T - 1), v = (j * ca - i * sa) & (T - 1), k = (j * c.width + i) * 4;
      im.data[k] = r; im.data[k + 1] = g; im.data[k + 2] = b;
      im.data[k + 3] = 242 * suavizar(lim - 0.13, lim + 0.13, cera[v * T + u]);
    }
  }
  x.putImageData(im, 0, 0);
  return c;
}

/* ---------- o estojo ----------
   Desenha-se de trás para a frente: cada cor tapa o que está por baixo. `escala` é a escala
   do contexto, para o grão da cera e os pontos da trama terem sempre o mesmo tamanho no papel. */
export function estojo(ctx, { semente = 1, escala = 1, tinta = TINTA, desvio = 2.4 } = {}) {
  let s = semente * 1000;
  const nova = () => ++s;
  const cor = (pts, c, o = {}) => {
    const p = emCaminho(pintura(pts, { desvio, semente: nova(), ...o }));
    ctx.fillStyle = c; ctx.fill(p);
    return p;
  };
  // a forma menos ela própria chegada à luz: fica um crescente do lado da sombra
  const sombra = (pts, c, dx, dy, recorte, { suave } = {}) => {
    const inteira = emCaminho(pintura(pts, { desvio: 0, vaguear: 0, semente: 1, suave }));
    const furo = new Path2D(); furo.rect(-1e4, -1e4, 2e4, 2e4);
    furo.addPath(emCaminho(pintura(pts, { desvio: 0, vaguear: 1, semente: nova(), suave })), new DOMMatrix().translate(-dx, -dy));
    ctx.save(); ctx.clip(recorte ?? inteira); ctx.fillStyle = c; ctx.fill(furo, 'evenodd'); ctx.restore();
  };
  const linha = (pts, largura, o = {}) => { ctx.fillStyle = o.cor ?? tinta; ctx.fill(emCaminho(traco(pts, { largura, semente: nova(), ...o }))); };
  const contorno = (pts, largura, o = {}) => linha(pts, largura, { fechada: true, entrada: 18, saida: 26, ...o });
  const brilho = (pts, largura = 6, o = {}) => linha(pts, largura, { cor: '#FFFBF1', entrada: 8, saida: 14, tremor: 0.3, ...o });
  const dentro = (pts, o) => emCaminho(pintura(pts, { desvio: 0, vaguear: 2.4, semente: nova(), ...o }));
  const cheio = (pts, azulejo, matriz, o) => {
    const p = ctx.createPattern(azulejo, 'repeat'); p.setTransform(matriz);
    ctx.save(); if (o.recorte) ctx.clip(o.recorte);
    ctx.globalAlpha *= o.alfa ?? 1; ctx.fillStyle = p; ctx.fill(dentro(pts, o)); ctx.restore();
  };
  const cera = (pts, c, pressao = 0.6, o = {}) => cheio(pts, azulejoCera(c, pressao), new DOMMatrix().scale(1 / escala).rotate(o.angulo ?? -35), o);
  // `celula` é a distância entre pontos, `quantidade` a parte coberta de tinta (0 a 1)
  const trama = (pts, c, quantidade = 0.2, { celula = 7.5, ...o } = {}) => {
    const k = 4, lado = Math.round(celula * Math.SQRT2 * k), az = tela(lado, lado), x = az.getContext('2d');
    x.fillStyle = c;
    const raio = celula * k * Math.sqrt(quantidade / Math.PI);
    for (const [px, py] of [[lado / 2, lado / 2], [0, 0], [lado, 0], [0, lado], [lado, lado]]) { x.beginPath(); x.arc(px, py, raio, 0, 7); x.fill(); }
    cheio(pts, az, new DOMMatrix().scale(1 / (k * escala)), o);
  };
  const tracejado = (pts, { angulo = -60, espaco = 11, largura = 2.6, cor: c = tinta } = {}) => {
    const a = angulo * Math.PI / 180, d = [Math.cos(a), Math.sin(a)], q = [-d[1], d[0]], r = aleatorio(nova());
    const xs = pts.map(p => p[0] * q[0] + p[1] * q[1]), us = pts.map(p => p[0] * d[0] + p[1] * d[1]);
    const riscos = [];
    for (let o = Math.min(...xs) + espaco / 2; o < Math.max(...xs); o += espaco * (0.8 + r() * 0.4)) {
      const cruz = [];
      for (let i = 0; i < pts.length; i++) {
        const j = (i + 1) % pts.length;
        if ((xs[i] - o) * (xs[j] - o) < 0) { const t = (o - xs[i]) / (xs[j] - xs[i]); cruz.push(us[i] + (us[j] - us[i]) * t); }
      }
      cruz.sort((m, n) => m - n);
      for (let i = 0; i + 1 < cruz.length; i += 2) {
        const [u0, u1] = [cruz[i] + r() * 5, cruz[i + 1] - r() * 5];
        if (u1 - u0 > 5) riscos.push(traco([[u0, 0], [(u0 + u1) / 2, r() - 0.5], [u1, 0]].map(([u, w]) => [d[0] * u + q[0] * (o + w), d[1] * u + q[1] * (o + w)]), { largura, entrada: 4, saida: 9, tremor: 0.4, semente: nova() }));
      }
    }
    ctx.fillStyle = c; ctx.fill(emCaminho(...riscos));
  };
  const ponto = (x, y, r = 3) => { ctx.fillStyle = tinta; ctx.fill(emCaminho(elipse(x, y, r, r * 0.94, { n: 10 }))); };
  // cor, até duas sombras [cor, dx, dy] e o contorno, por esta ordem
  const forma = (pts, c, { sombras = [], largura = 7, ...o } = {}) => {
    const p = cor(pts, c, o);
    for (const [cs, dx, dy] of sombras) sombra(pts, cs, dx, dy, p, o);
    if (largura) contorno(pts, largura, o);
    return p;
  };
  return { cor, sombra, linha, contorno, brilho, cera, trama, tracejado, ponto, forma, nova };
}
