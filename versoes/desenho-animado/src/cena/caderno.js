/* O caderno: grava um desenho feito com a caneta para o imprimir as vezes que for preciso, em
   várias luzes e com o traço a ferver, sem voltar a calcular a geometria. Os gestos são os do
   estojo (cor, sombra, linha, contorno, brilho, cera, trama, tracejado); as cores são nomes da
   paleta. A cor e a tinta imprimem-se em separado: três luzes e três versões do traço custam
   seis folhas, e não nove. */
import { aleatorio, traco, pintura, emCaminho, elipse } from '../desenho/tinta.js';
import { TINTA, tela, azulejoCera } from '../desenho/pincel.js';

export const VERSOES = 3;

// uma forma de arestas direitas leva esta marca, para a caneta não lhe arredondar os cantos
export const reto = pts => { pts.reto = true; return pts; };
const suaveDe = (pts, o) => o.suave ?? (pts.reto ? false : pts.length < 40);

/* `escala` é o tamanho a que o desenho vai ser visto. Os pontos vão ampliados para a caneta, e a
   espessura cresce muito mais devagar do que o desenho: de perto continua a parecer tinta. */
export function caderno({ semente = 1, escala = 1, peso = escala ** 0.3, desvio = 2.4 } = {}) {
  const ops = [];
  let s = semente * 1000, M = [escala, 0, 0, escala, 0, 0];
  const nova = () => ++s;
  const P = pts => { const q = pts.map(([x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]); if (pts.reto) q.reto = true; return q; };
  const k = peso, d = Math.min(1.6, peso) * desvio;

  const cor = (pts, c, o = {}) => {
    const q = P(pts), p = emCaminho(pintura(q, { desvio: d, semente: nova(), ...o, suave: suaveDe(pts, o) }));
    ops.push({ t: 'cor', p, c });
    return p;
  };
  // a forma menos ela própria chegada à luz: fica um crescente do lado da sombra
  const sombra = (pts, c, dx, dy, recorte, o = {}) => {
    const q = P(pts), suave = suaveDe(pts, o), e = Math.hypot(M[0], M[1]);
    const inteira = recorte ?? emCaminho(pintura(q, { desvio: 0, vaguear: 0, semente: 1, suave }));
    const furo = new Path2D(); furo.rect(-2e4, -2e4, 4e4, 4e4);
    furo.addPath(emCaminho(pintura(q, { desvio: 0, vaguear: 1, semente: nova(), suave })), new DOMMatrix().translate(-dx * e, -dy * e));
    ops.push({ t: 'dentro', p: furo, clip: inteira, c, regra: 'evenodd' });
  };
  const linha = (pts, largura, o = {}) => {
    const q = P(pts), op = { largura: largura * k, ...o, suave: o.suave ?? (pts.reto ? false : undefined), semente: nova() };
    for (const m of ['entrada', 'saida']) if (o[m] != null) op[m] = o[m] * k;
    if (op.suave === undefined) delete op.suave;
    if (o.cor) { ops.push({ t: 'risco', p: emCaminho(traco(q, op)), c: o.cor }); return; }
    const u = ops[ops.length - 1];
    if (u?.t === 'tinta') u.tracos.push([q, op]); else ops.push({ t: 'tinta', tracos: [[q, op]], p: [] });
  };
  const contorno = (pts, largura, o = {}) => linha(pts, largura, { fechada: true, entrada: 18, saida: 26, ...o });
  const brilho = (pts, largura = 6, o = {}) => linha(pts, largura, { cor: 'brilho', entrada: 8, saida: 14, tremor: 0.3, ...o });
  const dentro = (pts, o) => emCaminho(pintura(P(pts), { desvio: 0, vaguear: 2.4, semente: nova(), suave: suaveDe(pts, o) }));
  const cera = (pts, c, pressao = 0.6, o = {}) => ops.push({ t: 'cera', p: dentro(pts, o), clip: o.recorte, c, pressao, angulo: o.angulo ?? -35, alfa: o.alfa ?? 1 });
  const trama = (pts, c, quantidade = 0.2, o = {}) => ops.push({ t: 'trama', p: dentro(pts, o), clip: o.recorte, c, quantidade, celula: o.celula ?? 7.5, alfa: o.alfa ?? 1 });
  // riscos paralelos: sombras de contacto e a barriga do fumo
  const tracejado = (pts, { angulo = -60, espaco = 11, largura = 2.6, ...o } = {}) => {
    const a = angulo * Math.PI / 180, v = [Math.cos(a), Math.sin(a)], q = [-v[1], v[0]], r = aleatorio(nova());
    const xs = pts.map(p => p[0] * q[0] + p[1] * q[1]), us = pts.map(p => p[0] * v[0] + p[1] * v[1]);
    for (let l = Math.min(...xs) + espaco / 2; l < Math.max(...xs); l += espaco * (0.8 + r() * 0.4)) {
      const cruz = [];
      for (let i = 0; i < pts.length; i++) {
        const j = (i + 1) % pts.length;
        if ((xs[i] - l) * (xs[j] - l) < 0) cruz.push(us[i] + (us[j] - us[i]) * (l - xs[i]) / (xs[j] - xs[i]));
      }
      cruz.sort((m, n) => m - n);
      for (let i = 0; i + 1 < cruz.length; i += 2) {
        const u0 = cruz[i] + r() * 4, u1 = cruz[i + 1] - r() * 4;
        if (u1 - u0 > 4) linha([[u0, 0], [(u0 + u1) / 2, r() - 0.5], [u1, 0]].map(([u, w]) => [v[0] * u + q[0] * (l + w), v[1] * u + q[1] * (l + w)]), largura, { entrada: 4, saida: 9, tremor: 0.4, ...o });
      }
    }
  };
  const ponto = (x, y, r = 3, c) => {
    const p = emCaminho(elipse(...P([[x, y]])[0], r * k, r * k * 0.94, { n: 10 }));
    ops.push(c ? { t: 'risco', p, c } : { t: 'pinta', p });
  };
  // cor, até duas sombras [cor, dx, dy] e o contorno, por esta ordem
  const forma = (pts, c, { sombras = [], largura = 7, ...o } = {}) => {
    const p = cor(pts, c, o);
    for (const [cs, dx, dy] of sombras) sombra(pts, cs, dx, dy, p, o);
    if (largura) contorno(pts, largura, o);
    return p;
  };
  // desenha noutro sítio, noutro tamanho ou virado, sem mudar a espessura do traço
  const em = (x, y, { escala: z = 1, rodar = 0, espelhar = false, achatar = 1 } = {}, f) => {
    const antes = M, a = rodar * Math.PI / 180, c = Math.cos(a) * z, n = Math.sin(a) * z, h = espelhar ? -1 : 1;
    const N = [c * h, n * h, -n * achatar, c * achatar, x, y];
    M = [M[0] * N[0] + M[2] * N[1], M[1] * N[0] + M[3] * N[1], M[0] * N[2] + M[2] * N[3], M[1] * N[2] + M[3] * N[3], M[0] * N[4] + M[2] * N[5] + M[4], M[1] * N[4] + M[3] * N[5] + M[5]];
    f(); M = antes;
  };
  const recortar = (pts, f) => { ops.push({ t: 'abre', p: emCaminho(pintura(P(pts), { desvio: 0, vaguear: 0, semente: 1, suave: suaveDe(pts, {}) })) }); f(); ops.push({ t: 'fecha' }); };
  // o tamanho a que se está a desenhar: de perto, há pormenores que valem a pena
  const tamanho = () => Math.hypot(M[0], M[1]);
  return { ops, escala, cor, sombra, linha, contorno, brilho, cera, trama, tracejado, ponto, forma, em, recortar, tamanho, nova };
}

// calcula já os traços de uma versão, para não ser preciso a meio do scroll
export const aquecer = ({ ops }, v = 0) => { for (const o of ops) if (o.t === 'tinta') caminhoTinta(o, v); };
const caminhoTinta = (o, v) => (o.p[v] ??= emCaminho(...o.tracos.map(([q, op]) => traco(q, v ? { ...op, semente: op.semente + v * 7919 } : op))));

/* Imprime o que foi gravado. O contexto já vem com a transformação posta; `grao` é quantos píxeis
   do ecrã vale uma unidade do desenho, para a cera e os pontos terem sempre o mesmo tamanho.
   modo: 'tudo', 'cor' (sem tinta) ou 'tinta' (só o traço; cada cor apaga o que tapa). */
export function imprimir(ctx, { ops }, { paleta, versao = 0, modo = 'tudo', grao = 1 } = {}) {
  const hex = c => paleta[c] ?? c, soTinta = modo === 'tinta', comTinta = modo !== 'cor';
  for (const o of ops) {
    if (o.t === 'abre') { ctx.save(); ctx.clip(o.p); continue; }
    if (o.t === 'fecha') { ctx.restore(); continue; }
    if (o.t === 'tinta' || o.t === 'pinta') {
      if (comTinta) { ctx.fillStyle = TINTA; ctx.fill(o.t === 'tinta' ? caminhoTinta(o, versao) : o.p); }
      continue;
    }
    if (soTinta) {
      if (o.t === 'cor') { ctx.globalCompositeOperation = 'destination-out'; ctx.fill(o.p); ctx.globalCompositeOperation = 'source-over'; }
      continue;
    }
    if (o.t === 'cor' || o.t === 'risco') { ctx.fillStyle = hex(o.c); ctx.fill(o.p); continue; }
    ctx.save();
    if (o.clip) ctx.clip(o.clip);
    if (o.t === 'dentro') { ctx.fillStyle = hex(o.c); ctx.fill(o.p, o.regra); }
    else {
      let az, m;
      if (o.t === 'cera') { az = azulejoCera(hex(o.c), o.pressao); m = new DOMMatrix().scale(1 / grao).rotate(o.angulo); }
      else { az = azulejoPontos(hex(o.c), o.quantidade, o.celula); m = new DOMMatrix().scale(1 / (4 * grao)); }
      const p = ctx.createPattern(az, 'repeat'); p.setTransform(m);
      ctx.globalAlpha *= o.alfa; ctx.fillStyle = p; ctx.fill(o.p);
    }
    ctx.restore();
  }
}

const pontos = new Map();
function azulejoPontos(cor, quantidade, celula) {
  const chave = `${cor} ${quantidade} ${celula}`;
  if (!pontos.has(chave)) {
    const k = 4, lado = Math.round(celula * Math.SQRT2 * k), az = tela(lado, lado), x = az.getContext('2d'), raio = celula * k * Math.sqrt(quantidade / Math.PI);
    x.fillStyle = cor;
    for (const [px, py] of [[lado / 2, lado / 2], [0, 0], [lado, 0], [0, lado], [lado, lado]]) { x.beginPath(); x.arc(px, py, raio, 0, 7); x.fill(); }
    pontos.set(chave, az);
  }
  return pontos.get(chave);
}
