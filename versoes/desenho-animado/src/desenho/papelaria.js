/* A papelaria da cabine: o grão do papel, as tábuas da parede e as molduras a tinta das folhas,
   dos botões e das etiquetas. Gera-se uma vez, ao arrancar, e fica em variáveis de CSS na raiz.
   As molduras são imagens em 9 partes (border-image): os cantos ficam como a caneta os fez e os
   lados esticam, por isso servem a folhas de qualquer tamanho. */
import { aleatorio, traco, pintura, elipse, emD } from './tinta.js';
import { azulejoPapel, folhaCera, tela } from './pincel.js';
import { desenho, TINTA } from './svg.js';
import { caixilho, montante, parapeito } from './cabine.js';

const LAPIS = '#4C6E9E';
const n1 = v => Math.round(v * 10) / 10;
const svg = (w, h, corpo, estica) => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'${estica ? " preserveAspectRatio='none'" : ''}>${corpo}</svg>`;
const caminho = (d, cor) => `<path d='${d}' fill='${cor}'/>`;
// dentro de url("…") só é preciso proteger estes sinais; os espaços podem ficar
const emUrl = s => `url("data:image/svg+xml,${s.replace(/[%#<>"]/g, encodeURIComponent)}")`;

/* ---------- molduras ---------- */
// polígono com os cantos arredondados, cada um com o seu raio
function cantosRedondos(cantos, raios, passo = 6) {
  const n = cantos.length, saida = [];
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const pontas = cantos.map((c, i) => {
    const r = raios[i % raios.length], a = cantos[(i - 1 + n) % n], b = cantos[(i + 1) % n];
    return [entre(c, a, r / dist(c, a)), entre(c, b, r / dist(c, b))];
  });
  for (let i = 0; i < n; i++) {
    const [e, s] = pontas[i], c = cantos[i];
    for (let k = 0; k <= 4; k++) { const t = k / 4; saida.push(entre(entre(e, c, t), entre(c, s, t), t)); }
    const prox = pontas[(i + 1) % n][0], m = Math.max(1, Math.round(dist(s, prox) / passo));
    for (let k = 1; k < m; k++) saida.push(entre(s, prox, k / m));
  }
  return saida;
}

/** Uma moldura de `lado` x `lado`, com a folha a `margem` da borda da imagem.
    `sombra` é a faixa dura em baixo e à direita, do lado contrário à luz. */
function moldura({ semente, lado = 240, margem = 14, raios = [5], largura = 4, torto = 2.4, sombra = null, desvio = [5, 6], cor = TINTA, peso = 0.34, lapis = false }) {
  const r = aleatorio(semente), t = () => (r() * 2 - 1) * torto;
  const a = margem, b = lado - margem;
  const cantos = [[a + t(), a + t()], [b + t(), a + t()], [b + t(), b + t()], [a + t(), b + t()]];
  let d = '';
  if (sombra) {
    const [, B, C, D] = cantos, [dx, dy] = desvio;
    const faixa = [[B[0] - 1, B[1] + dy + 2], [B[0] + dx, B[1] + dy + 4], [C[0] + dx + 0.6, C[1] - 4], [C[0] + dx - 2, C[1] + dy], [C[0] - 8, C[1] + dy + 0.8], [D[0] + dx + 4, D[1] + dy], [D[0] + dx + 1, D[1] - 1], [C[0] - 3, C[1] - 1]];
    d += caminho(emD(pintura(cantosRedondos(faixa, [1.5], 9), { desvio: 0, vaguear: 0.7, passo: 7, semente, suave: false })), sombra);
  }
  const volta = cantosRedondos(cantos, raios);
  const o = { largura, fechada: true, suave: false, peso, tremor: 0.75, pressao: 0.16, entrada: 14, saida: 26, passo: Math.max(4, largura), semente };
  d += caminho(emD(traco(volta, o)), cor);
  // a lápis passa-se duas vezes, e nunca pelo mesmo sítio
  if (lapis) d += caminho(emD(traco(cantosRedondos(cantos.map(([x, y], i) => [x + [2.4, -2, -2.6, 2][i], y + [-1.6, 2.2, -2, 1.8][i]]), raios), { ...o, largura: largura * 0.7, entrada: 40, saida: 70, semente: semente + 5 })), cor);
  return emUrl(svg(lado, lado, d));
}

/* ---------- parede ---------- */
// tábuas deitadas, com poucas linhas soltas, pregos e nós: um azulejo largo que se repete
const PAREDE = { w: 1440, tabua: 112, filas: 8 };
function tabuas() {
  const { w, tabua, filas } = PAREDE, r = aleatorio(41), h = tabua * filas;
  const clara = '#E3C28D', veio = '#CFA468';
  const pecas = desenho(17, e => {
    const juntas = [];
    for (let i = 0; i < filas; i++) {
      const y = i * tabua + tabua * 0.5;
      // a aresta da tábua: traços compridos com falhas, e por baixo uma lasca de sombra
      let x = 14 + r() * 120;
      while (x < w - 60) {
        const l = Math.min(w - 10 - x, 240 + r() * 460), torto = r() * 2 - 1;
        if (l > 40) {
          const p = [[x, y + torto], [x + l * 0.33, y - 0.8], [x + l * 0.7, y + 1], [x + l, y - torto]];
          e.linha(p.map(([a, b]) => [a + 9, b + 4.4]), 3.4, { cor: clara, entrada: 30, saida: 60, passo: 12, tremor: 0.6 });
          e.linha(p, 2.5, { entrada: 22, saida: 46, passo: 9, tremor: 1.1, pressao: 0.3 });
        }
        x += l + 34 + r() * 190;
      }
      // a junta entre duas tábuas da mesma fila, com dois pregos de cada lado
      const jx = 140 + ((i * 547) % (w - 280)) + r() * 60, y0 = y + 5, y1 = y + tabua - 5;
      juntas.push([jx, y0, y1]);
      e.linha([[jx, y0], [jx + 1.4, (y0 + y1) / 2], [jx - 0.6, y1]], 2.4, { entrada: 6, saida: 14, passo: 7 });
      for (const px of [-15, 16]) for (const py of [0.24, 0.76]) e.ponto(jx + px + r() * 2, y0 + (y1 - y0) * py, 2.1);
      // veios: um ou dois riscos castanhos por tábua
      for (let k = 0; k < 2; k++) {
        const l = 70 + r() * 210, vx = 20 + r() * (w - l - 40), vy = y + 26 + r() * (tabua - 50);
        e.linha([[vx, vy], [vx + l * 0.4, vy + r() * 5 - 2.5], [vx + l, vy + r() * 4 - 2]], 2.2, { cor: veio, entrada: 24, saida: 60, passo: 10 });
      }
    }
    // nós da madeira, com os veios a contorná-los
    for (const [x, i, k] of [[366, 0, 1], [1120, 2, 0.8], [220, 4, 0.9], [842, 5, 1.05], [1290, 6, 0.85]]) {
      const y = (i + 1) * tabua + 2;
      e.cor(elipse(x, y, 15 * k, 9 * k, { rodar: -8 }), '#D9AE72');
      e.linha(elipse(x, y, 15 * k, 9 * k, { rodar: -8 }), 2.2, { fechada: true, passo: 5 });
      e.linha(elipse(x + 1, y + 0.6, 6 * k, 3.4 * k, { rodar: -8, de: 20, ate: 310 }), 1.9, { passo: 3 });
      e.linha([[x - 74 * k, y - 5], [x - 30 * k, y - 11 * k], [x, y - 19 * k], [x + 32 * k, y - 12 * k], [x + 82 * k, y - 6]], 2.1, { cor: veio, entrada: 20, saida: 34 });
      e.linha([[x - 60 * k, y + 8], [x - 26 * k, y + 13 * k], [x + 2, y + 19 * k], [x + 34 * k, y + 13 * k], [x + 66 * k, y + 8]], 2.1, { cor: veio, entrada: 20, saida: 34 });
    }
  });
  return svg(w, h, pecas.map(peca).join(''));
}

/* ---------- grão ---------- */
// o relevo do papel em transparente: escurece e aclara sem mudar a cor média, por isso
// pousa em qualquer superfície sem mix-blend-mode
function graoTransparente(forca = 1) {
  const c = azulejoPapel(0.5), x = c.getContext('2d', { willReadFrequently: true });
  const im = x.getImageData(0, 0, c.width, c.height), v = im.data;
  for (let i = 0; i < v.length; i += 4) {
    const d = (v[i] - 247) * forca, claro = d > 0;
    v[i] = claro ? 255 : 60; v[i + 1] = claro ? 253 : 40; v[i + 2] = claro ? 246 : 26;
    v[i + 3] = Math.min(255, Math.abs(d) * (claro ? 5.4 : 2.7));
  }
  x.putImageData(im, 0, 0);
  return c;
}

const emBlob = c => new Promise(r => { try { c.toBlob(b => r(b && URL.createObjectURL(b))); } catch { r(null); } });

/** Um azulejo de cera que se repete sem costura (512 px, para mostrar a 384). */
const guardada = new Map();
export function cera(cor, pressao) {
  const chave = `${cor}/${pressao}`;
  if (!guardada.has(chave)) guardada.set(chave, emBlob(folhaCera(512, 512, cor, () => pressao, { angulo: 0 })));
  return guardada.get(chave);
}
/** Uma folha de cera com a pressão a mudar de cima para baixo (o céu das janelas). */
export function ceraDeCeu(cor, w, h, de, ate, angulo = -16) {
  const chave = `${cor}/${w}/${h}/${de}/${ate}`;
  if (!guardada.has(chave)) guardada.set(chave, emBlob(folhaCera(w, h, cor, v => de + (ate - de) * v, { angulo, escala: 1.33 })));
  return guardada.get(chave);
}

/* ---------- riscos ---------- */
// linha fina e tracejado para separar coisas dentro das folhas, em vez de «border-bottom»
function riscoFino(semente, cor = TINTA, largura = 2) {
  return emUrl(svg(600, 8, caminho(emD(traco([[2, 4], [150, 3.2], [330, 4.8], [598, 3.8]], { largura, entrada: 20, saida: 70, tremor: 0.5, passo: 12, pressao: 0.3, semente })), cor), true));
}
// sublinhado a lápis vermelho, com a segunda passagem mais leve: é assim que o vigia marca a decisão de março
function lapisVermelho() {
  const t = (pts, largura, semente) => emD(traco(pts, { largura, entrada: 5, saida: 26, tremor: 0.7, passo: 7, semente }));
  return emUrl(svg(240, 12, caminho(t([[2, 5], [70, 3.6], [150, 5.2], [238, 3.4]], 3.6, 5) + t([[14, 9], [90, 7.4], [196, 8.6]], 2.2, 6), '#C2382C'), true));
}
function tracejado(semente, cor = TINTA, largura = 2) {
  const r = aleatorio(semente);
  let d = '', x = 2;
  for (let i = 0; i < 9; i++) { const l = 8 + r() * 4; d += emD(traco([[x, 4 + r() - 0.5], [x + l, 4 + r() - 0.5]], { largura, entrada: 2, saida: 4, tremor: 0, passo: 3, semente: semente + i })); x += 16; }
  return emUrl(svg(144, 8, caminho(d, cor)));
}

// passos ao alto, como o trilho do mapa: ligam as decisões do diário umas às outras
function passosAoAlto(semente) {
  let d = '';
  for (const [y, t] of [[4, 0.5], [26, -0.6], [48, 0.3]]) d += emD(traco([[6 + t, y], [6, y + 6], [6 - t, y + 13]], { largura: 4.4, entrada: 2, saida: 5, tremor: 0.2, passo: 3, semente: semente + y }));
  return emUrl(svg(12, 66, caminho(d, TINTA)));
}

/* ---------- caderno ---------- */
// a argola de arame que passa por dois furos da margem
function argolas() {
  const pecas = desenho(61, e => {
    for (const y of [18, 54]) {
      e.forma(elipse(34, y, 6.4, 5.8), '#D9AE72', { sombras: [['#B67F47', -3, -3]], largura: 2.4, desvio: 0.6 });
    }
    e.linha([[34, 19], [27, 11], [14, 8], [3, 12], [-4, 20]], 4.6, { cor: '#A9A9A6', entrada: 4, saida: 4, tremor: 0.2 });
    e.linha([[34, 19], [27, 10], [14, 6.4], [3, 10], [-4, 18]], 2.4, { entrada: 4, saida: 4, tremor: 0.3 });
    e.linha([[33, 55], [26, 47], [14, 44], [3, 48], [-4, 56]], 4.6, { cor: '#A9A9A6', entrada: 4, saida: 4, tremor: 0.2 });
    e.linha([[33, 55], [26, 46], [14, 42.4], [3, 46], [-4, 54]], 2.4, { entrada: 4, saida: 4, tremor: 0.3 });
  });
  return svg(58, 72, pecas.map(peca).join(''));
}
// um bocado de fita-cola rasgado à mão
function fitaCola() {
  const pecas = desenho(67, e => {
    const p = [[5, 8], [40, 6], [82, 7], [113, 5], [109, 11], [114, 16], [109, 21], [113, 27], [108, 31], [70, 30], [34, 32], [6, 30], [10, 25], [4, 20], [9, 15]];
    e.forma(p, '#F3DF9E', { sombras: [['#E0C678', 0, 6]], largura: 2.4, suave: false, passo: 3 });
    e.linha([[22, 13], [46, 12]], 1.8, { cor: '#D8BC6A' }); e.linha([[66, 23], [92, 22]], 1.8, { cor: '#D8BC6A' });
  });
  return svg(118, 36, pecas.map(peca).join(''));
}
let conta = 0;
const peca = p => {
  if (!p.recorte) return caminho(p.d, p.cor);
  const id = `r${++conta}`;
  return `<clipPath id='${id}'><path d='${p.recorte}'/></clipPath><path d='${p.d}' fill='${p.cor}' fill-rule='evenodd' clip-path='url(#${id})'/>`;
};

let montada = false;
export function montarPapelaria() {
  if (montada || typeof document === 'undefined') return;
  montada = true;
  const raiz = document.documentElement.style, por = (nome, valor) => raiz.setProperty(nome, valor);
  const sombra = '#D9AE72';

  // folhas: quatro mãos diferentes, para dois papéis seguidos nunca serem iguais
  por('--moldura-a', moldura({ semente: 11, raios: [6, 4, 7, 5], sombra }));
  por('--moldura-b', moldura({ semente: 29, raios: [3, 9, 4, 6], sombra, torto: 3 }));
  por('--moldura-c', moldura({ semente: 53, raios: [8, 5, 3, 7], sombra, torto: 2.8 }));
  por('--moldura-grande', moldura({ semente: 71, lado: 280, margem: 16, raios: [6, 8, 5, 7], largura: 6, torto: 3, sombra, desvio: [7, 9] }));
  // o que está pousado noutra folha leva sombra de papel, não de madeira
  por('--moldura-dialogo', moldura({ semente: 59, lado: 280, margem: 14, raios: [7, 5, 8, 6], largura: 5.4, torto: 3 }));
  por('--moldura-solta', moldura({ semente: 37, raios: [6, 8, 5, 7], largura: 3.2, torto: 1.8, sombra: null }));
  por('--moldura-lapis', moldura({ semente: 43, raios: [6, 8, 5, 7], largura: 2.6, torto: 1.6, cor: LAPIS, lapis: true }));
  // botões e etiquetas: cantos mais redondos e fatias mais pequenas
  const curta = { lado: 120, margem: 6, torto: 1.2 };
  por('--moldura-botao', moldura({ ...curta, semente: 83, raios: [12, 14, 11, 13], largura: 3.6 }));
  por('--moldura-botao-2', moldura({ ...curta, semente: 97, raios: [13, 11, 14, 12], largura: 3.6 }));
  por('--moldura-etiqueta', moldura({ ...curta, semente: 101, raios: [6, 8, 7, 5], largura: 2.8 }));
  por('--moldura-etiqueta-lapis', moldura({ ...curta, semente: 103, raios: [6, 8, 7, 5], largura: 2.3, cor: LAPIS, lapis: true }));

  por('--moldura-carimbo', moldura({ ...curta, semente: 107, raios: [7, 9, 8, 6], largura: 3.4, cor: '#2B4A73' }));

  por('--argolas', emUrl(argolas()));
  por('--fita-cola', emUrl(fitaCola()));
  for (const [nome, f] of Object.entries({ caixilho, montante, parapeito })) por(`--${nome}`, emUrl(svg(...f(), true)));
  por('--risco', riscoFino(7));
  por('--risco-largo', emUrl(svg(1200, 12, caminho(emD(traco([[-6, 5], [260, 5.8], [560, 4.6], [900, 6], [1206, 5]], { largura: 6, entrada: 1, saida: 1, tremor: 0.9, passo: 14, semente: 23 })), TINTA), true)));
  por('--tracejado', tracejado(19));
  por('--lapis-vermelho', lapisVermelho());
  por('--passos', passosAoAlto(31));
  por('--tabuas', `url("${URL.createObjectURL(new Blob([tabuas()], { type: 'image/svg+xml' }))}")`);
  por('--tabuas-tamanho', `${PAREDE.w}px ${PAREDE.tabua * PAREDE.filas}px`);
  emBlob(graoTransparente()).then(u => u && por('--grao-papel', `url("${u}")`));
}

export { n1, LAPIS, tela };
