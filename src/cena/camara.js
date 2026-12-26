/* A câmara: onde está a torre no ecrã em cada momento da história, e a aproximação final à janela.
   Os momentos dizem-se em ecrã (x da torre, y do chão, ampliação); daí sai o que cada plano mostra. */
import { TORRE_X, CHAO, ALVO } from './torre.js';
import { limitar, entre, suave } from '../desenho/recorte.js';

export function enquadrar(W, H, { reduzir = false } = {}) {
  const retrato = W / H < 1.05, baixo = !retrato && H < 480;
  let s0, M, ancora, zFim;
  if (!retrato) {
    // num telemóvel deitado, a torre encolhe e chega-se à direita, para caber entre as peças do painel
    s0 = H / 900 * (baixo ? 0.9 : 1);
    const largo = W / s0, tx = baixo ? W * 0.72 : largo >= 1440 ? W / 2 + 292 * s0 : W * 0.703, gy = H - (900 - CHAO) * s0;
    // chega-se um pouco à clareira, onde a fogueira ficou mal apagada; o vigia fica à vista, a apontar
    const perto = baixo ? { l: 1.1, tx: W * 0.84, gy: H * 0.8 } : { l: 1.24, tx: Math.min(W / 2 + 625 * s0, W * 0.92), gy: H / 2 + 262 * s0 };
    M = [
      { p: 0, l: 1, tx, gy }, { p: 0.1, l: 1, tx, gy },
      { p: 0.5, l: 1, tx: tx - 26 * s0, gy: gy + 4 * s0 }, { p: 0.558, l: 1, tx: tx - 26 * s0, gy: gy + 4 * s0 },
      { p: 0.606, ...perto }, { p: 0.64, ...perto },
      { p: 0.7, l: 1, tx: tx + 40 * s0, gy }, { p: 0.79, l: 1, tx: tx + 40 * s0, gy },
      { p: 0.86, l: 1, tx, gy },
    ];
    ancora = [W * 0.6, H * 0.45]; zFim = 7.4;
  } else {
    s0 = Math.min(W / 554, H * 0.6 / 720);
    const alto = H * 0.86, meio = W * 0.5 + 30 * s0;
    // `dx` chega o vale à torre: num ecrã estreito, a clareira tem de caber ao lado dela
    M = [
      { p: 0, l: 1, tx: meio, gy: alto, dx: 330 }, { p: 0.05, l: 1, tx: meio, gy: alto, dx: 330 },
      { p: 0.15, l: 0.88, tx: W * 0.64, gy: H * 0.612, dx: 330 }, { p: 0.33, l: 0.88, tx: W * 0.69, gy: H * 0.612, dx: 330 },
      { p: 0.4, l: 0.88, tx: W * 0.6, gy: H * 0.63, dx: 330 }, { p: 0.555, l: 0.88, tx: W * 0.6, gy: H * 0.63, dx: 330 },
      { p: 0.606, l: 1, tx: W * 0.84, gy: H * 0.66, dx: 410 }, { p: 0.64, l: 1, tx: W * 0.84, gy: H * 0.66, dx: 410 },
      { p: 0.7, l: 0.74, tx: W * 0.745, gy: H * 0.615, dx: 236 }, { p: 0.79, l: 0.74, tx: W * 0.745, gy: H * 0.615, dx: 236 },
      { p: 0.86, l: 0.88, tx: W * 0.55, gy: H * 0.63, dx: 236 },
    ];
    ancora = [W * 0.64, H * 0.36]; zFim = 5.4;
  }
  // com «reduzir movimento» não há viagens: cada momento é um corte
  const momento = p => {
    let i = M.findIndex(m => m.p > p); if (i < 0) i = M.length;
    const a = M[Math.max(0, i - 1)], b = M[Math.min(M.length - 1, i)], t = reduzir ? 0 : suave(a.p, b.p, p);
    return { l: Math.exp(entre(Math.log(a.l), Math.log(b.l), t)), tx: entre(a.tx, b.tx, t), gy: entre(a.gy, b.gy, t), dx: retrato ? entre(a.dx, b.dx, t) : 0 };
  };
  const base = momento(0), c0 = { x: TORRE_X - (base.tx - W / 2) / s0, y: CHAO - (base.gy - H / 2) / s0 };
  // quanto a borda deste ecrã, no início, se afasta da do quadro de 1440
  const direita = c0.x + W / 2 / s0 - 1440;
  // num ecrã menos largo o pinheiro chega-se para fora, para não tapar a torre
  const bordas = { esq: c0.x - W / 2 / s0, dir: direita, longe: direita + Math.max(0, 1440 - W / s0) * 0.28 };

  function camara(p) {
    const m = momento(p), s = s0 * m.l;
    let x = TORRE_X - (m.tx - W / 2) / s, y = CHAO - (m.gy - H / 2) / s;
    const nivel = y;
    // aproximação: cresce devagar e depois depressa, sempre com a janela a caminho da âncora
    const e = reduzir ? (p > 0.84 ? 0.72 : 0) : limitar((p - 0.815) / 0.14, 0, 1.3), z = Math.exp(Math.log(zFim) * e ** 2.1);
    if (e > 0) {
      const ax = (ALVO[0] - x) * s + W / 2, ay = (ALVO[1] - y) * s + H / 2, q = suave(0, 0.86, e);
      x = ALVO[0] - (entre(ax, ancora[0], q) - W / 2) / (s * z); y = ALVO[1] - (entre(ay, ancora[1], q) - H / 2) / (s * z);
    }
    return { x, y, nivel, dx: m.dx, l: m.l, z, s: s * z };
  }
  // onde fica cada plano: k = 0 é o céu, k = 1 é a torre, mais do que isso é o primeiro plano.
  // Para os lados há paralaxe; para cima e para baixo a câmara só inclina, e tudo anda junto.
  // Ao chegar à torre, o que está longe cresce pouco e o que está perto depressa passa por nós.
  function transformar(c, k, solto = false, desvio = 0) {
    // ao alto a câmara inclina-se muito: as plantas da frente (k > 1.2) ficam presas à borda de baixo
    const nivel = retrato && k > 1.2 ? c0.y : c.nivel;
    const s = s0 * c.l / Math.max(0.06, 1 - (1 - 1 / c.z) * k), x = c0.x + (c.x - c0.x) * k, y = nivel + (c.y - c.nivel) * k;
    // e, quando ela recua, descem com a borda, para não se lhes ver o pé
    return [W / 2 + ((solto ? c.dx : 0) + desvio - x) * s, H / 2 - y * s + (retrato && k > 1.2 && c.l < 1 ? (1 - c.l) * H / 2 : 0), s];
  }
  // o retângulo do mundo que cada plano chega a mostrar, até à aproximação o deixar para trás
  function vista(k, solto, desvio = 0, ate = 0.9) {
    const v = [1e9, 1e9, -1e9, -1e9];
    for (let p = 0; p <= ate; p += 0.01) { const [x, y, s] = transformar(camara(p), k, solto, desvio); v[0] = Math.min(v[0], -x / s); v[1] = Math.min(v[1], -y / s); v[2] = Math.max(v[2], (W - x) / s); v[3] = Math.max(v[3], (H - y) / s); }
    return v;
  }
  return { retrato, baixo, s0, bordas, camara, transformar, vista };
}
export { TORRE_X, CHAO };
