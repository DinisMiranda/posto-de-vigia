/* A caneta do desenho. Tudo o que parece feito à mão no jogo sai daqui: a linha de tinta que
   pousa fina, engrossa e levanta em ponta; a cor pintada um pouco fora da linha; a sombra dura.
   Só geometria: recebe pontos e devolve pontos ou caminhos, sem tocar no ecrã. Com a mesma
   semente, o desenho sai sempre igual. */

// a luz vem de cima, da esquerda: as linhas pesam mais do lado contrário
export const LUZ = [-0.552, -0.834];

export function aleatorio(semente) {
  return () => {
    semente |= 0; semente = semente + 0x6D2B79F5 | 0;
    let t = Math.imul(semente ^ semente >>> 15, 1 | semente);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const suavizar = (a, b, v) => { const t = limitar((v - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };

// ruído suave a uma dimensão, entre -1 e 1: a mão que treme devagar
export function ruido(semente) {
  const r = aleatorio(semente);
  const tab = Array.from({ length: 256 }, () => r() * 2 - 1);
  const um = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return tab[i & 255] * (1 - u) + tab[(i + 1) & 255] * u; };
  return x => (um(x) + 0.5 * um(x * 2.03 + 17.3) + 0.25 * um(x * 4.11 + 41.7)) / 1.75;
}

/* ---------- pontos ---------- */
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// curva que passa por todos os pontos (Catmull-Rom)
export function curva(pts, { fechada = false, por = 10 } = {}) {
  const n = pts.length;
  if (n < 3) return pts.map(p => [...p]);
  const em = i => fechada ? pts[(i + n) % n] : pts[limitar(i, 0, n - 1)];
  const saida = [];
  for (let i = 0; i < (fechada ? n : n - 1); i++) {
    const [a, b, c, d] = [em(i - 1), em(i), em(i + 1), em(i + 2)];
    for (let k = 0; k < por; k++) {
      const t = k / por, t2 = t * t, t3 = t2 * t;
      saida.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3)));
    }
  }
  if (!fechada) saida.push([...pts[n - 1]]);
  return saida;
}

// pontos a distâncias iguais ao longo da linha
export function reamostrar(pts, passo, fechada = false) {
  const P = fechada ? [...pts, pts[0]] : pts;
  const s = [0];
  for (let i = 1; i < P.length; i++) s.push(s[i - 1] + dist(P[i - 1], P[i]));
  const total = s[s.length - 1];
  if (total < 1e-3) return [P[0]];
  const n = Math.max(2, Math.round(total / passo) + 1);
  const saida = [];
  for (let k = 0, i = 1; k < (fechada ? n - 1 : n); k++) {
    const alvo = total * k / (n - 1);
    while (i < s.length - 1 && s[i] < alvo) i++;
    const t = (alvo - s[i - 1]) / (s[i] - s[i - 1] || 1);
    saida.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]);
  }
  return saida;
}

// polígono de arestas direitas, com pontos ao longo das arestas (os cantos ficam onde estão)
export function arestas(pts, passo = 4, fechada = true) {
  const Q = fechada ? [...pts, pts[0]] : pts;
  const saida = [];
  for (let i = 1; i < Q.length; i++) {
    const n = Math.max(1, Math.round(dist(Q[i - 1], Q[i]) / passo));
    for (let k = 0; k < n; k++) saida.push([Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * k / n, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * k / n]);
  }
  if (!fechada) saida.push([...Q[Q.length - 1]]);
  return saida;
}

export function elipse(cx, cy, rx, ry = rx, { rodar = 0, de = 0, ate = 360, n } = {}) {
  const inteira = Math.abs(ate - de) >= 360;
  n ??= Math.max(12, Math.round(Math.abs(ate - de) / 360 * Math.PI * 2 * Math.max(rx, ry) / 4));
  const r = rodar * Math.PI / 180;
  return Array.from({ length: inteira ? n : n + 1 }, (_, i) => {
    const t = (de + (ate - de) * i / n) * Math.PI / 180;
    const x = Math.cos(t) * rx, y = Math.sin(t) * ry;
    return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
  });
}

// retângulo de cantos redondos; r é um raio ou [cima-esq, cima-dir, baixo-dir, baixo-esq]
export function retangulo(x0, y0, x1, y1, r = 8, passo = 4) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  const arco = (cx, cy, raio, de) => raio <= 0 ? [[cx, cy]] : elipse(cx, cy, raio, raio, { de, ate: de + 90, n: Math.max(3, Math.round(raio / 3)) });
  return arestas([...arco(x1 - b, y0 + b, b, -90), ...arco(x1 - c, y1 - c, c, 0), ...arco(x0 + d, y1 - d, d, 90), ...arco(x0 + a, y0 + a, a, 180)], passo);
}

export function colocar(pts, x, y, { escala = 1, rodar = 0, espelhar = false } = {}) {
  const r = rodar * Math.PI / 180, c = Math.cos(r) * escala, s = Math.sin(r) * escala;
  return pts.map(([px, py]) => { const q = espelhar ? -px : px; return [x + q * c - py * s, y + q * s + py * c]; });
}

const areaComSinal = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

function normais(P, fechada) {
  const n = P.length;
  return P.map((_, i) => {
    const a = fechada ? P[(i - 1 + n) % n] : P[Math.max(0, i - 1)], b = fechada ? P[(i + 1) % n] : P[Math.min(n - 1, i + 1)];
    const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
    return [-y / l, x / l];
  });
}

/* ---------- a linha ----------
   Devolve o contorno do traço (um polígono para encher), não a linha central.
   Uma forma fechada é um só traço, cujas pontas se sobrepõem onde a caneta deu a volta,
   e pesa mais do lado contrário à luz. */
export function traco(pts, {
  largura = 6, entrada = 10, saida = 22, tremor = 1, pressao = 0.14, fechada = false,
  suave = fechada ? pts.length < 40 : pts.length > 2, peso = 0.35, sobrepor = 0.04, passo = Math.max(2, largura * 0.45),
  semente = 1, inicio,
} = {}) {
  let P = suave ? curva(pts, { fechada }) : pts;
  P = reamostrar(P, passo, fechada);
  if (P.length < 2) return [];
  const r = aleatorio(semente), mao = ruido(semente + 101), forca = ruido(semente + 211);
  let pesos = null;
  if (fechada) {
    const fora = areaComSinal(P) > 0 ? -1 : 1;
    const N = normais(P, true).map(([x, y]) => 1 + peso * limitar(-(x * LUZ[0] + y * LUZ[1]) * fora, -1, 1));
    const n = P.length, i0 = inicio ?? Math.floor(r() * n), m = Math.round(n * (1 + sobrepor)) + 1;
    const ordem = Array.from({ length: m }, (_, k) => (i0 + k) % n);
    pesos = ordem.map(i => N[i]);
    P = ordem.map(i => P[i]);
  }
  const N = normais(P, false), n = P.length;
  const total = (n - 1) * passo;
  const esq = [], dir = [];
  for (let i = 0; i < n; i++) {
    const s = i * passo;
    const fuga = tremor ? mao(s / 60) * tremor * 1.5 : 0;
    let w = largura * (1 + pressao * forca(s / 45)) * (pesos ? pesos[i] : 1);
    w *= (0.22 + 0.78 * suavizar(0, Math.min(entrada, total / 2), s)) * (0.1 + 0.9 * suavizar(0, Math.min(saida, total / 2), total - s));
    const x = P[i][0] + N[i][0] * fuga, y = P[i][1] + N[i][1] * fuga, m = w / 2;
    esq.push([x + N[i][0] * m, y + N[i][1] * m]);
    dir.push([x - N[i][0] * m, y - N[i][1] * m]);
  }
  return [...esq, ...dir.reverse()];
}

/* ---------- a cor ----------
   Pintada um pouco fora da linha: desviada uns píxeis e com a borda a vaguear, para aqui
   sobrar uma lasca de papel e ali passar por cima da tinta. */
export function pintura(pts, { desvio = 2.4, vaguear = 0.9, passo = 5, semente = 1, suave = pts.length < 40, angulo } = {}) {
  const r = aleatorio(semente + 7), mao = ruido(semente + 307);
  const P = reamostrar(suave ? curva(pts, { fechada: true }) : pts, passo, true);
  const a = angulo ?? r() * Math.PI * 2, N = normais(P, true);
  return P.map(([x, y], i) => [x + Math.cos(a) * desvio + N[i][0] * mao(i * passo / 26) * vaguear, y + Math.sin(a) * desvio + N[i][1] * mao(i * passo / 26) * vaguear]);
}

/* ---------- caminhos ---------- */
const n1 = v => Math.round(v * 10) / 10;
// curva pelos pontos médios: poucos pontos, borda macia
function percorrer(P, mover, curvar) {
  const n = P.length;
  if (n < 3) return;
  const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  mover(meio(P[n - 1], P[0]));
  for (let i = 0; i < n; i++) curvar(P[i], meio(P[i], P[(i + 1) % n]));
}
// para SVG
export function emD(...poligonos) {
  let d = '';
  for (const P of poligonos) {
    percorrer(P, m => { d += `M${n1(m[0])} ${n1(m[1])}`; }, (c, m) => { d += `Q${n1(c[0])} ${n1(c[1])} ${n1(m[0])} ${n1(m[1])}`; });
    if (P.length > 2) d += 'Z';
  }
  return d;
}
// para canvas; juntar vários traços num caminho é seguro, porque todos rodam para o mesmo lado
export function emCaminho(...poligonos) {
  const c = new Path2D();
  for (const P of poligonos) {
    percorrer(P, m => c.moveTo(m[0], m[1]), (k, m) => c.quadraticCurveTo(k[0], k[1], m[0], m[1]));
    c.closePath();
  }
  return c;
}
