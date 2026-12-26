/* As coisas do parque, em recorte: mesas, tendas, carros, placas, lume e gente. Servem para as
   cenas dos desafios e, mais pequenas, para o mapa. Cada uma assenta em (0, 0), com y para baixo;
   uma pessoa tem 100 de altura. A luz vem da esquerda, e as tintas trocam de lado à tarde. */
import { aleatorio, entre, oval, curva, faca, barra } from './recorte.js';
import { leque } from './natureza.js';

const U = pts => pts.map(([x, y]) => [x, -y]);

/* ---------- árvores e mato ---------- */
export function pinheiro(e, x, y, h, s, { cor = 'mata', luz = 'mataL', fundo = 'mataF' } = {}) {
  const q = aleatorio(s), n = 6;
  e.cor([[x - h * 0.03, y], [x - h * 0.02, y - h * 0.4], [x + h * 0.02, y - h * 0.4], [x + h * 0.036, y]], 'madeiraS'); e.cor([[x - h * 0.03, y], [x - h * 0.02, y - h * 0.4], [x - h * 0.003, y - h * 0.4], [x - h * 0.007, y]], 'madeira');
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), b = y - h * (0.19 + t * 0.6), w = h * (0.27 - t * 0.17) * (0.9 + q() * 0.2), al = h * (0.27 - t * 0.055), base = [], k = 8;
    for (let j = 0; j <= k; j++) { const v = j / k; base.push([x + w * (1 - 2 * v), b + Math.sin(v * Math.PI) * h * 0.024 + (j % 2 ? -h * 0.03 : h * 0.012) * (0.6 + q() * 0.7)]); }
    e.cor([[x, b - al], [x + w * 0.4, b - al * 0.46], ...base, [x - w * 0.4, b - al * 0.46]], cor);
    e.cor([[x + w * 0.05, b - al * 0.72], [x + w * 0.4, b - al * 0.46], base[0], base[1], base[2], [x + w * 0.36, b - al * 0.3]], fundo);
    e.cor([[x, b - al], [x - w * 0.4, b - al * 0.46], base[k], base[k - 1], [x - w * 0.42, b - al * 0.24], [x - w * 0.26, b - al * 0.34], [x - w * 0.12, b - al * 0.62]], luz);
  }
}
// copa aos lóbulos, cortada à faca
const copado = (e, cx, cy, rx, ry, s, tinta) => { const q = aleatorio(s), n = 22, p = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = (i % 2 ? 1 : 0.9) * (0.93 + q() * 0.13); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }); e.cor(p, tinta); };
export function carvalho(e, x, y, h, s) {
  const c = (dx, dy, r, k, t) => copado(e, x + dx * h, y + dy * h, r * h, r * h * 0.86, s + k, t);
  e.cor([[x - h * 0.05, y], [x - h * 0.03, y - h * 0.2], [x - h * 0.036, y - h * 0.36], [x - h * 0.13, y - h * 0.5], [x - h * 0.1, y - h * 0.52], [x, y - h * 0.4], [x + h * 0.1, y - h * 0.54], [x + h * 0.13, y - h * 0.52], [x + h * 0.04, y - h * 0.34], [x + h * 0.034, y - h * 0.18], [x + h * 0.06, y]], 'madeiraS');
  e.cor([[x - h * 0.05, y], [x - h * 0.03, y - h * 0.2], [x - h * 0.036, y - h * 0.36], [x - h * 0.01, y - h * 0.34], [x - h * 0.006, y - h * 0.18], [x - h * 0.014, y]], 'madeira');
  c(0.24, -0.53, 0.19, 1, 'mataF'); c(0.13, -0.76, 0.18, 2, 'mataF'); c(0.02, -0.5, 0.2, 9, 'mataF');
  c(-0.24, -0.53, 0.18, 3, 'mata'); c(-0.02, -0.66, 0.25, 4, 'mata'); c(0.2, -0.62, 0.15, 5, 'mata'); c(-0.04, -0.82, 0.17, 6, 'mata');
  c(-0.29, -0.58, 0.1, 7, 'mataL'); c(-0.12, -0.74, 0.13, 8, 'mataL'); c(-0.09, -0.88, 0.08, 10, 'mataL'); c(0.1, -0.66, 0.065, 11, 'mataL');
}
export function eucalipto(e, x, y, h, s) {
  const q = aleatorio(s), t = u => x + Math.sin(u * 3 + s) * h * 0.02;
  e.cor([[x - h * 0.022, y], [t(0.4) - h * 0.015, y - h * 0.4], [t(0.9) - h * 0.005, y - h * 0.9], [t(0.9) + h * 0.005, y - h * 0.9], [t(0.4) + h * 0.015, y - h * 0.4], [x + h * 0.026, y]], 'panoS');
  e.cor([[x - h * 0.022, y], [t(0.4) - h * 0.015, y - h * 0.4], [t(0.9) - h * 0.005, y - h * 0.9], [t(0.9), y - h * 0.9], [t(0.4), y - h * 0.4], [x + h * 0.002, y]], 'pano');
  for (const [dx, dy] of [[-0.1, -0.52], [0.12, -0.6], [-0.09, -0.72]]) e.cor(barra([t(0.6), y + (dy + 0.09) * h], [x + dx * h, y + dy * h], h * 0.012, h * 0.005), 'panoS');
  for (const [dx, dy, r] of [[0.11, -0.6, 0.085], [-0.1, -0.54, 0.075], [0.03, -0.72, 0.1], [-0.08, -0.74, 0.085], [0.07, -0.86, 0.08], [-0.01, -0.92, 0.075]]) {
    const cx = x + dx * h, cy = y + dy * h, R = r * h, z = Math.round(q() * 90);
    copado(e, cx, cy, R * 0.92, R * 1.1, z, 'monteS'); copado(e, cx - R * 0.26, cy - R * 0.18, R * 0.56, R * 0.74, z + 1, 'monteL');
  }
}
// moita de mato, meio seca
export function arbusto(e, x, y, k, s) {
  const q = aleatorio(s), f = (dx, dy, R, a, t, z) => e.cor(leque(x + dx * k, y + dy * k, R * k, a, s + z, { n: 7, abre: 1.05, fundo: 0.62 }), t);
  for (const [dx, R, a, z] of [[-34, 44, -2.2, 1], [34, 46, -0.95, 2], [-14, 56, -1.8, 3], [16, 58, -1.32, 4]]) f(dx, 0, R, a, 'secoS', z);
  for (const [dx, R, a, z] of [[-28, 36, -2.1, 5], [24, 40, -1.05, 6], [-4, 48, -1.6, 7]]) f(dx, 2, R, a, 'valeS', z);
  for (const [dx, R, a, z] of [[-34, 26, -2.1, 8], [-10, 36, -1.8, 9], [14, 30, -1.4, 10]]) f(dx, 3, R, a, 'mataL', z);
  for (let i = 0; i < 9; i++) e.cor(faca(oval(x + (q() - 0.6) * 74 * k, y - (14 + q() * 32) * k, 3.4 * k, 3 * k, 7), i + s, 3, 5), 'flor');
}
// erva alta e seca
export function erva(e, x, y, k, s, { n = 17, larga = 34, alta = 46 } = {}) {
  const q = aleatorio(s);
  for (let i = 0; i < n; i++) { const u = q() * 2 - 1, a = x + u * larga * k * 0.7, l = (0.5 + q() * 0.5) * alta * k, cai = (u * 0.5 + (q() - 0.4) * 0.5) * l * 0.7; e.cor([[a - 2.2 * k, y + 2], [a + cai * 0.4 - 1.2 * k, y - l * 0.6], [a + cai, y - l], [a + cai * 0.4 + 1.6 * k, y - l * 0.56], [a + 2.4 * k, y + 2]], i % 3 === 0 ? 'secoS' : i % 3 === 1 ? 'seco' : 'secoL'); }
}

/* ---------- lume ---------- */
const lingua = (x, y, h, w, v, k = 1) => curva([[x - w * k, y - h * 0.16 * k], [x - w * 0.72 * k, y - h * 0.46 * k], [x + v * 0.25 * k, y - h * 0.74 * k], [x + v * k, y - h * k], [x + (w * 0.42 + v * 0.3) * k, y - h * 0.6 * k], [x + w * k, y - h * 0.22 * k], [x, y + 3]], { fechada: true, por: 5 });
export function chama(e, x, y, h, w, v = 0, s = 1) { e.cor(faca(lingua(x, y, h, w, v), s, 6, 14), 'fogo'); e.cor(faca(lingua(x, y, h, w, v, 0.68), s + 9, 5, 11), 'fogo2'); e.cor(faca(lingua(x, y, h, w, v, 0.36), s + 20, 4, 9), 'fogo3'); }
// um fio de fumo que engrossa e desaparece
export function fio(e, x, y, h, w, { dobra = 7, cai = 10, s = 0, tinta = 'fumoL' } = {}) { const p = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [x + Math.sin(t * 6 + s) * dobra * t + t * cai, y - t * h]; }); e.fita(p, t => 1 + Math.sin(Math.PI * Math.min(1, t * 1.02)) * w, tinta); }
const pedras = (e, rx, ry, n, r) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; e.cor(faca(oval(x, y, r, r * 0.72, 9), i + 3, 4, 9), 'rochaS'); e.cor(faca(oval(x - r * 0.24, y - r * 0.2, r * 0.6, r * 0.38, 7), i + 30, 3, 6), 'rocha'); } };
const tronco = (e, a, b, g) => { e.barra(a, b, g, 'madeiraS'); const [dx, dy] = [0, -g * 0.24]; e.barra([a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy], g * 0.45, 'madeira'); };

export function fogueira(e) {
  e.cor(faca(oval(0, 0, 48, 10, 26), 4, 8, 18), 'brasa'); pedras(e, 40, 8, 11, 7.4);
  tronco(e, [-26, -2], [20, -11], 7); tronco(e, [27, -1], [-18, -12], 7); tronco(e, [-6, 3], [10, -13], 7);
  e.grupo('chamas', () => { chama(e, -14, -5, 40, 12, -5, 2); chama(e, 15, -4, 46, 13, 7, 3); chama(e, 0, -3, 70, 17, 3, 4); });
  e.grupo('fumo', () => { fio(e, 6, -68, 50, 7, { s: 1 }); fio(e, -4, -62, 42, 5, { s: 3, cai: -8, tinta: 'fumo' }); });
}
export function fogoDeCampo(e) {
  e.cor(faca(oval(0, 1, 61, 12, 28), 4, 10, 22), 'luzChao'); e.cor(faca(oval(0, 0, 46, 9, 26), 5, 8, 18), 'brasa'); pedras(e, 44, 8, 12, 8);
  for (const [a, b] of [[[-34, 2], [6, -56]], [[34, 2], [-6, -56]], [[-14, 6], [2, -60]], [[16, 6], [-2, -58]]]) tronco(e, a, b, 7.6);
  e.grupo('chamas', () => { chama(e, -20, -2, 58, 14, -6, 2); chama(e, 21, -1, 64, 15, 8, 3); chama(e, 0, 0, 102, 21, 5, 4); });
  e.grupo('faulha', () => { for (const [x, y] of [[-16, -92], [22, -104], [10, -122], [-6, -112]]) e.cor([[x, y - 3.4], [x + 2, y], [x, y + 3.4], [x - 2, y]], 'fogo2'); });
}
export function cinzas(e) {
  e.cor(faca(oval(2, 2, 44, 7, 24), 3, 8, 18), 'secoS'); e.cor(faca([[-40, 3], [-32, -7], [-18, -14], [-4, -21], [10, -18], [22, -10], [34, -6], [42, 3], [12, 8], [-20, 8]], 5, 7, 16), 'fumoS');
  e.cor(faca([[-32, -4], [-18, -13], [-4, -20], [4, -16], [-8, -9], [-14, -2], [-28, 1]], 6, 6, 13), 'fumoL'); e.cor([[-16, 2], [2, -4], [20, -1], [28, 3], [6, 6]], 'fumoF');
  e.grupo('brilho', () => { for (const [x, y, r] of [[-14, -3, 5], [4, -10, 5.6], [18, -3, 4.8], [-2, 1, 4], [28, 0, 3.6]]) { e.cor(faca(oval(x, y, r, r * 0.68, 8), x + 40, 3, 6), 'fogo'); e.cor(faca(oval(x, y - 0.4, r * 0.55, r * 0.36, 6), x + 60, 2, 4), 'fogo3'); } });
  e.grupo('fumo', () => { fio(e, -10, -18, 44, 6, { s: 2 }); fio(e, 12, -16, 50, 7, { s: 4, cai: 12, tinta: 'fumo' }); });
}
export function descartavel(e) {
  e.cor(faca(oval(0, 1, 49, 7, 24), 8, 8, 18), 'cabelo');
  e.cor([[-40, -20], [40, -20], [33, -2], [-33, -2]], 'metal'); e.cor([[-40, -20], [-28, -20], [-24, -2], [-33, -2]], 'metalL'); e.cor([[24, -20], [40, -20], [33, -2], [22, -2]], 'metalS');
  e.cor([[-46, -23], [46, -23], [40, -30], [-40, -30]], 'metalL'); e.cor([[-39, -24.4], [39, -24.4], [35, -28.6], [-35, -28.6]], 'cabelo'); e.cor([[-46, -23], [46, -23], [44, -20], [-44, -20]], 'metal');
  e.grupo('brilho', () => { for (const x of [-24, -8, 9, 25]) e.cor([[x - 5, -25], [x, -28], [x + 6, -25.4]], 'fogo2'); });
  e.grupo('chamas', () => { chama(e, -13, -25, 17, 5, 2, 5); chama(e, 14, -25, 20, 5.6, -2, 6); }); e.grupo('fumo', () => fio(e, 2, -34, 26, 5, { s: 2, cai: 8 }));
  for (const [x, s] of [[-45, 2], [45, 5]]) erva(e, x, 4, 0.5, s, { n: 9, larga: 18, alta: 40 });
}
// panela ao lume de um fogareiro de campismo
function fogareiroSo(e) {
  e.cor([[-15, 0], [-15, -20], [-9, -25], [9, -25], [15, -20], [15, 0]], 'azul'); e.cor([[-15, 0], [-15, -20], [-9, -25], [-4, -25], [-7, -20], [-7, 0]], 'azulL'); e.cor([[-15, -8], [15, -8], [15, -14], [-15, -14]], 'pano');
  e.cor([[-3, -25], [3, -25], [3, -31], [-3, -31]], 'metalS'); e.cor([[-15, -31], [15, -31], [15, -33.4], [-15, -33.4]], 'metalS');
  e.grupo('chamas', () => { for (const x of [-8, 0, 8]) chama(e, x, -32, 10, 3.4, 0, x + 20); });
  e.cor([[-20, -57], [20, -57], [18, -41], [-18, -41]], 'metal'); e.cor([[-20, -57], [-10, -57], [-10, -41], [-18, -41]], 'metalL'); e.cor([[11, -57], [20, -57], [18, -41], [11, -41]], 'metalS'); e.cor([[-22, -60], [22, -60], [22, -56.6], [-22, -56.6]], 'metalS'); e.cor([[20, -55], [39, -57], [39, -53.6], [20, -51]], 'cabelo');
}
export function fogareiro(e) { e.cor(faca(oval(2, 1, 30, 5, 20), 3, 7, 14), 'secoS'); fogareiroSo(e); for (const [x, s, k] of [[-31, 3, 0.74], [32, 7, 0.8], [-18, 11, 0.44], [18, 13, 0.4]]) erva(e, x, 5, k, s, { n: 11, larga: 20, alta: 40 }); }
export function bancada(e) {
  e.cor([[-52, 0], [-52, -42], [-34, -42], [-34, 0]], 'rocha'); e.cor([[-34, 0], [-34, -42], [-26, -42], [-26, 0]], 'rochaS'); e.cor([[26, 0], [26, -42], [42, -42], [42, 0]], 'rocha'); e.cor([[42, 0], [42, -42], [52, -42], [52, 0]], 'rochaS'); e.cor([[-26, 0], [-26, -40], [26, -40], [26, 0]], 'asfaltoS');
  e.cor([[-60, -42], [60, -42], [60, -50], [-60, -50]], 'rochaS'); e.cor([[-60, -50], [60, -50], [54, -55], [-54, -55]], 'rocha');
  e.em(-6, -52, { escala: 0.64 }, fogareiroSo); e.cor([[34, -54], [44, -54], [44, -66], [34, -66]], 'telhaL'); e.cor([[40, -54], [44, -54], [44, -66], [40, -66]], 'telhaS');
}
// o grelhador de pedra do parque, com o lume lá dentro
export function grelhador(e) {
  e.cor([[-46, 2], [-46, -40], [46, -40], [46, 2]], 'rocha'); e.cor([[26, 2], [26, -40], [46, -40], [46, 2]], 'rochaS');
  for (const [x0, y0, x1, y1] of [[-46, -14, -20, -12.4], [-46, -28, -34, -26.4], [-10, -8, 26, -6.4]]) e.caixa(x0, y0, x1, y1, 'rochaS');
  e.cor([[-26, 2], [-26, -22], [-18, -28], [12, -28], [20, -22], [20, 2]], 'cabelo');
  e.cor([[-38, -46], [-38, -84], [-30, -90], [30, -90], [38, -84], [38, -46]], 'rochaS'); e.cor([[-38, -46], [-38, -84], [-30, -90], [-18, -90], [-24, -84], [-24, -46]], 'rocha'); e.cor([[-24, -46], [-24, -80], [26, -80], [26, -46]], 'cabelo');
  e.grupo('brilho', () => { for (const x of [-15, -2, 12]) { e.cor([[x - 7, -47], [x - 1, -53], [x + 8, -47]], 'fogo'); e.cor([[x - 3, -47], [x, -51], [x + 4, -47]], 'fogo3'); } });
  e.cor([[-50, -40], [50, -40], [50, -47], [-50, -47]], 'rocha'); e.cor([[26, -40], [50, -40], [50, -47], [26, -47]], 'rochaS');
  e.cor([[-23, -61], [25, -61], [25, -63], [-23, -63]], 'metal'); for (const x of [-16, -3, 10]) { e.cor([[x, -63], [x + 9, -63], [x + 9, -67], [x, -67]], 'mochilaS'); e.cor([[x, -66], [x + 9, -66], [x + 9, -67.6], [x, -67.6]], 'mochila'); }
}
export function balde(e) {
  e.fita(curva([[-18, -36], [-13, -49], [0, -53], [13, -49], [18, -36]], { por: 6 }), 2.4, 'metalS');
  e.cor([[-20, -34], [20, -34], [15, 0], [-15, 0]], 'metal'); e.cor([[-20, -34], [-10, -34], [-8, 0], [-15, 0]], 'metalL'); e.cor([[10, -34], [20, -34], [15, 0], [8, 0]], 'metalS');
  e.oval(0, -34, 20, 5.4, 'metalL', 22); e.oval(0, -33.6, 16.6, 3.9, 'agua', 20); e.cor([[-12, -34.4], [-2, -36.4], [6, -35.6], [-4, -33.8]], 'aguaL');
}
export function contentor(e) {
  e.cor([[-23, -54], [23, -54], [20, 0], [-20, 0]], 'farda'); e.cor([[-23, -54], [-10, -54], [-9, 0], [-20, 0]], 'fardaL'); e.cor([[13, -54], [23, -54], [20, 0], [12, 0]], 'fardaS');
  e.cor([[-27, -54], [27, -54], [25, -62], [-25, -62]], 'fardaS'); e.cor([[-25, -62], [25, -62], [16, -69], [-16, -69]], 'fardaL'); e.cor([[-7, -69], [7, -69], [7, -72], [-7, -72]], 'fardaS');
  e.cor([[-6, -40], [10, -40], [9.6, -22], [-5.4, -22]], 'sinalL'); e.cor([[-1, -36], [5, -36], [4.6, -26], [-0.6, -26]], 'farda');
  for (const x of [-15, 15]) e.oval(x, 1, 4.6, 4.6, 'cabelo', 10);
}

/* ---------- no campismo ---------- */
export function tenda(e, luz = 'telhaL', sombra = 'telhaS') {
  e.cor([[-62, 4], [58, -4], [92, 2], [16, 12]], 'colinaS');
  for (const [a, b] of [[[-16, -74], [-74, 5]], [[56, -66], [92, 0]]]) e.barra(a, b, 1.5, 'pano');
  e.cor([[-52, 4], [-14, -76], [22, 8]], luz); e.cor([[-14, -76], [54, -68], [78, -1], [22, 8]], sombra);
  e.cor([[-14, -76], [54, -68], [60, -52], [-6, -58]], luz); e.cor([[-24, 5.4], [-14, -52], [6, 7]], 'cabelo'); e.cor([[-24, 5.4], [-14, -52], [-18, -18], [-34, 5]], 'pano');
  e.barra([-14, -80], [-14, -72], 2.4, 'madeiraS');
}
export function lanternaVoadora(e) {
  e.grupo('brilho', () => e.cor(faca(oval(0, -20, 41, 41, 28), 3, 12, 26), 'monteL'));
  e.cor([[-23, 8], [-29, -22], [-24, -46], [-9, -58], [9, -58], [24, -46], [29, -22], [23, 8]], 'fogo2'); e.cor([[-23, 8], [-29, -22], [-24, -46], [-9, -58], [-4, -58], [-12, -44], [-14, -20], [-10, 8]], 'fogo3'); e.cor([[10, 8], [14, -20], [11, -45], [4, -58], [9, -58], [24, -46], [29, -22], [23, 8]], 'fogo'); e.cor([[-10, 8], [-11, -14], [0, -30], [11, -14], [10, 8]], 'lua');
  e.cor([[-24, 7], [24, 7], [23, 12], [-23, 12]], 'madeiraS'); e.grupo('chamas', () => chama(e, 0, 13, 20, 5.4, 1, 3));
}
export function lanternaLed(e) {
  e.cor(faca(oval(0, 1, 31, 6, 22), 3, 8, 16), 'luzChao'); e.fita(curva([[-10, -47], [-10, -58], [0, -62], [10, -58], [10, -47]], { por: 5 }), 2.4, 'metal');
  e.cor([[-13, -48], [13, -48], [13, -41], [-13, -41]], 'farda'); e.cor([[-11, -41], [11, -41], [11, -15], [-11, -15]], 'lua'); e.cor([[-11, -41], [-6, -41], [-6, -15], [-11, -15]], 'creme'); e.cor([[7, -41], [11, -41], [11, -15], [7, -15]], 'tecido');
  e.cor([[-15, -15], [15, -15], [15, 1], [-15, 1]], 'farda'); e.cor([[-15, -15], [-8, -15], [-8, 1], [-15, 1]], 'fardaL'); e.oval(3, -7, 2.8, 2.8, 'lua', 8);
}
export function extintor(e) {
  e.cor([[-3, 2], [-3, -106], [4, -106], [4, 2]], 'madeira'); e.cor([[1, 2], [1, -106], [4, -106], [4, 2]], 'madeiraS');
  e.cor([[-29, -132], [32, -132], [32, -108], [-29, -108]], 'telhaL'); e.cor([[-29, -111], [32, -111], [32, -108], [-29, -108]], 'telhaS');
  e.cor([[5, -82], [9, -87], [19, -87], [23, -82], [23, -38], [5, -38]], 'telhaL'); e.cor([[16, -87], [19, -87], [23, -82], [23, -38], [16, -38]], 'telhaS'); e.cor([[8, -72], [20, -72], [20, -56], [8, -56]], 'pano'); e.cor([[11, -87], [17, -87], [17, -94], [11, -94]], 'cabelo'); e.cor([[9, -94], [27, -97], [27, -93.6], [9, -91]], 'metal'); e.fita(curva([[10, -90], [1, -84], [-1, -64], [3, -48]], { por: 5 }), 3, 'cabelo');
}

/* ---------- no trilho ---------- */
export function placaTrilho(e) {
  e.cor([[-6, 2], [-5, -122], [5, -122], [7, 2]], 'madeira'); e.cor([[1.6, 2], [1.4, -122], [5, -122], [7, 2]], 'madeiraS');
  e.cor([[-60, -116], [50, -116], [68, -100], [50, -84], [-60, -84]], 'madeiraS'); e.cor([[-60, -118], [50, -118], [67, -102], [50, -87], [-60, -87]], 'madeiraL');
  e.cor([[-5, -68], [5.4, -68], [5.4, -61], [-5, -61]], 'pano'); e.cor([[-5, -61], [5.4, -61], [5.4, -57.6], [-5, -57.6]], 'pano'); e.cor([[-5, -68], [5.4, -68], [5.4, -63.6], [-5, -63.6]], 'flor'); e.cor([[-5, -61.6], [5.4, -61.6], [5.4, -57.2], [-5, -57.2]], 'telhaL');
}
export function beata(e) {
  e.cor(faca(oval(0, 3, 40, 5.4, 22), 3, 8, 16), 'secoS'); for (const [x, s] of [[-32, 3], [30, 7]]) erva(e, x, 5, 0.52, s, { n: 9, larga: 20, alta: 44 });
  e.em(0, -5, { rodar: -13 }, () => { e.cor([[-30, -5], [-6, -5], [-6, 5], [-30, 5]], 'tecido'); e.cor([[-30, 1], [-6, 1], [-6, 5], [-30, 5]], 'mochila'); e.cor([[-6, -5], [20, -5], [20, 5], [-6, 5]], 'creme'); e.cor([[-6, 1.4], [20, 1.4], [20, 5], [-6, 5]], 'panoS'); e.cor([[20, -5], [25, -4], [27, 0], [25, 4], [20, 5]], 'fumoS'); });
  e.grupo('brilho', () => { e.cor(faca(oval(25, -11.6, 5.4, 4.8, 9), 3, 3, 6), 'fogo'); e.cor(faca(oval(26, -12, 2.6, 2.2, 7), 5, 2, 4), 'fogo3'); }); e.grupo('fumo', () => fio(e, 27, -16, 32, 4.4, { s: 1, cai: 6 }));
}
export function garrafa(e) {
  e.cor(faca(oval(0, 5, 50, 4.6, 24), 3, 8, 18), 'secoS');
  e.em(-14, -5, { rodar: 9 }, () => { e.cor([[-38, -11], [6, -11], [16, -5], [32, -5], [32, 4], [16, 4], [6, 10], [-38, 10]], 'farda'); e.cor([[-38, -11], [6, -11], [16, -5], [14, -2], [4, -6], [-36, -6]], 'verdeL'); e.cor([[-26, -4], [-4, -4], [-4, 8], [-26, 8]], 'pano'); e.cor([[32, -6], [36, -6], [36, 5], [32, 5]], 'fardaS'); });
  e.cor(faca([[28, 5], [27, -7], [34, -15], [45, -13], [52, -5], [50, 5]], 4, 5, 11), 'pano'); e.cor(faca([[38, 5], [40, -5], [48, -8], [52, -5], [50, 5]], 5, 5, 10), 'panoS'); e.cor([[34, -12], [40, -8], [36, -2], [31, -6]], 'telhaL');
  erva(e, 8, 6, 0.4, 5, { n: 7, larga: 22, alta: 34 });
}
export function banco(e) {
  for (const x of [-40, 38]) { e.cor([[x - 7, 2], [x - 7, -20], [x + 7, -20], [x + 7, 2]], 'rocha'); e.cor([[x + 1, 2], [x + 1, -20], [x + 7, -20], [x + 7, 2]], 'rochaS'); }
  e.cor([[-56, -22], [52, -22], [58, -17], [-60, -17]], 'madeiraL'); e.cor([[-60, -17], [58, -17], [58, -12.6], [-60, -12.6]], 'madeira'); for (const y of [-46, -36]) { e.cor([[-53, y], [51, y], [51, y + 6.4], [-53, y + 6.4]], 'madeiraL'); e.cor([[-53, y + 4.6], [51, y + 4.6], [51, y + 6.8], [-53, y + 6.8]], 'madeira'); } for (const x of [-42, 40]) e.barra([x, -46], [x, -20], 4, 'madeiraS');
}
export function mesa(e, { posta = true } = {}) {
  for (const x of [-50, 50]) { e.barra([x - 8, -38], [x - 22, 2], 6.4, 'madeiraS'); e.barra([x + 8, -38], [x + 22, 2], 6.4, 'madeira'); e.barra([x - 26, -17], [x + 26, -17], 5, 'madeiraS'); }
  e.cor([[-86, -25], [84, -25], [90, -19], [-92, -19]], 'madeiraL'); e.cor([[-92, -19], [90, -19], [90, -14.6], [-92, -14.6]], 'madeira');
  e.cor([[-72, -47], [70, -47], [80, -39], [-82, -39]], 'madeiraL'); e.cor([[-82, -39], [80, -39], [80, -33.6], [-82, -33.6]], 'madeira');
  if (!posta) return;
  e.cor([[-26, -47], [26, -47], [32, -39], [-32, -39]], 'telhaL'); e.cor([[-32, -39], [32, -39], [32, -30], [-32, -30]], 'telhaS'); for (const x of [-18, -4, 10]) e.cor([[x, -47], [x + 5, -47], [x + 5.6, -39], [x - 0.6, -39]], 'pano');
  e.cor([[-13, -44], [-13, -61], [-10, -65], [-10, -71], [-6, -71], [-6, -65], [-3, -61], [-3, -44]], 'farda'); e.cor([[-13, -44], [-13, -61], [-10, -65], [-9, -65], [-10, -60], [-10, -44]], 'verdeL'); e.cor([[7, -43], [9, -52], [24, -52], [26, -43]], 'tecido'); e.cor([[10, -52], [14, -57], [21, -56], [24, -52]], 'mochila');
}

/* ---------- carros ---------- */
/* Um utilitário visto de lado, a andar para a esquerda. `tintas`: luz, cor e sombra. */
export function carro(e, [luz, cor, sombra] = ['azulL', 'azul', 'cabelo'], { bagagem = false } = {}) {
  if (bagagem) { e.cor([[-14, -84], [22, -84], [22, -96], [-14, -96]], 'madeiraL'); e.cor([[-14, -84], [22, -84], [22, -88], [-14, -88]], 'madeira'); e.cor([[24, -84], [48, -84], [48, -93], [24, -93]], 'telhaL'); e.barra([-20, -84], [56, -84], 2.6, 'cabelo'); }
  // habitáculo
  e.cor([[-46, -50], [-24, -76], [-14, -81], [46, -81], [62, -76], [82, -50]], cor); e.cor([[-24, -76], [-14, -81], [46, -81], [62, -76], [50, -77.6], [-12, -77.6]], luz);
  e.cor([[-36, -51], [-19, -73], [9, -74], [9, -51]], 'vidro'); e.cor([[15, -51], [15, -74], [45, -74], [57, -71], [70, -51]], 'vidroS'); e.cor([[-30, -51], [-15, -72], [-6, -72], [-20, -51]], 'reflexo'); e.cor([[22, -51], [30, -73], [36, -73], [29, -51]], 'reflexoS');
  // corpo
  e.cor([[-112, -14], [-114, -34], [-106, -44], [-50, -52], [84, -52], [106, -48], [113, -34], [112, -14]], cor);
  e.cor([[-114, -34], [-106, -44], [-50, -52], [84, -52], [106, -48], [104, -45], [-46, -46.6], [-100, -39]], luz); e.cor([[-113, -27], [112.6, -27], [112, -14], [-112, -14]], sombra);
  e.barra([12, -51], [13, -18], 1.4, sombra); e.barra([-42, -48], [-46, -18], 1.4, sombra); e.caixa(-32, -42, -22, -39.6, sombra); e.caixa(24, -42, 34, -39.6, sombra);
  e.cor([[-113, -37], [-102, -41], [-98, -35], [-112, -31]], 'lua'); e.cor([[106, -44], [113, -36], [112.6, -30], [105, -32]], 'telhaL'); e.cor([[-117, -20], [-96, -20], [-96, -11], [-115, -11]], 'cabelo'); e.cor([[96, -20], [116, -20], [115, -11], [96, -11]], 'cabelo');
  for (const x of [-68, 70]) { e.oval(x, -15, 22, 21, 'cabelo', 22); e.oval(x, -14, 18, 18, 'madeiraS', 20); e.oval(x, -14, 10.6, 10.6, 'metal', 14); e.cor([[x - 9, -19], [x, -24.6], [x + 5, -23], [x - 8, -13]], 'metalL'); e.oval(x, -14, 3, 3, 'cabelo', 8); }
}
export function carroNaErva(e) {
  e.cor(faca(oval(0, 2, 118, 6, 30), 3, 14, 34), 'secoS'); e.grupo('fumo', () => { fio(e, -30, -14, 26, 6, { s: 1, cai: -10 }); fio(e, 34, -14, 30, 7, { s: 3, cai: 12, tinta: 'fumo' }); });
  carro(e, ['creme', 'pano', 'panoS']); e.grupo('brilho', () => { for (const x of [-22, 6, 30]) e.cor([[x - 4, -2], [x, -9], [x + 4, -2]], 'fogo2'); });
  [-108, -84, -46, -24, 0, 22, 44, 90, 110].forEach((x, i) => erva(e, x, 7, 0.62 + (i % 3) * 0.1, i * 5 + 2, { n: 12, larga: 20, alta: 46 }));
}
export function carroJanela(e) {
  e.cor([[-108, 2], [100, 2], [118, -4], [-90, -5]], 'asfaltoS'); carro(e, ['telhaL', 'telhaL', 'telhaS']);
  // quem vai ao volante, com o braço de fora
  e.cor([[-10, -51], [-9, -60], [2, -61], [6, -51]], 'pano'); e.oval(-6, -65, 5, 6, 'pele', 10); e.cor([[-10, -66], [-8, -72.6], [0, -72.6], [2, -64], [-3, -68]], 'cabelo'); e.cor([[-12, -52], [-6, -55], [-20, -42], [-34, -34], [-36, -37], [-23, -45]], 'pano'); e.oval(-37, -34.6, 3.8, 3.4, 'pele', 8);
  e.barra([-41, -33], [-49, -29], 2.4, 'creme'); e.grupo('faiscas', () => { for (const [x, y, r] of [[-52, -27, 3.4], [-60, -18, 2.6], [-66, -6, 2.4], [-74, 4, 2]]) e.cor([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], x > -55 ? 'fogo' : 'fogo2'); }); e.grupo('fumo', () => fio(e, -51, -31, 20, 3, { s: 2, cai: 9 }));
}
export function atrelado(e) {
  e.cor([[-150, 2], [192, 2], [198, -4], [-140, -5]], 'asfaltoS');
  // o atrelado, com lenha
  for (const [x, y] of [[-122, -52], [-100, -52], [-78, -52], [-111, -70], [-89, -70], [-100, -87]]) { e.oval(x, y, 11.5, 10.5, 'madeira', 14); e.oval(x - 0.6, y - 0.6, 8.6, 7.8, 'madeiraL', 12); e.oval(x, y, 3.2, 2.8, 'madeira', 8); }
  e.cor([[-148, -44], [-54, -44], [-54, -22], [-146, -22]], 'colina'); e.cor([[-148, -27], [-54, -27], [-54, -22], [-146, -22]], 'secoS'); for (const x of [-124, -100, -76]) e.barra([x, -44], [x, -22], 2, 'secoS'); e.barra([-56, -24], [-22, -20], 4, 'cabelo');
  e.oval(-102, -13, 16, 16, 'cabelo', 18); e.oval(-102, -13, 8, 8, 'metal', 12);
  e.em(80, 0, { espelhar: true }, () => carro(e, ['azulL', 'azul', 'fardaS']));
  // a corrente a arrastar, e as faíscas
  for (let i = 0; i < 8; i++) e.oval(-48 + i * 4.6 - i * i * 0.1, -20 + i * 2.9, 3, 2, i % 2 ? 'metalL' : 'metalS', 8);
  e.grupo('faiscas', () => { for (const [x, y, l] of [[-10, 1, 13], [-1, -4, 10], [-18, -4, 9], [4, 2, 9], [-24, 2, 8]]) e.cor([[x, y], [x + l * 0.5, y - l], [x + 2.4, y - 1]], 'fogo2'); for (const [x, y] of [[-8, -8], [4, -12], [-22, -9]]) e.cor([[x, y - 2.6], [x + 2, y], [x, y + 2.6], [x - 2, y]], 'fogo3'); });
}
export function estacionamento(e) {
  e.cor([[-150, 8], [174, 8], [134, -32], [-108, -32]], 'asfalto'); for (const x of [-116, -8, 104]) e.cor([[x, 8], [x + 5, 8], [x * 0.78 + 5, -32], [x * 0.78 + 1.4, -32]], 'sinalL');
  e.cor([[-126, -8], [-125, -110], [-119, -110], [-118, -8]], 'metal'); e.cor([[-122, -8], [-121.6, -110], [-119, -110], [-118, -8]], 'metalS'); e.cor([[-146, -160], [-98, -160], [-98, -112], [-146, -112]], 'sinal'); e.cor([[-141, -155], [-103, -155], [-103, -117], [-141, -117]], 'sinalL'); e.cor([[-139, -153], [-105, -153], [-105, -119], [-139, -119]], 'sinal');
  e.em(42, -3, { escala: 0.93 }, () => carro(e, ['verdeL', 'farda', 'fardaS']));
}
export function faixaLimpa(e) {
  e.cor(faca([[-150, 2], [-118, -30], [128, -30], [160, 2]], 4, 20, 50), 'clareira'); for (let i = 0; i < 9; i++) { const x = -112 + i * 28; e.cor([[x, -26], [x + 4, -26], [x * 1.16 + 7, -2], [x * 1.16, -2]], 'sombraC'); }
  e.cor([[92, -6], [93, -96], [99, -96], [100, -6]], 'madeira'); e.cor([[96, -6], [96, -96], [99, -96], [100, -6]], 'madeiraS'); e.cor([[42, -128], [150, -128], [150, -96], [42, -96]], 'farda'); e.cor([[42, -100], [150, -100], [150, -96], [42, -96]], 'fardaS');
  // o cepo e o ancinho de quem limpou
  e.barra([-74, -6], [-46, -84], 3, 'madeiraL'); e.barra([-88, -9], [-60, -3], 3.6, 'metalS'); for (let i = 0; i < 6; i++) e.barra([-86 + i * 5, -8.4 + i * 1.1], [-87 + i * 5, -1 + i * 1.1], 1.6, 'metalS');
}

/* ---------- gente ---------- */
/* Um adulto de perfil para a esquerda, em centímetros (178) e com y para cima; quem chama põe a
   escala. Roupa e calças são três tintas: a da luz, a do meio e a da sombra. */
function membro(e, [a, b, c], [la, lb, lc], tinta) { e.cor(U(barra(a, b, la, lb)), tinta); e.cor(U(barra(b, c, lb, lc)), tinta); e.cor(U(oval(b[0], b[1], lb / 2, lb / 2, 8)), tinta); e.cor(U(oval(a[0], a[1], la / 2, la / 2, 8)), tinta); }
const mao = (e, [x, y], r = 4.8) => e.cor(U(oval(x, y, r, r * 0.92, 7, 0.4)), 'pele');
export function pessoa(e, { roupa = ['azulL', 'azul', 'fardaS'], calcas = ['madeira', 'madeiraS'], cabelo = 'cabelo', chapeu = false, mochila = false, comprido = false, pose = 'pe', perto = [[7, 138], [11, 112], [2, 90]], longe = [[-9, 136], [-14, 112], [-17, 90]], maos = null } = {}) {
  const [L, M, S] = roupa, [C, D] = calcas, sentado = pose === 'senta';
  const braco = (p, t) => { membro(e, p, [13, 10.5, 8], t); mao(e, p[2]); };
  if (!sentado) {
    if (pose === 'anda') { membro(e, [[5, 88], [14, 50], [27, 14]], [18, 14, 10], D); membro(e, [[-4, 88], [-14, 50], [-17, 9]], [18, 14, 10.5], C); e.cor(U([[18, 6], [24, 17], [33, 13], [36, 4], [31, 0]]), 'cabelo'); e.cor(U([[-32, 0], [-31, 6], [-22, 11], [-11, 11], [-10, 0]]), 'cabelo'); }
    else { membro(e, [[6, 88], [8, 48], [10, 9]], [18, 14, 11], D); membro(e, [[-5, 88], [-7, 48], [-7, 9]], [18, 14, 11], C); e.cor(U([[1, 0], [2, 6], [6, 11], [16, 11], [17, 0]]), 'cabelo'); e.cor(U([[-20, 0], [-19, 6], [-12, 11], [-1, 11], [0, 0]]), 'cabelo'); }
  }
  e.em(0, sentado ? 40 : 0, {}, () => {
    if (longe) braco(longe, S);
    if (mochila) { e.cor(U([[10, 146], [26, 144], [33, 132], [32, 100], [25, 92], [11, 92]]), 'mochila'); e.cor(U([[21, 145], [26, 144], [33, 132], [32, 100], [25, 92], [20, 92], [25, 112]]), 'mochilaS'); e.cor(U([[14, 116], [30, 116], [30, 104], [14, 104]]), 'mochilaS'); }
    e.cor(U([[-6, 148], [-15, 137], [-17.5, 122], [-15.6, 104], [-15, 82], [16, 82], [16.6, 104], [18.6, 124], [15.6, 140], [6, 149]]), M); e.cor(U([[-6, 148], [-15, 137], [-17.5, 122], [-15.6, 104], [-15, 82], [-8, 82], [-9, 106], [-10.6, 122], [-7, 137]]), L); e.cor(U([[6, 149], [15.6, 140], [18.6, 124], [16.6, 104], [16, 82], [8, 82], [10, 106], [11.4, 124], [7.6, 140]]), S);
    e.cor(U([[-4.6, 152], [-5.2, 145], [7, 145], [6.4, 156]]), 'peleS');
    e.cor(U([[-8.6, 171], [-9.7, 165.6], [-9.2, 163.4], [-13, 159], [-10.3, 157.5], [-10.9, 155.6], [-10, 153.6], [-9.5, 152], [-9.7, 149.8], [-5.6, 148.6], [1.6, 152], [3.6, 157], [4.2, 171]]), 'pele'); e.cor(U([[-5.6, 148.6], [1.6, 152], [3.6, 157], [3.8, 163], [0.6, 160], [-1.6, 154]]), 'peleS'); e.cor(U([[-8.4, 163], [-5.6, 163.6], [-5.8, 162]]), 'cabelo');
    e.cor(U(comprido ? [[-9.2, 167], [-9.6, 173], [-4.6, 178], [4, 178], [10.4, 173], [13, 162], [12.6, 146], [8, 142], [5, 150], [4.4, 160], [1.6, 166], [-4.6, 169.4]] : [[-9.2, 167], [-9.8, 173], [-4.6, 177.6], [4, 177.4], [9.6, 172.4], [9.8, 161], [7.8, 156], [4.8, 154.4], [4.2, 160], [1.6, 166], [-4.6, 169.4]]), cabelo); e.cor(U(oval(3.3, 160.4, 1.8, 2.8, 8)), 'peleS');
    if (chapeu) { e.cor(U([[-22, 169.6], [-10, 171.6], [10, 171], [21, 167], [19, 165.4], [8, 168], [-10, 168.4], [-21, 166.6]]), 'chapeuS'); e.cor(U([[-10.4, 170.6], [-8.6, 180], [-2, 183], [6, 182], [10, 176], [10.6, 170]]), 'chapeu'); e.cor(U([[-10.4, 170.6], [-9.8, 174.4], [10.4, 173.6], [10.6, 170]]), 'mochilaS'); }
    if (mochila) e.cor(U([[-8, 146], [-3.6, 148.6], [1, 120], [12, 104], [9, 101], [-4, 118]]), 'mochilaS');
    maos?.(e, U);
    if (perto) { braco(perto, M); const [a, b] = perto; e.cor(U(barra([a[0] - 4.4, a[1] + 1], [b[0] - 3.8, b[1] + 1], 3, 2.4)), L); }
  });
  // sentado: a coxa vai em frente e a perna desce até ao chão
  if (sentado) { membro(e, [[6, 46], [-26, 47], [-28, 8]], [18, 14, 10], D); membro(e, [[4, 43], [-30, 43], [-35, 8]], [18, 14, 10.5], C); e.cor(U([[-50, 0], [-49, 6], [-41, 11], [-30, 11], [-29, 0]]), 'cabelo'); }
}
const G = 0.57;   // de centímetros para a escala das cenas
export const sentada = (e, roupa, outros = {}) => e.em(0, 0, { escala: G * 0.96 }, () => pessoa(e, { pose: 'senta', roupa, longe: null, perto: [[6, 138], [2, 112], [-22, 106]], ...outros }));
export const comCaneca = (e, roupa) => e.em(0, 0, { escala: G }, () => pessoa(e, { roupa, perto: [[7, 138], [10, 113], [-12, 121]], maos: (f, W) => { f.cor(W([[-21, 129], [-11, 129], [-12, 117], [-20, 117]]), 'creme'); f.cor(W([[-14, 129], [-11, 129], [-12, 117], [-14, 117]]), 'panoS'); } }));
export const caminhante = e => e.em(0, 0, { escala: G }, () => pessoa(e, { roupa: ['tecido', 'tecido', 'mochila'], calcas: ['fardaL', 'farda'], chapeu: true, mochila: true, pose: 'anda', longe: [[-9, 136], [-19, 114], [-28, 98]], perto: [[7, 138], [9, 112], [-9, 104]], maos: (f, W) => { f.cor(W([[-16, 118], [-7, 118], [-6, 96], [-17, 96]]), 'sinal'); f.cor(W([[-16, 118], [-13, 118], [-13.6, 96], [-17, 96]]), 'aguaL'); f.cor(W([[-14.6, 123], [-8.6, 123], [-8.6, 118], [-14.6, 118]]), 'pano'); } }));
export const fumador = e => {
  e.em(0, 0, { escala: G }, () => pessoa(e, { roupa: ['serraL', 'urze', 'urzeS'], calcas: ['azul', 'fardaS'], mochila: true, perto: [[7, 138], [2, 112], [-14, 146]] }));
  e.barra([-9.6, -86.6], [-17.4, -87.6], 1.9, 'creme'); e.grupo('brilho', () => e.oval(-18.4, -87.8, 1.9, 1.9, 'fogo2', 7)); e.grupo('fumo', () => fio(e, -18, -90, 20, 3.4, { s: 2, cai: -5 }));
};
