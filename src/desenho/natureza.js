/* O que cresce na serra, em recorte: pinheiros, folhosas, giestas, ervas e granito. Cada planta é
   uma silhueta e um corte de luz do lado do sol. (x, y) é onde assenta no chão, h a altura. */
import { aleatorio, entre, oval, curva, barra, faca, reamostrar } from './recorte.js';

// pinheiro pequeno, de copa em bicos: serve para matas inteiras
export function copa(e, x, y, h, semente, { cor = 'mata', luz = 'mataL', pe = 'mataF' } = {}) {
  const q = aleatorio(semente), w = h * (0.26 + q() * 0.12), n = 5, esq = [], dir = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, l = w * Math.sin(Math.PI * (0.12 + t * 0.8)) * (0.85 + q() * 0.3), b = y - h * (0.18 + t * 0.82);
    esq.push([x - l, b + h * 0.06], [x - l * 0.74, b - h * 0.03]); dir.push([x + l, b + h * 0.06], [x + l * 0.74, b - h * 0.03]);
  }
  const topo = [x, y - h * 1.04];
  e.cor(barra([x, y + 2], [x, y - h * 0.3], h * 0.055), pe);
  e.cor([...esq, topo, ...dir.reverse()], cor);
  e.cor([...esq.slice(3).map(([a, b]) => [a + 1.2, b]), topo, [x - w * 0.22, y - h * 0.66], [x - w * 0.4, y - h * 0.5]], luz);
}

// folhosa: copa redonda aos lóbulos, com o lado do sol recortado por cima
export function folhosa(e, x, y, h, semente, { cor = 'mata', luz = 'mataL', pe = 'madeiraS' } = {}) {
  const q = aleatorio(semente), r = h * 0.34, cy = y - h * 0.62;
  e.cor([[x - h * 0.035, y + 2], [x - h * 0.02, cy], [x + h * 0.02, cy], [x + h * 0.045, y + 2]], pe);
  const lobos = (cx, b, rx, ry, n, bico) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * Math.PI * 2, k = (i % 2 ? 1 : 1 - bico) * (0.92 + q() * 0.16); return [cx + Math.cos(a) * rx * k, b + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 0.82 : 1)]; });
  e.cor(lobos(x, cy, r * 1.12, r, 9, 0.12), cor);
  e.cor(lobos(x - r * 0.3, cy - r * 0.24, r * 0.68, r * 0.6, 6, 0.16), luz);
}

// tufo de erva seca
export const erva = (e, x, y, h, tinta) => e.cor([[x, y], [x - h * 0.5, y - h], [x + h * 0.12, y - h * 0.3], [x + h * 0.3, y - h * 1.25], [x + h * 0.5, y - h * 0.2], [x + h * 0.95, y - h * 0.8], [x + h * 0.7, y]], tinta);

// penedo de granito, com a face de cima ao sol
export function penedo(e, x, y, escala, semente, { luz = 'rocha', sombra = 'rochaS' } = {}) {
  const q = aleatorio(semente), t = oval(x, y, 92 * escala, 58 * escala, 9, 0.3).map(([a, b]) => [a + (q() - 0.5) * 26 * escala, b + (q() - 0.5) * 18 * escala]);
  e.cor(t, sombra);
  e.cor([t[4], t[5], t[6], t[7], [x + 18 * escala, y - 16 * escala], [x - 14 * escala, y + 6 * escala], [x - 50 * escala, y + 18 * escala]], luz);
}

// giesta: varas finas e flores amarelas
export function giesta(e, x, y, escala, semente, { cor = 'frente', luz = 'frenteL', flor = 'flor' } = {}) {
  const q = aleatorio(semente), k = escala;
  for (let i = 0; i < 46; i++) {
    const u = q() * 2 - 1, l = (90 + q() * 70) * k * (1 - u * u * 0.4), t = [x + u * 100 * k, y - l];
    e.cor([[x + u * 40 * k - 3 * k, y + 30 * k], t, [x + u * 40 * k + 5 * k, y + 30 * k]], i % 3 ? cor : luz);
    if (i % 2) for (let j = 0; j < 4; j++) {
      const v = 0.55 + q() * 0.45;
      e.cor(faca(oval(entre(x + u * 40 * k, t[0], v) + (q() - 0.5) * 14 * k, entre(y, t[1], v), 5.4 * k, 4.4 * k, 8), i + j, 3, 6), flor);
    }
  }
}

// leque de agulhas de pinheiro, virado para onde aponta `a`
export function leque(x, y, R, a, semente = 1, { n = 9, abre = 1.25, fundo = 0.7 } = {}) {
  const r = aleatorio(semente), o = [[x - 3, y + 4]];
  for (let i = 0; i <= 2 * n; i++) { const an = a - abre + 2 * abre * i / (2 * n), k = (i % 2 ? 1 : fundo) * (0.86 + r() * 0.26); o.push([x + Math.cos(an) * R * k, y + Math.sin(an) * R * k]); }
  o.push([x + 3, y + 4]);
  return o;
}

/* O pinheiro grande que fecha o quadro: ramos à vista e leques de agulhas, do fundo para a frente.
   Cada ramo: [altura no tronco (0 a 1), comprimento (negativo para a direita), quanto sobe]. */
const RAMOS = [[0.99, 120, 4], [0.93, 176, 22], [0.845, 214, 30], [0.75, 196, 34], [0.655, 224, 26], [0.56, 170, 20], [0.985, -80, 10], [0.88, -110, 16], [0.77, -126, 18], [0.66, -106, 12], [0.58, -90, 8]];
export function pinheiroGrande(e, { x = 1420, pe = 960, alto = 1010, ramos = RAMOS, semente = 9, cor = 'frente', luz = 'frenteL' } = {}) {
  const r = aleatorio(semente), eixo = t => [x - Math.sin(t * 2.8) * 14 - t * 4, pe - t * alto], esq = [], dir = [], ls = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20 * 1.02, [a, b] = eixo(t), m = 80 * entre(0.5, 0.16, t); esq.push([a - m, b]); dir.push([a + m, b]); }
  e.cor([...esq, ...dir.reverse()], cor);
  // placas da casca, do lado do sol
  for (let i = 0; i < 34; i++) { const t = r() * 0.6, [a, b] = eixo(t), k = 40 * (1 - t * 0.6), u = r() * 0.9; e.cor([[a - k * u - 4, b - 13], [a - k * u + 4, b - 17], [a - k * u + 5, b + 12], [a - k * u - 3, b + 19]], luz); }
  for (const [t, al, sobe] of ramos) {
    const [x0, y0] = eixo(t), p = reamostrar(curva([[x0, y0], [x0 - al * 0.36, y0 + 9], [x0 - al * 0.72, y0 - sobe * 0.25], [x0 - al, y0 - sobe]], { por: 8 }), 14);
    e.fita(p, u => 13 * (1 - u) ** 0.7 + 1.6, cor);
    const n = Math.max(3, Math.round(Math.abs(al) / 24));
    for (const fila of [1, 0]) for (let i = 0; i < n; i++) {
      const u = entre(0.3, 1, i / (n - 1)), q = p[Math.round(u * (p.length - 1))];
      ls.push([q[0] + (r() - 0.5) * 14, q[1] - fila * (17 + r() * 8) + 4, (fila ? 32 : 36) * (0.82 + r() * 0.4), -Math.PI / 2 - Math.sign(al) * (u - 0.45) * 1.25 + (r() - 0.5) * 0.3]);
    }
  }
  ls.forEach(([a, b, R, an], i) => { e.cor(leque(a, b, R, an, i + 3), cor); if (i % 3 !== 1) e.cor(leque(a - 3, b - R * 0.16, R * 0.66, an - 0.34, i + 90, { n: 6, abre: 0.8 }), luz); });
}
