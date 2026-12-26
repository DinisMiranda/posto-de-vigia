/* O recorte. No cartaz não há linhas: há formas lisas, cortadas à faca, postas umas por cima das
   outras. Aqui está a geometria (entram pontos, saem pontos) e o estojo, que grava cada forma com
   o nome da sua tinta. Gravado uma vez, o desenho imprime-se em qualquer luz, em canvas ou em SVG.
   Com a mesma semente, os cortes saem sempre iguais. */

export function aleatorio(semente) {
  return () => {
    semente |= 0; semente = semente + 0x6D2B79F5 | 0;
    let t = Math.imul(semente ^ semente >>> 15, 1 | semente);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// ruído suave a uma dimensão, entre -1 e 1
export function ruido(semente) {
  const r = aleatorio(semente), tab = Array.from({ length: 256 }, () => r() * 2 - 1);
  const um = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return tab[i & 255] * (1 - u) + tab[(i + 1) & 255] * u; };
  return x => (um(x) + 0.5 * um(x * 2.03 + 17.3) + 0.25 * um(x * 4.11 + 41.7)) / 1.75;
}

export const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
export const entre = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, v) => { const t = limitar((v - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- pontos ---------- */
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// curva que passa por todos os pontos (Catmull-Rom)
export function curva(pts, { fechada = false, por = 8 } = {}) {
  const n = pts.length;
  if (n < 3) return pts.map(p => [...p]);
  const em = i => (fechada ? pts[(i + n) % n] : pts[limitar(i, 0, n - 1)]), saida = [];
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
// um caminho com horas: recebe pontos [hora, x, y] e devolve o sítio a cada hora. Depois da última, fica no fim
export function percurso(pontos, por = 8) {
  const c = curva(pontos.map(([, x, y]) => [x, y]), { por });
  return h => {
    const n = pontos.findIndex(([q]) => q > h), i = n < 0 ? pontos.length - 1 : Math.max(1, n), [de] = pontos[i - 1], [ate] = pontos[i];
    const u = (i - 1 + limitar((h - de) / (ate - de), 0, 1)) * por, k = Math.min(c.length - 2, Math.floor(u));
    return [0, 1].map(e => entre(c[k][e], c[k + 1][e], u - k));
  };
}

// pontos a distâncias iguais ao longo da linha
export function reamostrar(P, passo) {
  const s = [0];
  for (let i = 1; i < P.length; i++) s.push(s[i - 1] + dist(P[i - 1], P[i]));
  const total = s[s.length - 1];
  if (total < 1e-3) return [P[0]];
  const n = Math.max(2, Math.round(total / passo) + 1), saida = [];
  for (let k = 0, i = 1; k < n; k++) {
    const alvo = total * k / (n - 1);
    while (i < s.length - 1 && s[i] < alvo) i++;
    const t = (alvo - s[i - 1]) / (s[i] - s[i - 1] || 1);
    saida.push([entre(P[i - 1][0], P[i][0], t), entre(P[i - 1][1], P[i][1], t)]);
  }
  return saida;
}

// a faca: troços direitos de comprimento desigual, entre `a` e `b`, à volta de uma forma fechada
export function faca(pts, semente = 1, a = 7, b = 20) {
  const r = aleatorio(semente), q = reamostrar([...pts, pts[0]], 2), saida = [];
  for (let i = 0; i < q.length;) { saida.push([q[i][0] + (r() - 0.5) * 1.2, q[i][1] + (r() - 0.5) * 1.2]); i += Math.max(1, Math.round((a + r() * (b - a)) / 2)); }
  return saida;
}
// o mesmo ao longo de uma linha aberta, que começa e acaba onde se mandou
export function facaAberta(pts, semente = 1, a = 7, b = 20) {
  const r = aleatorio(semente), q = reamostrar(pts, 2), saida = [q[0]];
  for (let i = 0; i < q.length - 1;) { i += Math.max(1, Math.round((a + r() * (b - a)) / 2)); saida.push(q[Math.min(i, q.length - 1)]); }
  return saida;
}

export const oval = (cx, cy, rx, ry = rx, n = 24, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
export const caixa = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// uma ripa: de um ponto a outro, com a largura de cada ponta
export function barra([x0, y0], [x1, y1], g, g1 = g) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
  return [[x0 + nx * g / 2, y0 + ny * g / 2], [x1 + nx * g1 / 2, y1 + ny * g1 / 2], [x1 - nx * g1 / 2, y1 - ny * g1 / 2], [x0 - nx * g / 2, y0 - ny * g / 2]];
}
// uma fita ao longo de uma linha; a largura pode mudar com o caminho andado (0 a 1)
export function fita(pts, largura) {
  const w = typeof largura === 'function' ? largura : () => largura, n = pts.length, esq = [], dir = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = dist(a, b) || 1, m = w(i / (n - 1)) / 2;
    const nx = -(b[1] - a[1]) / l * m, ny = (b[0] - a[0]) / l * m;
    esq.push([pts[i][0] + nx, pts[i][1] + ny]); dir.push([pts[i][0] - nx, pts[i][1] - ny]);
  }
  return [...esq, ...dir.reverse()];
}
// a forma mais justa à volta de uns pontos (invólucro convexo)
export function volta(pts) {
  const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), lado = L => { const h = []; for (const p of L) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...lado(P), ...lado(P.reverse())];
}

/* ---------- o estojo ---------- */
const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s; };

/* Grava formas. Todas rodam para o mesmo lado: assim as da mesma tinta que se seguem juntam-se
   num só caminho sem abrirem buracos umas nas outras. */
export function estojo(semente = 1) {
  const pecas = [];
  let M = [1, 0, 0, 1, 0, 0], classe, s = semente * 1000;
  const e = {
    pecas,
    nova: () => ++s,
    cor(pts, tinta) {
      if (pts.length < 3) return;
      const q = pts.map(([x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]), u = pecas[pecas.length - 1];
      if (area(q) < 0) q.reverse();
      if (u && u.tinta === tinta && u.classe === classe) u.formas.push(q); else pecas.push({ tinta, classe, formas: [q] });
    },
    faca: (pts, tinta, a, b) => e.cor(faca(pts, ++s, a, b), tinta),
    oval: (cx, cy, rx, ry, tinta, n = 18, a0 = 0) => e.cor(oval(cx, cy, rx, ry, n, a0), tinta),
    caixa: (x0, y0, x1, y1, tinta) => e.cor(caixa(x0, y0, x1, y1), tinta),
    barra: (a, b, g, tinta, g1) => e.cor(barra(a, b, g, g1), tinta),
    fita: (pts, largura, tinta) => e.cor(fita(pts, largura), tinta),
    em(x, y, { escala = 1, rodar = 0, espelhar = false } = {}, f) {
      const antes = M, r = rodar * Math.PI / 180, c = Math.cos(r) * escala, d = Math.sin(r) * escala, h = espelhar ? -1 : 1;
      const N = [c * h, d * h, -d, c, x, y];
      M = [antes[0] * N[0] + antes[2] * N[1], antes[1] * N[0] + antes[3] * N[1], antes[0] * N[2] + antes[2] * N[3], antes[1] * N[2] + antes[3] * N[3], antes[0] * x + antes[2] * y + antes[4], antes[1] * x + antes[3] * y + antes[5]];
      f(e); M = antes;
    },
    // o que se desenhar lá dentro leva esta classe (só em SVG)
    grupo(nome, f) { const antes = classe; classe = nome; f(e); classe = antes; },
  };
  return e;
}

/* ---------- imprimir ---------- */
// para canvas: um caminho por tinta, pronto a encher em qualquer paleta
export function gravar(receita, semente = 1) {
  const e = estojo(semente); receita(e);
  return e.pecas.map(({ tinta, formas }) => {
    const p = new Path2D();
    for (const f of formas) { p.moveTo(f[0][0], f[0][1]); for (let i = 1; i < f.length; i++) p.lineTo(f[i][0], f[i][1]); p.closePath(); }
    return { tinta, p };
  });
}
export function imprimir(ctx, gravado, paleta) {
  for (const { tinta, p } of gravado) { ctx.fillStyle = paleta[tinta] ?? tinta; ctx.fill(p); }
}
// para SVG: uma lista de peças prontas para <Recorte :pecas="…" />
const n1 = v => Math.round(v * 10) / 10;
export const emD = (...formas) => formas.map(f => `M${f.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`).join('');
export function desenho(receita, paleta, semente = 1) {
  const e = estojo(semente); receita(e);
  return e.pecas.map(({ tinta, classe, formas }) => ({ d: emD(...formas), cor: paleta[tinta] ?? tinta, classe }));
}
