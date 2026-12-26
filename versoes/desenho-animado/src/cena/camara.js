/* A câmara: onde está a torre no ecrã em cada momento da história, e a aproximação final à janela.
   Os momentos dizem-se em ecrã (x da torre, y do chão, ampliação); daí sai o que cada plano mostra. */
import { TORRE } from './torre.js';

export const TORRE_X = 985, CHAO = 748;
// o ponto da parede acesa, ao lado do vigia, por onde se entra
export const ALVO = { x: TORRE_X + 43, y: CHAO + TORRE.peitoril - 70 };

const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const entre = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { const t = limitar((v - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };

export function enquadrar(W, H, { reduzir = false } = {}) {
  const retrato = W / H < 1.05;
  let s0, M, ancora, zFim;
  if (!retrato) {
    // num telemóvel deitado, a torre encolhe e chega-se à direita, para caber entre as peças do painel
    const baixo = H < 480;
    s0 = H / 900 * (baixo ? 0.86 : 1);
    const largo = W / s0, tx = baixo ? W * 0.735 : largo >= 1440 ? W / 2 + 265 * s0 : W * 0.684, gy = H - (900 - CHAO) * s0;
    M = [
      { p: 0, l: 1, tx, gy }, { p: 0.1, l: 1, tx, gy },
      { p: 0.5, l: 1, tx: tx - 26 * s0, gy: gy + 4 * s0 }, { p: 0.558, l: 1, tx: tx - 26 * s0, gy: gy + 4 * s0 },
      // chega-se um pouco à clareira, onde a fogueira ficou mal apagada
      { p: 0.606, l: 1.3, tx: W * 0.36 + 752 * s0, gy: H * 0.62 + 205 * s0 }, { p: 0.64, l: 1.3, tx: W * 0.36 + 752 * s0, gy: H * 0.62 + 205 * s0 },
      // a torre desce um pouco, para a manga não ficar atrás do relógio
      { p: 0.7, l: 1, tx: tx + 150 * s0, gy: gy + 44 * s0 }, { p: 0.79, l: 1, tx: tx + 150 * s0, gy: gy + 44 * s0 },
      { p: 0.86, l: 1, tx, gy },
    ];
    ancora = [W * 0.665, H * 0.41]; zFim = 5.6;
  } else {
    s0 = Math.min(W / 554, H * 0.6 / 720);
    const alto = H * 0.86, meio = W * 0.5 + 30 * s0;
    // `dx` chega o vale à torre: num ecrã estreito, a clareira tem de caber ao lado dela
    M = [
      { p: 0, l: 1, tx: meio, gy: alto, dx: 330 }, { p: 0.05, l: 1, tx: meio, gy: alto, dx: 330 },
      { p: 0.15, l: 0.88, tx: W * 0.64, gy: H * 0.612, dx: 330 }, { p: 0.33, l: 0.88, tx: W * 0.69, gy: H * 0.612, dx: 330 },
      { p: 0.4, l: 0.88, tx: W * 0.52, gy: H * 0.63, dx: 330 }, { p: 0.555, l: 0.88, tx: W * 0.52, gy: H * 0.63, dx: 330 },
      { p: 0.606, l: 1, tx: W * 0.84, gy: H * 0.66, dx: 410 }, { p: 0.64, l: 1, tx: W * 0.84, gy: H * 0.66, dx: 410 },
      { p: 0.7, l: 0.74, tx: W * 0.745, gy: H * 0.615, dx: 236 }, { p: 0.79, l: 0.74, tx: W * 0.745, gy: H * 0.615, dx: 236 },
      { p: 0.86, l: 0.88, tx: W * 0.55, gy: H * 0.63, dx: 236 },
    ];
    ancora = [W * 0.8, H * 0.27]; zFim = 5;
  }
  // com «reduzir movimento» não há viagens: cada momento é um corte
  const momento = p => {
    let i = M.findIndex(m => m.p > p); if (i < 0) i = M.length;
    const a = M[Math.max(0, i - 1)], b = M[Math.min(M.length - 1, i)], t = reduzir ? 0 : suave(a.p, b.p, p);
    return { l: Math.exp(entre(Math.log(a.l), Math.log(b.l), t)), tx: entre(a.tx, b.tx, t), gy: entre(a.gy, b.gy, t), dx: retrato ? entre(a.dx, b.dx, t) : 0 };
  };
  const base = momento(0), c0 = { x: TORRE_X - (base.tx - W / 2) / s0 };

  function camara(p) {
    const m = momento(p), s = s0 * m.l;
    let x = TORRE_X - (m.tx - W / 2) / s, y = CHAO - (m.gy - H / 2) / s;
    const nivel = y;
    // aproximação: cresce devagar e depois depressa, sempre com o alvo a caminho da âncora
    const e = reduzir ? (p > 0.84 ? 0.72 : 0) : limitar((p - 0.815) / 0.14, 0, 1.3), z = Math.exp(Math.log(zFim) * e ** 2.1);
    if (e > 0) {
      const ax = (ALVO.x - x) * s + W / 2, ay = (ALVO.y - y) * s + H / 2, q = suave(0, 0.86, e);
      x = ALVO.x - (entre(ax, ancora[0], q) - W / 2) / (s * z); y = ALVO.y - (entre(ay, ancora[1], q) - H / 2) / (s * z);
    }
    return { x, y, nivel, dx: m.dx, l: m.l, z, s: s * z };
  }
  // onde fica cada plano: k = 0 é o céu, k = 1 é a torre, mais do que isso é o primeiro plano.
  // Para os lados há paralaxe; para cima e para baixo a câmara só inclina, e tudo anda junto.
  // Ao chegar à torre, o que está longe cresce pouco e o que está perto depressa passa por nós.
  function transformar(c, k, solto = false) {
    const s = s0 * c.l / Math.max(0.06, 1 - (1 - 1 / c.z) * k), x = c0.x + (c.x - c0.x) * k, y = c.nivel + (c.y - c.nivel) * k;
    return [W / 2 + ((solto ? c.dx : 0) - x) * s, H / 2 - y * s, s];
  }
  // o retângulo do mundo que cada plano chega a mostrar, até a torre passar a ser desenhada de novo
  function vista(k, solto, ate = 0.87) {
    const v = [1e9, 1e9, -1e9, -1e9];
    for (let p = 0; p <= ate; p += 0.01) { const [x, y, s] = transformar(camara(p), k, solto); v[0] = Math.min(v[0], -x / s); v[1] = Math.min(v[1], -y / s); v[2] = Math.max(v[2], (W - x) / s); v[3] = Math.max(v[3], (H - y) / s); }
    return v;
  }
  return { retrato, s0, camara, transformar, vista };
}
export { limitar, entre, suave };
