/* O vigia. Desenhado do peito para cima, com o parapeito em y = 0; a cabeça tem 100 de largura.
   O rosto vira-se deslocando as feições (olhar), como se faz no desenho animado. Cada pose tem
   duas partes: `tras`, atrás do caixilho, e `frente`, o que passa por cima do parapeito. */
import { elipse } from '../desenho/tinta.js';
import { poli, tubo } from './formas.js';

const mais = (pts, dx, dy = 0) => { const q = pts.map(([x, y]) => [x + dx, y + dy]); if (pts.reto) q.reto = true; return q; };
const PRETO = '#231C18';

/* ---------- corpo ---------- */
function corpo(e, { dx = 0, correia = true, aberto = 0 } = {}) {
  const perto = e.tamanho() > 1.6;
  e.forma(mais([[-18, -54], [-18, -86], [18, -86], [18, -54], [0, -46]], dx), 'pele2', { largura: 4 });
  const peito = mais([[-92, 30], [-91, -10], [-80, -42], [-50, -60], [-20, -70], [20, -70], [50, -60], [80, -42], [91, -10], [92, 30]], dx);
  const pp = e.forma(peito, 'farda', { sombras: [['farda2', 15, 6]], largura: 5 });
  if (perto) e.cera(mais([[-30, -30], [70, -56], [92, 0], [92, 30], [-60, 30]], dx), 'farda2', 0.3, { recorte: pp });
  // onde o braço se separa do tronco
  e.linha(mais([[-56, -22], [-59, -4], [-57, 16]], dx), 3); e.linha(mais([[57, -24], [60, -4], [58, 16]], dx), 3);
  e.linha(mais([[0, -46], [1, -18], [0, 14]], dx), 2.8);
  if (perto) {
    for (const y of [-30, -8]) e.forma(elipse(dx + 5, y, 2.6, 2.6), 'panoD2', { largura: 1.8, desvio: 0.5 });
    // bolso com lápis e placa com o nome do posto
    e.forma(poli(mais([[18, -30], [44, -32], [43, -8], [31, -3], [19, -7]], dx)), 'farda', { sombras: [['farda2', 3, 3]], largura: 2.4 });
    e.linha(mais([[18, -23], [44, -25]], dx), 2);
    e.forma(poli(mais([[34, -42], [39, -43], [40, -26], [35, -25]], dx)), 'giesta', { largura: 1.8, desvio: 0.6 });
    e.forma(poli(mais([[-46, -34], [-18, -32], [-18, -21], [-46, -23]], dx)), 'panoD', { largura: 2, desvio: 0.8 });
    e.linha(mais([[-41, -28], [-34, -30], [-30, -26], [-24, -28]], dx), 1.6);
  }
  // gola, e a correia dos binóculos a sair por baixo dela
  if (correia) for (const s of [-1, 1]) e.linha(mais([[s * 26, -58], [s * 23, -44], [s * 13, -28]], dx), 5, { entrada: 2, saida: 2 });
  for (const s of [-1, 1]) e.forma(poli(mais([[s * 22, -78], [0, -54 + aberto], [s * 13, -41 + aberto * 0.6], [s * 36, -60]], dx)), 'farda', { sombras: [['farda2', 3, 4]], largura: 3.4 });
  // divisa no ombro
  e.forma(poli(mais([[-84, -28], [-68, -34], [-64, -22], [-80, -16]], dx)), 'emblema', { largura: 2.6, desvio: 1 });
}

/* ---------- cabeça ---------- */
function cabeca(e, { olhar = [0, 0], cara, bone = [0, 0, 0], dx = 0, inclinar = 0 } = {}) {
  const [gx, gy] = olhar, perto = e.tamanho() > 1.6;
  e.em(dx, -76, { rodar: inclinar }, () => e.em(0, 76, {}, () => {
    // cabelo por trás: curto e despenteado
    e.forma([[-52, -158], [-62, -140], [-58, -128], [-66, -112], [-57, -108], [-60, -93], [-44, -90], [0, -84], [44, -90], [59, -94], [57, -107], [66, -113], [58, -128], [62, -142], [52, -158]], 'cabelo', { largura: 4.4 });
    for (const s of [-1, 1]) {
      e.forma(elipse(51 * s + gx * 0.3, -115, 9, 12.5), 'pele', { sombras: [['pele2', 3, 4]], largura: 3.6 });
      e.linha([[(49 + 4) * s + gx * 0.3, -120], [(49 + 1) * s + gx * 0.3, -114], [(49 + 4) * s + gx * 0.3, -109]], 2.2);
    }
    e.forma([[-50, -134], [-49, -106], [-37, -85], [-14, -75], [14, -75], [37, -85], [49, -106], [50, -134], [42, -160], [0, -172], [-42, -160]], 'pele', { sombras: [['pele2', 9, 5]], largura: 5 });
    cara(gx, gy);
    // madeixas à frente das orelhas
    e.forma([[-55, -152], [-57, -132], [-50, -124], [-49, -114], [-42, -128], [-38, -150]], 'cabelo', { largura: 3.2 });
    e.forma([[55, -152], [57, -132], [50, -124], [49, -114], [42, -128], [38, -150]], 'cabelo', { largura: 3.2 });
    e.em(bone[0], bone[1], { rodar: bone[2] }, () => {
      if (bone[1] < -6) e.forma([[-44, -138], [-36, -152], [-20, -146], [-6, -156], [10, -146], [26, -155], [44, -140], [20, -160], [-20, -160]], 'cabelo', { largura: 3 });
      const copa = [[-57, -140], [-60, -168], [-44, -197], [-10, -209], [28, -204], [55, -180], [58, -140], [0, -148]], pc = e.forma(copa, 'farda', { sombras: [['farda2', 13, 8]], largura: 5 });
      if (perto) e.cera([[-10, -140], [0, -190], [40, -200], [60, -160], [58, -140]], 'farda2', 0.3, { recorte: pc });
      e.linha([[gx * 0.5 - 2, -207], [gx * 0.7 - 15, -188], [gx * 0.8 - 19, -162]], 2.6); e.linha([[gx * 0.5 + 3, -207], [gx * 0.7 + 18, -188], [gx * 0.8 + 21, -162]], 2.6);
      if (perto) e.ponto(gx * 0.5, -209, 4);
      e.forma(elipse(gx * 0.9, -179, 12.5, 12), 'emblema', { sombras: [['giesta2', 4, 3]], largura: 3.2, desvio: 1.4 });
      if (perto) e.linha([[gx * 0.9 - 6, -175], [gx * 0.9, -187], [gx * 0.9 + 6, -175], [gx * 0.9 - 6, -175]], 2, { suave: false });
      e.forma(mais([[-65, -139], [-47, -155], [0, -162], [47, -155], [65, -139], [44, -131], [0, -127], [-44, -131]], gx * 0.7), 'farda', { sombras: [['farda2', 3, 7]], largura: 4.6 });
      if (perto) e.linha(mais([[-48, -142], [0, -151], [46, -142]], gx * 0.7), 1.8, { entrada: 8, saida: 10 });
    });
  }));
}

const bochechas = (e, gx, gy) => { for (const s of [-1, 1]) e.cor(elipse(33 * s + gx * 0.7, -97 + gy, 9.5, 6.5), 'face', { desvio: 0.6 }); };
const nariz = (e, gx, gy) => e.linha([[gx * 1.3 - 5, -108 + gy], [gx * 1.3 - 6, -102 + gy], [gx * 1.3 + 2, -100 + gy]], 3, { entrada: 3, saida: 5 });
const olhoFeliz = (e, x, y) => e.linha([[x - 9, y + 4], [x - 4.5, y - 4], [x, y - 6], [x + 4.5, y - 4], [x + 9, y + 4]], 4, { entrada: 4, saida: 5 });
const olho = (e, x, y, rx = 5.4, ry = 7.6, [bx, by] = [-0.3, -0.38]) => { e.cor(elipse(x, y, rx, ry), PRETO, { desvio: 0, vaguear: 0.2 }); e.cor(elipse(x + rx * bx, y + ry * by, rx * 0.4, ry * 0.34), '#FFFBF1', { desvio: 0, vaguear: 0 }); };
const sorriso = (e, x, y, l = 13, f = 7) => e.linha([[x - l, y], [x - l * 0.5, y + f * 0.8], [x + 1, y + f], [x + l * 0.55, y + f * 0.7], [x + l, y - 1]], 3.6, { entrada: 4, saida: 5 });
function boca(e, x, y, rx, ry) { e.forma(elipse(x, y, rx, ry), '#7A2F2C', { largura: 3.2, desvio: 0.4 }); if (ry > 4) e.cor(elipse(x, y + ry * 0.45, rx * 0.6, ry * 0.4), 'lingua', { desvio: 0 }); }

/* ---------- braços ---------- */
// antebraço, do cotovelo ao pulso, com o punho dobrado
function antebraco(e, x0, y0, x1, y1, g0 = 34, g1 = 26) {
  e.forma(tubo([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], [g0, (g0 + g1) / 2, g1]), 'farda', { sombras: [['farda2', 6, 7]], largura: 4.4 });
  const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, w = g1 / 2 + 1;
  e.linha([[x1 - ux * 4 - uy * w, y1 - uy * 4 + ux * w], [x1 - ux * 6, y1 - uy * 6], [x1 - ux * 4 + uy * w, y1 - uy * 4 - ux * w]], 2.8, { entrada: 2, saida: 3 });
}
function mao(e, x, y, { r = 15, rodar = 0, espelhar = false } = {}) {
  e.em(x, y, { rodar, espelhar, escala: r / 15 }, () => {
    e.forma([[-14, 4], [-13, -9], [-2, -14], [10, -12], [16, -3], [14, 8], [3, 13], [-9, 12]], 'pele', { sombras: [['pele2', 4, 4]], largura: 3.6 });
    e.linha([[6, -5], [15, -5]], 2.2, { entrada: 2, saida: 4 }); e.linha([[5, 2], [15, 2.5]], 2.2, { entrada: 2, saida: 4 });
  });
}
// dedos a agarrar o parapeito
function garra(e, x, y) {
  e.forma([[x - 17, y - 4], [x - 15, y - 13], [x, y - 16], [x + 15, y - 13], [x + 17, y - 4], [x + 15, y + 10], [x + 8, y + 13], [x, y + 11], [x - 8, y + 13], [x - 15, y + 10]], 'pele', { sombras: [['pele2', 3, 5]], largura: 3.6 });
  for (const d of [-6, 1.5, 8.5]) e.linha([[x + d, y - 1], [x + d, y + 10]], 2.2, { entrada: 2, saida: 4 });
}
function binoculosNoPeito(e, dx = 0) {
  for (const s of [-1, 1]) e.forma(poli(mais([[s * 3, -34], [s * 17, -36], [s * 21, -8], [s * 3, -7]], dx)), 'aparelho', { sombras: [['ferro2', 4, 3]], largura: 3.2 });
  for (const s of [-1, 1]) e.forma(elipse(dx + s * 12, -8, 9.5, 5), 'aparelho2', { largura: 2.8, desvio: 1 });
}
function radio(e, x, y, rodar) {
  e.em(x, y, { rodar }, () => {
    e.linha([[7, -26], [8, -66]], 5, { entrada: 1, saida: 2 }); e.ponto(8, -67, 3.4);
    e.forma(poli([[-13, -28], [13, -29], [14, 30], [-12, 31]]), 'aparelho', { sombras: [['ferro2', 6, 3]], largura: 3.8 });
    e.forma(poli([[-7, -20], [7, -21], [7, -9], [-7, -8]]), 'agua', { largura: 2.4, desvio: 0.8 });
    for (const q of [0, 6, 12]) e.linha([[-7, q], [7, q - 0.5]], 2, { cor: 'aparelho2', entrada: 1, saida: 2 });
    e.brilho([[-9, -23], [-9, 12]], 2.4);
  });
}
const gota = (e, x, y, r = 5, rodar = 0) => e.em(x, y, { rodar }, () => e.forma([[0, -r * 1.9], [r * 0.7, -r * 0.5], [r, r * 0.4], [0, r * 1.1], [-r, r * 0.4], [-r * 0.7, -r * 0.5]], 'agua', { largura: 2.6, desvio: 0.8 }));

/* ---------- poses ---------- */
export const POSES = {
  // 7h: café quente e olhos fechados, com os binóculos à espera
  cafe: {
    tras(e) {
      corpo(e);
      binoculosNoPeito(e, 6);
      cabeca(e, { olhar: [-5, 0], inclinar: -3, cara: (gx, gy) => { bochechas(e, gx, gy); nariz(e, gx, gy); for (const s of [-1, 1]) olhoFeliz(e, 19 * s + gx, -115); sorriso(e, gx, -92); } });
    },
    frente(e) {
      antebraco(e, 78, -4, 30, -7); mao(e, 17, -8, { espelhar: true });
      antebraco(e, -82, -2, -60, -28, 34, 27);
      e.forma(poli([[-58, -74], [-16, -74], [-20, -30], [-54, -30]]), 'panoD', { sombras: [['panoD2', 9, 3]], largura: 4.2 });
      e.linha([[-54, -62], [-20, -62]], 4, { cor: 'agua', entrada: 1, saida: 1, tremor: 0.4 });
      e.linha([[-18, -65], [-6, -62], [-7, -45], [-20, -41]], 5, { entrada: 2, saida: 3 });
      mao(e, -48, -46, { r: 15, rodar: -14 });
    },
  },
  // turno da manhã: varre o horizonte; `vira` vai de -1 a 1
  binoculos: {
    tras(e, { vira = -0.6 } = {}) {
      const dx = vira * 7, g = vira * 13;
      corpo(e, { dx: dx * 0.4 });
      cabeca(e, { olhar: [g, 0], dx, inclinar: vira * 3, cara: (gx, gy) => { bochechas(e, gx, gy + 1); sorriso(e, gx * 0.9, -88, 9, 5); } });
    },
    frente(e, { vira = -0.6 } = {}) {
      const dx = vira * 7 + vira * 13, y = -114;
      for (const s of [-1, 1]) antebraco(e, s * 76, -2, s * 48 + dx * 0.8, -88, 34, 25);
      e.forma(poli([[dx - 12, y - 11], [dx + 12, y - 11], [dx + 12, y + 7], [dx - 12, y + 7]]), 'aparelho2', { largura: 3.4 });
      for (const s of [-1, 1]) {
        e.forma(elipse(dx + s * 20, y, 19, 19), 'aparelho', { sombras: [['ferro2', 5, 4]], largura: 4.6 });
        e.forma(elipse(dx + s * 20 + vira * 2, y, 12, 12), 'vidro', { largura: 3.2, desvio: 1 });
        e.brilho([[dx + s * 20 - 6 + vira * 2, y + 2], [dx + s * 20 + 1 + vira * 2, y - 7]], 4, { entrada: 3, saida: 4 });
      }
      for (const s of [-1, 1]) mao(e, s * 43 + dx, y + 3, { espelhar: s > 0, rodar: s * -78, r: 16 });
    },
  },
  // fim de tarde: boné para trás, lenço na testa, cantil à mão
  calor: {
    tras(e) {
      corpo(e, { correia: false, aberto: 8 });
      cabeca(e, { olhar: [-4, 3], inclinar: 5, bone: [3, -12, -9], cara: (gx, gy) => {
        bochechas(e, gx, gy); nariz(e, gx, gy);
        for (const s of [-1, 1]) { e.linha([[19 * s + gx - 9, -114], [19 * s + gx, -109], [19 * s + gx + 9, -114]], 4, { entrada: 3, saida: 5 }); e.linha([[19 * s + gx - 9 * s, -130 + 1], [19 * s + gx + 8 * s, -126]], 3.2, { entrada: 3, saida: 4 }); }
        boca(e, gx, -89, 7, 5);
      } });
      e.forma(tubo([[66, -34], [92, -52], [98, -74]], [36, 34, 32]), 'farda', { sombras: [['farda2', 6, 7]], largura: 4.4 });
      antebraco(e, 99, -76, 62, -128, 32, 25);
      e.forma([[14, -146], [22, -158], [40, -160], [52, -152], [50, -138], [38, -132], [30, -122], [22, -132], [12, -134]], 'panoD', { sombras: [['panoD2', 4, 5]], largura: 3.6 });
      mao(e, 47, -142, { rodar: 200, r: 15 });
    },
    frente(e) {
      antebraco(e, -78, -4, -28, -7); mao(e, -14, -8, {});
      gota(e, -64, -138, 5, 24); gota(e, -72, -114, 4.4, 10);
    },
  },
  // viu o fumo: agarra-se ao parapeito e estica o pescoço
  alerta: {
    tras(e) {
      corpo(e, { dx: -7 });
      binoculosNoPeito(e, -10);
      cabeca(e, { olhar: [-15, -1], dx: -14, inclinar: -5, bone: [0, -5, 0], cara: (gx, gy) => {
        bochechas(e, gx, gy); nariz(e, gx, gy);
        for (const s of [-1, 1]) olho(e, 19 * s + gx, -114, 6.6, 9.4, [-0.4, -0.3]);
        boca(e, gx * 1.05, -89, 5, 5.4);
      } });
      for (const [a, b, c, d] of [[-84, -124, -102, -123], [-83, -152, -100, -159], [-74, -180, -88, -194]]) e.linha([[a, b], [c, d]], 6, { entrada: 2, saida: 8 });
    },
    frente(e) { for (const x of [-62, 50]) garra(e, x, -4); },
  },
  // dá o alerta: rádio à boca, a apontar o fumo
  radio: {
    tras(e) {
      corpo(e, { dx: -4 });
      cabeca(e, { olhar: [-14, 0], dx: -8, inclinar: -3, cara: (gx, gy) => {
        bochechas(e, gx, gy); nariz(e, gx, gy);
        for (const s of [-1, 1]) { olho(e, 19 * s + gx, -112, 5.6, 7.8, [-0.4, -0.3]); }
        boca(e, gx * 1.05, -88, 6, 4.2);
      } });
    },
    frente(e) {
      antebraco(e, 82, -2, 52, -50, 34, 26);
      radio(e, 33, -72, 14);
      mao(e, 42, -62, { rodar: 188, r: 16 });
      // braço esticado para fora da janela
      e.forma(tubo([[-66, -30], [-96, -20], [-126, -30]], [34, 30, 25]), 'farda', { sombras: [['farda2', 5, 8]], largura: 4.4 });
      e.forma([[-134, -20], [-146, -22], [-148, -27], [-172, -34], [-173, -42], [-148, -41], [-138, -46], [-126, -42], [-124, -26]], 'pele', { sombras: [['pele2', 2, 5]], largura: 3.6 });
      e.linha([[-147, -31], [-138, -30]], 2.2);
    },
  },
  // o alerta está dado: olha para quem chega
  convite: {
    tras(e) {
      corpo(e);
      cabeca(e, { olhar: [3, 1], inclinar: 2, cara: (gx, gy) => {
        bochechas(e, gx, gy); nariz(e, gx, gy);
        for (const s of [-1, 1]) { olho(e, 19 * s + gx, -112, 5.8, 8); if (e.tamanho() > 1.6) e.linha([[19 * s + gx - 7, -124], [19 * s + gx + 1, -126.5], [19 * s + gx + 8, -124]], 2.6); }
        sorriso(e, gx, -91, 9.5, 3.6);
      } });
    },
    frente(e) {
      antebraco(e, -78, -4, -30, -7); mao(e, -16, -8, {});
      antebraco(e, 84, -2, 60, -26, 34, 26);
      radio(e, 48, -44, 20);
      mao(e, 52, -34, { rodar: 196, r: 16 });
    },
  },
};
