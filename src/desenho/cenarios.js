/* Os cenários dos quatro desafios de encontrar o risco, cada um com a sua hora: a clareira e o
   trilho de manhã, a estrada ao fim da tarde e o campismo à noite. Medidas: 1200 x 700. Aqui está
   só o que não se toca; o resto vem de coisas.js, impresso nas mesmas tintas. */
import { aleatorio, ruido, curva, faca, facaAberta, oval, gravar, imprimir, desenho } from './recorte.js';
import { LUZES } from './tintas.js';
import { copa, penedo, giesta, erva as tufo } from './natureza.js';
import * as C from './coisas.js';
import { RECEITAS } from './marcos.js';
import { crista, alturaEm, encosta } from '../cena/serra.js';
import { CEUS, lua } from '../cena/ceu.js';

const W = 1200, FIM = 716;
/** 0 manhã, 1 fim da tarde, 2 noite */
export const LUZ = { clareira: 0, trilho: 0, estrada: 1, campismo: 2 };
const TINTAS = [0, 1, 2].map(l => ({ ...LUZES[l], ...Object.fromEntries(CEUS[[0, 1, 3][l]].map((c, i) => [`ceu${i}`, c])) }));

/* ---------- peças que se repetem ---------- */
function ceu(e, alturas, w = W, semente = 0) {
  e.caixa(-20, -20, w + 20, 460, 'ceu0');
  alturas.forEach((y, i) => { const n = ruido(i * 9 + 9 + semente); e.cor([...facaAberta(Array.from({ length: Math.ceil(w / 14) + 5 }, (_, j) => [j * 14 - 30, y + n(j / 15) * 15 + n(j / 5 + 9) * 3]), i + 1, 16, 54), [w + 40, 470], [-30, 470]], `ceu${i + 1}`); });
}
const dobras = (passo, s, larga, w = W) => { const q = aleatorio(s), d = []; for (let x = -30; x < w + 20; x += passo * (0.7 + q() * 0.6)) d.push([Math.round(x), larga * (0.6 + q() * 0.7), 0.28 + q() * 0.3]); return d; };
function serra(e, pontos, base, s) { const P = crista(pontos, 5, 46, s); encosta(e, P, base, dobras(86, s + 1, 62), ['serraL', 'serraS', 'serraF'], s + 2); return alturaEm(P); }
function montes(e, pontos, base, s) { encosta(e, crista(pontos, 5, 80, s), base, dobras(118, s + 1, 84), ['monteL', 'monteS', 'monteF'], s + 2); }
function pinhal(e, y, h, passo, s, tintas, w = W) { const q = aleatorio(s), n = ruido(s); for (let x = -10; x < w + 20; x += passo * (0.65 + q() * 0.75)) copa(e, x, y + n(x / 90) * 5 + q() * 3, h * (0.68 + q() * 0.5) * (1 + n(x / 130 + 7) * 0.4), (s + x) | 0, tintas); }
// o chão: uma cor lisa, farripas compridas de luz e de sombra, e tufos de erva; `livre` diz onde não nascem
function chao(e, y0, [cor, sombra, luz], s, livre = () => true) {
  const q = aleatorio(s), n = ruido(s);
  e.cor([...facaAberta(Array.from({ length: 90 }, (_, i) => [i * 14 - 20, y0 + n(i / 11) * 7]), s, 18, 50), [W + 30, FIM], [-30, FIM]], cor);
  for (let i = 0; i < 46; i++) { const x = q() * W - 60, u = q(), y = y0 + 14 + u ** 1.2 * (FIM - y0 - 24), l = 60 + q() * 190 * (0.5 + u), z = 2.4 + u * 7; e.cor([[x, y], [x + l * 0.3, y - z * 0.5], [x + l, y - z * 0.2 - 3], [x + l * 0.55, y + z * 0.6], [x + l * 0.16, y + z]], i % 3 ? sombra : luz); }
  for (let i = 0; i < 170; i++) { const x = q() * W, y = y0 + 12 + q() ** 0.8 * (FIM - y0 - 16); if (livre(x, y)) tufo(e, x, y, 5 + (y - y0) * 0.036, i % 4 ? sombra : luz); }
}
const cantos = e => { giesta(e, 22, 716, 0.6, 4); giesta(e, 1186, 720, 0.56, 6); };

/* ---------- os quatro ---------- */
const CENAS = {
  clareira(e) {
    ceu(e, [252, 286, 320]); e.cor(faca(oval(250, 296, 34, 34, 28), 3, 7, 12), 'sol');
    serra(e, [[-40, 352], [80, 336], [200, 346], [330, 312], [420, 282], [470, 266], [512, 276], [560, 304], [680, 322], [800, 300], [900, 286], [1010, 302], [1120, 322], [1240, 312]], 392, 5);
    montes(e, [[-40, 372], [120, 356], [300, 370], [460, 352], [620, 368], [800, 354], [980, 372], [1240, 354]], 426, 11);
    pinhal(e, 404, 34, 16, 3, { cor: 'mataF', luz: 'mata' }); pinhal(e, 414, 40, 21, 6);
    const c = (x, y) => ((x - 722) / 292) ** 2 + ((y - 508) / 62) ** 2;
    chao(e, 412, ['colina', 'colinaS', 'colinaL'], 7, (x, y) => c(x, y) > 1);
    // a terra batida à volta das mesas, e o caminho que lá chega
    e.cor([...facaAberta(curva([[944, 528], [1040, 556], [1130, 600], [1240, 640]], { por: 8 }), 4, 14, 34), ...facaAberta(curva([[1240, 694], [1110, 640], [1010, 590], [900, 552]], { por: 8 }), 5, 14, 34)], 'clareira');
    e.cor(faca(oval(722, 510, 282, 52, 44), 8, 16, 40), 'sombraC'); e.cor(faca(oval(720, 506, 280, 51, 44), 8, 16, 40), 'clareira');
    penedo(e, 1090, 470, 0.24, 8); penedo(e, 1128, 478, 0.15, 3); cantos(e);
  },
  trilho(e) {
    ceu(e, [250, 282, 312]); e.cor(faca(oval(222, 288, 33, 33, 28), 3, 7, 12), 'sol');
    const s = serra(e, [[-40, 340], [110, 330], [240, 338], [360, 318], [470, 288], [540, 268], [600, 262], [690, 254], [770, 262], [850, 288], [960, 318], [1080, 306], [1240, 330]], 388, 15);
    for (const [x, t] of [[676, 9], [700, 7.6]]) { const y = s(x); e.caixa(x - t * 0.7, y - 4, x + t * 0.7, y + 6, 'serraS'); e.cor(faca(oval(x, y - t * 0.7, t, t, 18), 2, 3, 5), 'cupula'); e.cor([[x + t * 0.2, y - t * 1.65], [x + t, y - t * 0.8], [x + t * 0.7, y], [x + t * 0.1, y]], 'cupulaS'); }
    montes(e, [[-40, 360], [140, 372], [320, 352], [480, 366], [600, 372], [760, 352], [940, 366], [1100, 350], [1240, 364]], 424, 21);
    pinhal(e, 402, 36, 16, 13, { cor: 'mataF', luz: 'mata' }); pinhal(e, 412, 42, 22, 16);
    // o trilho desce em curva e alarga à medida que chega cá abaixo
    const E = curva([[566, 409], [588, 436], [552, 466], [486, 502], [476, 548], [540, 590], [646, 620], [708, 654], [702, 722]], { por: 8 }), D = curva([[590, 409], [634, 436], [606, 472], [560, 506], [556, 538], [634, 566], [780, 596], [890, 644], [902, 722]], { por: 8 });
    const lado = (P, y) => P.reduce((a, p) => (Math.abs(p[1] - y) < Math.abs(a[1] - y) ? p : a))[0];
    chao(e, 410, ['vale', 'valeS', 'secoL'], 9, (x, y) => x < lado(E, y) - 24 || x > lado(D, y) + 10);
    const T = [...facaAberta(E, 4, 14, 32), ...facaAberta([...D].reverse(), 5, 14, 32)];
    e.cor(T.map(([x, y]) => [x + 5, y + 4]), 'valeS'); e.cor(T, 'caminho');
    { const q = aleatorio(6); for (let i = 0; i < 34; i++) { const y = 440 + q() * 256, a = lado(E, y), b = lado(D, y), x = a + (b - a) * (0.12 + q() * 0.7), l = 6 + (y - 400) * 0.07; e.cor([[x, y], [x + l * 0.4, y - l * 0.16], [x + l, y], [x + l * 0.5, y + l * 0.12]], q() > 0.3 ? 'sombraC' : 'rochaS'); } }
    for (const [x, y, k, z] of [[286, 424, 0.3, 8], [336, 430, 0.18, 3], [822, 424, 0.32, 5], [876, 432, 0.2, 9], [1120, 566, 0.34, 8], [62, 552, 0.42, 5], [104, 566, 0.2, 3]]) penedo(e, x, y, k, z);
    cantos(e);
  },
  estrada(e) {
    ceu(e, [254, 284, 314]); e.cor(faca(oval(716, 300, 40, 40, 30), 3, 7, 13), 'sol');
    serra(e, [[-40, 318], [90, 300], [200, 286], [300, 304], [420, 326], [540, 342], [680, 346], [820, 336], [940, 316], [1060, 290], [1140, 280], [1240, 300]], 392, 25);
    montes(e, [[-40, 364], [140, 350], [320, 368], [500, 358], [680, 372], [860, 356], [1040, 370], [1240, 352]], 428, 31);
    pinhal(e, 404, 32, 17, 23, { cor: 'mataF', luz: 'mata' }); pinhal(e, 413, 38, 23, 26);
    const cima = x => 512 - (x + 30) * 0.0413, baixo = x => 602 - (x + 30) * 0.0349, via = (a, b, s) => { const xs = Array.from({ length: 64 }, (_, i) => i * 20 - 30); return [...facaAberta(xs.map(x => [x, a(x)]), s, 40, 90), ...facaAberta(xs.reverse().map(x => [x, b(x)]), s + 1, 40, 90)]; };
    chao(e, 410, ['colina', 'colinaS', 'colinaL'], 17, (x, y) => y < cima(x) - 18 || y > baixo(x) + 26);
    e.cor(via(x => cima(x) - 15, x => baixo(x) + 20, 3), 'berma'); e.cor(via(cima, baixo, 5), 'asfalto'); e.cor(via(x => baixo(x) - 11, baixo, 7), 'asfaltoS');
    for (let x = 4; x < W; x += 76) { const y = cima(x) + (baixo(x) - cima(x)) * 0.6 - 2; e.cor([[x, y], [x + 40, y - 1.5], [x + 40, y + 3], [x, y + 4.5]], 'sinalL'); }
    // os marcos brancos da berma
    for (const x of [66, 206, 660, 1150]) { const y = cima(x) - 8; e.cor([[x - 4, y], [x - 4, y - 26], [x + 4, y - 26], [x + 4, y]], 'pano'); e.cor([[x + 1, y], [x + 1, y - 26], [x + 4, y - 26], [x + 4, y]], 'panoS'); e.cor([[x - 4, y - 20], [x + 4, y - 20], [x + 4, y - 14], [x - 4, y - 14]], 'telhaL'); }
    penedo(e, 120, 470, 0.26, 8); penedo(e, 560, 446, 0.2, 5); giesta(e, 1186, 720, 0.5, 6);
  },
  campismo(e) {
    ceu(e, [128, 214, 292]);
    { const q = aleatorio(12); for (let i = 0; i < 120; i++) { const x = q() * W, y = 60 + q() * 250, t = 1.1 + q() ** 3 * 2.8; if (Math.hypot(x - 1010, y - 158) > 60 && Math.hypot(x - 640, y - 140) > 66) e.cor([[x, y - t], [x + t * 0.8, y], [x, y + t], [x - t * 0.8, y]], 'estrela'); } }
    e.em(1010, 158, { escala: 1.12 }, lua);
    serra(e, [[-40, 330], [90, 312], [210, 322], [330, 296], [430, 262], [486, 236], [524, 244], [570, 282], [690, 308], [800, 286], [900, 270], [1000, 280], [1110, 306], [1240, 296]], 392, 35);
    montes(e, [[-40, 366], [130, 348], [310, 364], [470, 350], [640, 368], [820, 350], [1000, 366], [1240, 350]], 426, 41);
    pinhal(e, 404, 38, 16, 33, { cor: 'mataF', luz: 'mata' }); pinhal(e, 416, 46, 21, 36);
    chao(e, 412, ['colina', 'colinaS', 'colinaL'], 27, (x, y) => ((x - 725) / 440) ** 2 + ((y - 558) / 72) ** 2 > 1);
    e.cor(faca(oval(728, 566, 428, 66, 50), 6, 18, 44), 'colinaS'); e.cor(faca(oval(726, 561, 426, 64, 50), 6, 18, 44), 'clareira');
    // à roda de cada lume, o chão que ele alumia: cor lisa, sem brilho
    for (const [x, y, a, b] of [[230, 596, 128, 27], [530, 604, 84, 17], [822, 524, 92, 13], [1080, 584, 62, 12]]) e.cor(faca(oval(x, y, a, b, 34), x, 12, 30), 'luzChao');
    cantos(e);
  },
};
const gravadas = new Map();
/** Imprime um cenário num canvas de w x h; `topo` é o céu que se corta. */
export function pintarCenario(ctx, w, h, tipo, topo = 0) {
  if (!gravadas.has(tipo)) gravadas.set(tipo, gravar(CENAS[tipo], 90));
  const k = w / W;
  ctx.save(); ctx.scale(k, h / (700 - topo)); ctx.translate(0, -topo); imprimir(ctx, gravadas.get(tipo), TINTAS[LUZ[tipo]]); ctx.restore();
}

/* ---------- o que se põe nas cenas ---------- */
const ROUPA = { '#3F7FA6': ['azulL', 'azul', 'fardaS'], '#C0572B': ['telhaL', 'telhaL', 'telhaS'], '#7FA650': ['fardaL', 'farda', 'fardaS'] };
const PANO = { '#C0572B': ['telhaL', 'telhaS'], '#3F7FA6': ['azulL', 'azul'] };
/* cada um: o desenho e, se fizer sombra no chão, [largura, altura, para o lado, para baixo] dela */
const COISAS = {
  carvalho: [e => C.carvalho(e, 0, 0, 178, 5), [74, 9, 34]], pinheiro: [e => C.pinheiro(e, 0, 0, 190, 3), [52, 7, 30]], eucalipto: [e => C.eucalipto(e, 0, 0, 200, 5), [40, 5, 26]],
  arbusto: [e => C.arbusto(e, 0, 0, 1, 4), [70, 8, 10]], erva: [e => C.erva(e, 0, 0, 1, 4)], mesa: [C.mesa, [98, 8, 12]], banco: [C.banco, [62, 6, 10]],
  fogueira: [C.fogueira], fogocampo: [C.fogoDeCampo], cinzas: [C.cinzas], descartavel: [C.descartavel], fogareiro: [C.fogareiro], bancada: [C.bancada, [66, 6, 10]], grelhador: [C.grelhador, [56, 7, 12]],
  balde: [C.balde, [22, 4, 7]], contentor: [C.contentor, [28, 5, 9]], lanterna: [C.lanternaVoadora], led: [C.lanternaLed], extintor: [C.extintor, [18, 3, 8]],
  placa: [C.placaTrilho, [26, 4, 14]], beata: [e => e.em(0, 0, { escala: 0.8 }, C.beata)], garrafa: [e => e.em(0, 0, { escala: 0.86 }, C.garrafa)], caminhante: [C.caminhante, [28, 4.4, 14]], fumador: [C.fumador, [26, 4.4, 13]],
  carroerva: [C.carroNaErva], carrojanela: [e => e.em(0, -13, {}, C.carroJanela), [112, 8, 6, -13]], atrelado: [C.atrelado, [172, 8, 24]], estacionamento: [C.estacionamento], faixa: [C.faixaLimpa],
};
// letreiros: x, y, corpo, texto e tinta
export const LETREIROS = {
  extintor: [1.5, -115.4, 15, 'Extintor', 'creme'], placa: [-3, -97.6, 14, 'PR3 Fervença', 'escrito'],
  estacionamento: [-122, -124.6, 34, 'P', 'sinalL'], faixa: [96, -108, 16, 'Faixa limpa', 'creme'],
};
const feitas = new Map();
/* Devolve { pecas, letreiro } nas tintas da cena. A sombra é a mesma tinta escura, a deixar ver o
   chão; de manhã e com luar cai para a direita, à tarde para a esquerda. */
export function coisa(s, cor, tipo, i = 0) {
  const chave = `${s}/${cor}/${tipo}/${s === 'pessoa' ? i : ''}`;
  if (feitas.has(chave)) return feitas.get(chave);
  const luz = LUZ[tipo], paleta = { ...TINTAS[luz], sombra: 'rgba(12, 32, 40, .2)', escrito: '#122F37' };
  let [f, chaoS] = COISAS[s] ?? [];
  if (s === 'tenda') [f, chaoS] = [e => C.tenda(e, ...(PANO[cor] ?? PANO['#C0572B'])), null];
  if (s === 'pessoa') { const r = ROUPA[cor] ?? ROUPA['#3F7FA6'];
    // no parque de merendas estão sentados à mesa, a conversar; no campismo, de pé
    [f, chaoS] = tipo === 'clareira' ? [e => e.em(0, 0, { espelhar: i % 2 === 0 }, () => C.sentada(e, r, i % 2 ? { comprido: true } : {})), [26, 4, 4]] : [e => C.comCaneca(e, r), [22, 4, 12]]; }
  const l = LETREIROS[s];
  const r = { pecas: desenho(e => { if (chaoS) e.oval(chaoS[2] * (luz === 1 ? -1 : 1), 1 + (chaoS[3] ?? 0), chaoS[0], chaoS[1], 'sombra', 22); f?.(e); }, paleta, 7), letreiro: l && { x: l[0], y: l[1], corpo: l[2], texto: l[3], cor: paleta[l[4]] } };
  feitas.set(chave, r); return r;
}

/* ---------- a estampa de cada zona, para as tabuletas ---------- */
const HORA = { merendas: 0, campismo: 2, trilho: 0, estrada: 1, floresta: 0 };
/** Um cartaz pequeno com a zona, à hora a que o seu desafio se passa. */
export function pintarEstampa(ctx, w, h, id) {
  const l = HORA[id], L = 320, A = L * h / w, base = A - 62;
  ctx.save(); ctx.scale(w / L, w / L);
  imprimir(ctx, gravar(e => {
    ceu(e, [A * 0.16, A * 0.32, A * 0.46], L, id.length);
    if (l === 2) { const q = aleatorio(4); for (let i = 0; i < 26; i++) { const x = q() * L, y = q() * A * 0.4, t = 0.8 + q() * 1.3; e.cor([[x, y - t], [x + t, y], [x, y + t], [x - t, y]], 'estrela'); } e.em(L * 0.82, A * 0.24, { escala: 0.4 }, lua); } else e.cor(faca(oval(L * (l ? 0.72 : 0.2), A * 0.3, 15, 15, 24), 3, 4, 8), 'sol');
    e.em(0, 0, { escala: 0.4 }, () => {
      const k = 1 / 0.4, larg = L * k, s = id.length * 3;
      encosta(e, crista([[-40, A * 0.5 * k], [larg * 0.2, A * 0.42 * k], [larg * 0.42, A * 0.5 * k], [larg * 0.66, A * 0.36 * k], [larg * 0.8, A * 0.44 * k], [larg + 40, A * 0.46 * k]], 5, 46, s), A * 0.66 * k, dobras(84, s + 1, 60, larg), ['serraL', 'serraS', 'serraF'], s + 2);
      encosta(e, crista([[-40, A * 0.6 * k], [larg * 0.3, A * 0.54 * k], [larg * 0.6, A * 0.61 * k], [larg + 40, A * 0.55 * k]], 5, 80, s + 5), A * 0.8 * k, dobras(110, s + 6, 80, larg), ['monteL', 'monteS', 'monteF'], s + 7);
      pinhal(e, base * k - 26, 46, 18, s + 9, { cor: 'mataF', luz: 'mata' }, larg);
    });
    e.cor([...facaAberta(Array.from({ length: 30 }, (_, i) => [i * 12 - 10, base - 9 + Math.sin(i * 0.5) * 2]), 3, 14, 40), [L + 10, A + 4], [-10, A + 4]], 'colina');
    { const q = aleatorio(8); for (let i = 0; i < 18; i++) { const x = q() * L - 20, y = base + 2 + q() * 56, g = 24 + q() * 60; e.cor([[x, y], [x + g * 0.3, y - 1.4], [x + g, y - 1.6], [x + g * 0.5, y + 1.8]], i % 3 ? 'colinaS' : 'colinaL'); } }
    if (id === 'estrada') { const via = (y0, y1, s) => [...facaAberta([[-10, y0 + 4], [L + 10, y0 - 3]], s, 40, 80), ...facaAberta([[L + 10, y1 - 3], [-10, y1 + 4]], s + 1, 40, 80)]; e.cor(via(base + 12, base + 50, 3), 'berma'); e.cor(via(base + 16, base + 45, 5), 'asfalto'); for (let x = 4; x < L; x += 44) e.caixa(x, base + 37 - x * 0.02, x + 22, base + 39.4 - x * 0.02, 'sinalL'); }
    e.em(L / 2, base + 4, { escala: 0.94 }, () => { if (id !== 'estrada') e.cor(faca(oval(0, 14, 108, 29, 34), 4, 10, 24), 'clareira'); RECEITAS[id](e, false); });
  }, 40), TINTAS[l]);
  ctx.restore();
}
