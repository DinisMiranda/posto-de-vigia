/* A paisagem, plano a plano: a Serra da Estrela ao longe com as duas cúpulas da Torre e o bico do
   Cântaro Magro, os montes, o vale com os sítios de que o diário fala, e a colina do posto.
   Tudo em recorte, sem uma linha. Medidas do mundo: 1440 x 900. */
import { aleatorio, ruido, limitar, entre, curva, faca, facaAberta, oval, reamostrar } from '../desenho/recorte.js';
import { copa, erva, penedo, giesta, pinheiroGrande } from '../desenho/natureza.js';

export const ESQ = -700, DIR = 2150, FUNDO = 1500;

// a linha do horizonte de um monte: pontos à mão e irregularidade de rocha
export function crista(pontos, amp, escala, semente) {
  const r = ruido(semente), q = ruido(semente + 50), s = [];
  for (let x = pontos[0][0]; x <= pontos.at(-1)[0] + 0.1; x += 4) {
    let i = 0; while (i < pontos.length - 2 && pontos[i + 1][0] < x) i++;
    const [a, b] = [pontos[i], pontos[i + 1]]; let t = limitar((x - a[0]) / (b[0] - a[0]), 0, 1); t = t * t * (3 - 2 * t);
    s.push([x, entre(a[1], b[1], t) + r(x / escala) * amp + q(x / (escala * 0.27)) * amp * 0.35]);
  }
  return s;
}
export const alturaEm = P => x => { const i = limitar((x - P[0][0]) / 4, 0, P.length - 1.001), k = Math.floor(i); return entre(P[k][1], P[k + 1][1], i - k); };
export const cheio = (P, y = FUNDO) => [...P, [P.at(-1)[0], y], [P[0][0], y]];

const SERRA = crista([[ESQ, 462], [-560, 440], [-430, 452], [-300, 424], [-160, 440], [-20, 446], [70, 430], [180, 404], [286, 384], [352, 360], [392, 316], [414, 296], [438, 304], [456, 348], [500, 352], [566, 326], [640, 302], [730, 294], [822, 306], [930, 336], [1060, 366], [1200, 384], [1330, 412], [1460, 430], [1600, 410], [1740, 436], [1900, 418], [DIR, 452]], 6, 46, 5);
const MONTES = crista([[ESQ, 496], [-520, 470], [-350, 490], [-180, 468], [-20, 486], [110, 462], [250, 474], [400, 500], [580, 488], [750, 468], [900, 486], [1080, 508], [1240, 474], [1460, 452], [1640, 470], [1820, 450], [DIR, 480]], 7, 80, 11);
const VALE = crista([[ESQ, 560], [-400, 550], [-20, 556], [200, 566], [420, 574], [640, 562], [860, 552], [1100, 566], [1300, 548], [1460, 538], [1700, 552], [DIR, 546]], 4, 120, 21);
const COLINA = crista([[ESQ, 806], [-400, 784], [-200, 766], [-20, 752], [150, 738], [340, 722], [560, 708], [760, 696], [900, 689], [1130, 687], [1300, 700], [1460, 726], [1700, 764], [DIR, 806]], 2.6, 90, 31);
export const alturaColina = alturaEm(COLINA);
export const CLAREIRA = [330, 622], FOGUEIRA = [326, 632], CAMPISMO = [650, 630];

/* Encostas: do cume descem dobras de sombra, finas em cima, largas a meio, em ponta no fim.
   Cada dobra: [x, largura, para onde deriva]. */
export function encosta(e, P, base, dobras, [luz, sombra, dobra], semente) {
  const al = alturaEm(P), r = aleatorio(semente);
  e.cor(cheio(facaAberta(P, semente, 6, 22), base + 60), luz);
  const S = dobras.map(([x0, larg, deriva]) => {
    const n = ruido(semente + x0), m = ruido(semente + x0 + 7), y0 = al(x0), esq = [], dir = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, y = entre(y0, base, t), c = x0 + (y - y0) * deriva + n(y / 17) * 9 * Math.min(1, t * 4) + n(y / 6) * 3.4;
      const w = larg * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94) ** 0.62) * (1 + m(y / 13) * 0.42) * (0.8 + r() * 0.1);
      esq.push([c, y]); dir.push([Math.max(c + 1, c + w), Math.max(y, al(c + w) + 1)]);
    }
    return { esq, forma: [...esq, ...dir.reverse()] };
  });
  S.forEach(({ forma }, i) => e.cor(faca(forma, semente + i, 9, 26), sombra));
  S.forEach(({ esq }, i) => { const n = 6 + (i % 4) * 3, w = dobras[i][1]; e.cor(faca([...esq.slice(1, n + 6), ...esq.slice(1, n + 6).reverse().map(([a, b], k) => [a + w * 0.42 * Math.sin(Math.PI * k / (n + 5)), b + 4])], semente + i + 40, 7, 18), dobra); });
}

export function serra(e) {
  encosta(e, SERRA, 526, [
    [-660, 90, 0.3], [-540, 70, 0.3], [-430, 110, 0.35], [-290, 90, 0.4], [-170, 70, 0.3], [-60, 84, 0.3],
    [70, 50, 0.3], [180, 78, 0.34], [262, 34, 0.2], [352, 34, -0.3], [414, 92, 0.42], [500, 36, 0.1], [566, 58, 0.34], [640, 92, 0.3], [740, 84, 0.36], [822, 98, 0.3], [960, 74, 0.4], [1056, 88, 0.32], [1150, 44, 0.2], [1290, 90, 0.3],
    [1420, 60, 0.3], [1590, 110, 0.4], [1720, 70, 0.3], [1890, 120, 0.35], [2020, 80, 0.3]], ['serraL', 'serraS', 'serraF'], 12);
  // as cúpulas do radar, no ponto mais alto
  for (const [a, b, t] of [[664, 300, 13], [700, 297, 11]]) {
    e.caixa(a - t * 0.7, b - 5, a + t * 0.7, b + 8, 'serraS'); e.cor(faca(oval(a, b - t * 0.8, t, t, 20), 2, 3, 6), 'cupula');
    e.cor([[a + t * 0.2, b - t * 1.75], [a + t, b - t * 0.9], [a + t * 0.7, b - t * 0.1], [a + t * 0.1, b]], 'cupulaS');
  }
}

// a estrada que sobe a serra em curvas de gancho; o carro percorre-a
const ESTRADA = reamostrar(curva([[905, 566], [850, 552], [790, 549], [768, 541], [800, 533], [856, 528], [872, 521], [838, 514], [790, 510], [776, 503], [806, 497], [850, 494], [866, 489], [842, 484], [822, 479]], { por: 8 }), 6);
export const naEstrada = t => { const i = limitar(t, 0, 0.999) * (ESTRADA.length - 1), k = Math.floor(i), [a, b] = ESTRADA[k], [c, d] = ESTRADA[k + 1]; return { x: entre(a, c, i - k), y: entre(b, d, i - k), z: entre(1, 0.6, t), para: Math.sign(c - a) || 1 }; };
export function montes(e) {
  encosta(e, MONTES, 606, [
    [-650, 120, 0.4], [-500, 140, 0.45], [-340, 80, 0.3], [-190, 150, 0.45], [-70, 80, 0.4],
    [10, 60, 0.5], [116, 130, 0.5], [240, 70, 0.3], [330, 90, 0.4], [430, 90, 0.4], [590, 150, 0.5], [690, 60, 0.2], [764, 160, 0.5], [880, 90, 0.4], [1000, 110, 0.4], [1120, 90, 0.3], [1256, 160, 0.5], [1380, 90, 0.3],
    [1500, 130, 0.4], [1640, 150, 0.45], [1810, 160, 0.45], [1960, 90, 0.3], [2060, 100, 0.4]], ['monteL', 'monteS', 'monteF'], 44);
  e.fita(ESTRADA, t => entre(6.5, 2.4, t), 'estrada');
}

/* ---------- o vale ---------- */
const V = alturaEm(VALE);
function fila(e, y, h, passo, s, tintas, salta = () => false) {
  const q = aleatorio(s), n = ruido(s);
  for (let a = ESQ + 10; a < DIR; a += passo * (0.7 + q() * 0.7)) { if (salta(a)) { q(); q(); continue; } copa(e, a, y(a) + q() * 5, h * (0.72 + q() * 0.5) * (1 + n(a / 130) * 0.22), (s + a) | 0, tintas); }
}
export function mesa(e, x, y, z = 1) {
  e.em(x, y, { escala: z }, () => {
    e.cor([[-19, -9], [17, -9], [21, -5], [-21, -5]], 'madeira');
    e.barra([-13, -6], [-17, 4], 2.4, 'madeiraS'); e.barra([11, -6], [15, 4], 2.4, 'madeiraS'); e.barra([-24, -1], [23, -1], 2.6, 'madeiraS');
  });
}
export function tenda(e, x, y, z, frente, lado) {
  e.em(x, y, { escala: z }, () => { e.cor([[-24, 0], [-2, -26], [8, 0]], frente); e.cor([[-2, -26], [22, -23], [32, -1], [8, 0]], lado); e.cor([[-10, 0], [-2, -16], [2, 0]], 'madeiraS'); });
}
export function vale(e) {
  const r = aleatorio(78), [cx, cy] = CLAREIRA;
  e.cor(cheio(facaAberta(VALE, 3, 14, 40), 800), 'valeS');
  fila(e, a => V(a) + 6, 40, 15, 3, { cor: 'mataF', luz: 'mata' });
  fila(e, a => V(a) + 17, 44, 19, 6, { cor: 'mata', luz: 'mataL' });
  e.cor([...facaAberta([[ESQ, 606], [-300, 590], [-20, 600], [180, 588], [420, 592], [700, 584], [900, 594], [1100, 586], [1460, 596], [1800, 588], [DIR, 598]], 6, 20, 60), [DIR, 1000], [ESQ, 1000]], 'vale');
  for (let k = 0; k < 34; k++) { const a = ESQ + r() * (DIR - ESQ), b = 612 + r() * 70, l = 70 + r() * 170; e.cor([[a, b], [a + l * 0.4, b - 4], [a + l, b + 1], [a + l * 0.5, b + 5]], 'valeS'); }
  // a estrada do vale e o trilho que liga a clareira ao campismo
  e.fita(reamostrar(curva([[DIR, 654], [2040, 676], [1690, 668]], { por: 8 }), 14), () => 15, 'estrada');
  e.fita(reamostrar(curva([[1700, 668], [1380, 652], [1180, 662], [1020, 652], [930, 628], [902, 606], [908, 592]], { por: 8 }), 14), t => entre(15, 4, t ** 0.7), 'estrada');
  for (let k = 0; k < 9; k++) { const t = k / 8, a = entre(486, 604, t), b = 632 + Math.sin(t * 5) * 5; e.barra([a, b], [a + 7, b + Math.cos(t * 5) * 1.6], 2.6, 'clareira'); }
  e.cor(faca(oval(cx, cy, 142, 21, 40), 6, 14, 34), 'clareira');
  mesa(e, cx - 66, cy + 1, 1); mesa(e, cx + 62, cy + 5, 1.1); mesa(e, cx + 4, cy - 10, 0.85);
  // a pedra à volta do lume
  for (const [a, b] of [[-9, 1], [-4, 3], [3, 3.4], [9, 1.4], [0, -2]]) e.oval(FOGUEIRA[0] + a, FOGUEIRA[1] + b, 3.2, 2.2, 'rochaS', 6);
  tenda(e, 628, 628, 1, 'telhaL', 'telhaS'); tenda(e, 676, 634, 0.86, 'pano', 'panoS');
}
// as árvores deste lado do vale, que tapam o fumo e as chamas
export function arvoredo(e) {
  const n = ruido(4), [cx] = CLAREIRA;
  fila(e, a => 674 + n(a / 160) * 8, 62, 34, 17, { cor: 'mata', luz: 'mataL' }, a => (a > cx - 190 && a < cx + 235) || (a > 556 && a < 738) || (a > 900 && a < 1240));
}

/* ---------- a colina do posto ---------- */
export function colina(e) {
  const r = aleatorio(79), A = alturaColina, L = DIR - ESQ;
  e.cor(cheio(facaAberta(COLINA, 5, 20, 60)), 'colina');
  for (let k = 0; k < 74; k++) { const a = ESQ - 100 + r() * L, u = r(), b = A(a) + 16 + u * u * 200, l = 60 + r() * 200 * (1 + u), z = 3 + u * 9; e.cor([[a, b], [a + l * 0.3, b - z * 0.5], [a + l, b - z * 0.2 - 4], [a + l * 0.55, b + z * 0.6], [a + l * 0.16, b + z]], k % 3 ? 'colinaS' : 'colinaL'); }
  // para baixo do ecrã mais comum continua a erva, que os telemóveis ao alto mostram
  for (let k = 0; k < 60; k++) { const a = ESQ + r() * L, b = 930 + r() * 560, l = 160 + r() * 300, z = 9 + r() * 16; e.cor([[a, b], [a + l * 0.3, b - z * 0.5], [a + l, b - z * 0.2 - 4], [a + l * 0.55, b + z * 0.6], [a + l * 0.16, b + z]], k % 3 ? 'colinaS' : 'colinaL'); }
  // o caminho que sobe até à torre
  e.cor([...facaAberta(curva([[958, 700], [900, 728], [838, 748], [806, 782], [802, 830], [842, 920], [960, 1040], [1180, 1200], [1360, 1480]]), 7, 16, 40), ...facaAberta(curva([[1720, 1480], [1500, 1220], [1200, 1040], [1040, 920], [936, 842], [912, 796], [936, 760], [986, 728], [1016, 702]]), 8, 16, 40)], 'caminho');
  for (let k = 0; k < 250; k++) {
    const a = ESQ + r() * L, b = A(a) + 12 + r() ** 1.4 * (k > 200 ? 700 : 190), h = 6 + (b - 690) * 0.07;
    if (a > 780 && a < 1040 && b > 716 || b > 900 && a > 800 && a < 1700) continue;
    erva(e, a, b, h, k % 4 ? 'colinaS' : 'colinaL');
  }
}

/* ---------- primeiro plano ---------- */
export function cantoEsq(e) { penedo(e, 76, 886, 1.05, 8); giesta(e, 196, 930, 1.05, 4); giesta(e, 16, 926, 0.9, 6); }
export function cantoDir(e) { penedo(e, 1188, 876, 0.8, 3); giesta(e, 1110, 942, 0.7, 12); }
export const pinheiro = e => pinheiroGrande(e);
