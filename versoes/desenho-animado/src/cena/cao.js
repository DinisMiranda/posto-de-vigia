/* O cão da Serra da Estrela que faz companhia ao vigia: dorme de manhã, arfa à tarde e, à noite,
   dá pelo fumo. Virado para a esquerda, com o chão em y = 0. Para o tirar da abertura, basta
   apagar a linha que o acrescenta em cena.js. */
import { elipse, arestas, curva } from '../desenho/tinta.js';
import { poli, tubo } from './formas.js';
import { reto } from './caderno.js';

// pelo comprido: curva macia com madeixas em bico nos pontos marcados com um terceiro valor
function pelo(pts, fechada = true) {
  const troços = [[]];
  for (const p of pts) { troços[troços.length - 1].push(p); if (p[2]) troços.push([p]); }
  if (fechada) { const u = troços.pop(); if (troços.length) troços[0] = [...u, ...troços[0]]; else troços.push(u); }
  const saida = [];
  for (const t of troços) if (t.length > 1) saida.push(...curva(t.map(([x, y]) => [x, y]), { por: 6 }).slice(0, -1));
  return troços.length < 2 ? curva(pts, { fechada: true, por: 6 }) : reto(saida);
}
// cauda em penacho: grossa a meio, com as madeixas todas viradas para a ponta
function penacho(eixo, grossuras, { fora = 5, dentro = 3 } = {}) {
  const por = 10, C = curva(eixo, { por }), n = C.length;
  const lado = (s, madeixas) => {
    const l = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), k = Math.min(grossuras.length - 2, Math.floor(i / por)), t = i / por - k, w = (grossuras[k] + (grossuras[k + 1] - grossuras[k]) * t) / 2;
      const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / c, ty = (b[1] - a[1]) / c;
      const f = u > 0.16 && u < 0.94 ? (u * madeixas) % 1 : 0.3, r = w * (0.86 + 0.34 * f ** 1.6), q = w * 0.34 * f ** 2;
      l.push([C[i][0] - ty * r * s + tx * q, C[i][1] + tx * r * s + ty * q]);
    }
    return l;
  };
  return reto([...lado(-1, fora), ...lado(1, dentro).reverse()]);
}
const dedos = (e, x, y, d = 5) => { for (const s of [-1, 1]) e.linha([[x + s * d * 0.6, y - 6], [x + s * d * 0.7, y]], 2.4, { entrada: 2, saida: 3 }); };
const preto = (e, x, y, rx, ry, rodar = 0) => { e.cor(elipse(x, y, rx, ry, { rodar }), '#231C18', { desvio: 0, vaguear: 0.2 }); };

export const CAO = {
  dorme(e, { passo = 0 } = {}) {
    e.tracejado(elipse(4, 3, 112, 9), { espaco: 10 });
    const r = passo % 2 ? 2 : 0;    // respira
    e.forma(pelo([[-46, 2], [-56, -24], [-44, -50 - r], [-12, -69 - r], [28, -73 - r], [58, -66 - r], [70, -66 - r, 1], [80, -54], [92, -50, 1], [95, -34], [105, -26, 1], [100, -6], [92, 2], [40, 4], [0, 3]]), 'cao', { sombras: [['cao2', 10, 14]], largura: 6.4 });
    // coxa
    e.linha([[36, -2], [28, -20], [38, -41], [58, -48], [76, -40]], 4);
    // cauda farta, enrolada à frente
    e.forma(penacho([[92, -26], [108, -8], [94, 9], [58, 10], [14, 9]], [20, 30, 32, 28, 4], { fora: 5, dentro: 5 }), 'cao', { sombras: [['cao2', 3, 8]], largura: 5 });
    e.linha([[46, 10], [70, 9], [90, 3]], 2.6);
    // patas da frente e cabeça pousada nelas
    e.forma(tubo([[-40, -6], [-70, -5], [-114, -3]], [20, 18, 17]), 'caoClaro', { sombras: [['cao', 3, 6]], largura: 4.8 }); dedos(e, -116, 1);
    e.forma(pelo([[-22, -8], [-6, -16, 1], [-14, -30], [-2, -44 - r, 1], [-18, -56 - r], [-20, -72 - r, 1], [-44, -66], [-60, -40], [-48, -10], [-38, 0, 1]]), 'caoClaro', { sombras: [['cao', 8, 6]], largura: 4.8 });
    const c = [[-34, -36], [-44, -58], [-68, -66], [-90, -56], [-101, -40], [-119, -33], [-129, -20], [-121, -8], [-94, -6], [-62, -7], [-40, -14]];
    e.forma(c, 'cao', { sombras: [['cao2', 6, 8]], largura: 6 });
    e.cor([[-102, -40], [-119, -33], [-129, -20], [-121, -8], [-98, -6], [-88, -16], [-91, -31]], 'caoEscuro', { desvio: 0.6 });
    e.contorno(c, 6.2);
    preto(e, -124, -25, 7, 5.6); e.brilho([[-127, -27], [-123, -28]], 2.6, { entrada: 1, saida: 1 });
    e.linha([[-117, -12], [-104, -12], [-93, -18]], 3);
    e.linha([[-93, -37], [-87, -31], [-78, -32], [-73, -38]], 4, { entrada: 4, saida: 5 });
    e.forma([[-58, -66], [-42, -66], [-28, -50], [-24, -26], [-35, -14], [-50, -26], [-60, -46]], 'caoEscuro', { largura: 5 });
  },

  arfa(e, { passo = 0 } = {}) {
    e.tracejado(elipse(8, 3, 92, 9), { espaco: 10 });
    const t = [0, 2, 4, 2][passo % 4];
    e.forma(penacho([[36, -14], [74, -9], [110, -18], [134, -44 - t], [134, -78 - t * 2]], [24, 32, 42, 38, 4], { fora: 5, dentro: 4 }), 'cao', { sombras: [['cao2', 6, 9]], largura: 5.4 });
    e.linha([[84, -8], [110, -16], [126, -38 - t]], 2.6);
    e.forma(pelo([[-46, 2], [-60, -28], [-64, -40, 1], [-54, -66], [-40, -98], [36, -98], [52, -66], [62, -40, 1], [60, -28], [48, 2], [0, 4]]), 'cao', { sombras: [['cao2', 14, 8]], largura: 6.4 });
    for (const s of [-1, 1]) { e.linha([[s * 35, -48], [s * 27, -28], [s * 31, -8]], 4); e.forma(elipse(s * 45, -3, 18, 9.5), 'caoClaro', { sombras: [['cao', 3, 5]], largura: 4.6 }); }
    e.forma(pelo([[-34, -106], [-46, -86], [-52, -70, 1], [-34, -62], [-32, -46, 1], [-14, -52], [-4, -34, 1], [10, -52], [26, -46, 1], [30, -62], [48, -68, 1], [40, -86], [32, -106]]), 'caoClaro', { sombras: [['cao', 8, 5]], largura: 4.4 });
    for (const s of [-1, 1]) { e.forma(tubo([[s * 15, -44], [s * 17, -20], [s * 18, -3]], [22, 21, 25]), 'cao', { sombras: [['cao2', 6, 2]], largura: 4.8 }); dedos(e, s * 18, 6, 6); }
    // tapa a costura das patas com o peito
    e.cor([[-28, -60], [-24, -47], [0, -42], [24, -46], [28, -60], [0, -68]], 'caoClaro', { desvio: 0 });
    e.linha([[-32, -46], [-14, -53], [-4, -36], [10, -53], [26, -47]], 3.4, { suave: false });
    // cabeça
    for (const s of [-1, 1]) e.forma([[s * 30 - 4, -166], [s * 52 - 4, -162], [s * 66 - 4, -138], [s * 60 - 4, -114], [s * 47 - 4, -115], [s * 36 - 4, -134]], 'caoEscuro', { largura: 5 });
    const c = [[-48, -138], [-44, -162], [-26, -177], [18, -177], [36, -162], [40, -138], [36, -112], [18, -95], [-26, -95], [-44, -112]];
    e.forma(c, 'cao', { sombras: [['cao2', 10, 7]], largura: 6.4 });
    e.cor([[-34, -124], [-22, -134], [-14, -147], [6, -147], [14, -134], [26, -124], [24, -104], [12, -96], [-20, -96], [-32, -104]], 'caoEscuro', { desvio: 0.8 });
    e.contorno(c, 6.4);
    // boca aberta e língua de fora
    e.forma([[-22, -114], [-4, -109], [14, -114], [10, -100], [-4, -95], [-18, -100]], '#7A2F2C', { largura: 3.4, desvio: 0.6 });
    e.forma([[-14, -107], [-4, -105], [6, -107], [8, -92 + t], [2, -80 + t], [-9, -80 + t], [-16, -92 + t]], 'lingua', { largura: 3.6 }); e.linha([[-4, -103], [-4, -90 + t]], 2.2);
    preto(e, -4, -128, 11, 7.6); e.brilho([[-9, -131], [-3, -132]], 3, { entrada: 1, saida: 2 });
    for (const s of [-1, 1]) e.linha([[s * 23 - 13, -142], [s * 23 - 8, -149], [s * 23 - 4, -151], [s * 23, -149], [s * 23 + 5, -142]], 4.2, { entrada: 4, saida: 5 });
  },

  alerta(e, { passo = 0 } = {}) {
    e.tracejado(elipse(6, 3, 112, 9), { espaco: 10 });
    const a = [0, 4, 7, 3][passo % 4];
    // cauda no ar, em penacho, com a ponta em gancho
    e.forma(penacho([[70, -100], [106, -110], [130 - a * 0.4, -138], [126 - a, -176], [98 - a * 1.4, -198], [70 - a * 1.8, -190]], [20, 32, 44, 44, 32, 4], { fora: 6, dentro: 4 }), 'cao', { sombras: [['cao2', 7, 9]], largura: 5.6 });
    e.linha([[104, -112], [124, -138], [120 - a, -170]], 3);
    // patas do lado de lá
    e.forma(tubo([[-14, -60], [-12, -30], [-16, -5]], [30, 24, 25]), 'cao2', { largura: 4.8 });
    e.forma(tubo([[60, -62], [50, -34], [55, -5]], [34, 24, 25]), 'cao2', { largura: 4.8 });
    // corpo
    e.forma(pelo([[-54, -50], [-68, -96], [-44, -122], [0, -118], [44, -121], [82, -110], [98, -82], [92, -52], [76, -44], [66, -32, 1], [46, -43], [32, -29, 1], [10, -42], [-6, -30, 1], [-26, -42]]), 'cao', { sombras: [['cao2', 8, 18]], largura: 6.4 });
    // patas do lado de cá
    e.forma(pelo([[50, -92], [90, -92], [101, -66], [92, -44], [102, -38, 1], [90, -22], [95, -2], [63, 0], [65, -22], [54, -40], [44, -64]]), 'cao', { sombras: [['cao2', 10, 4]], largura: 5.2 }); dedos(e, 78, 1);
    e.cor([[52, -104], [88, -102], [86, -84], [50, -82]], 'cao', { desvio: 0 });
    e.forma(tubo([[-44, -66], [-46, -32], [-50, -4]], [34, 27, 29]), 'cao', { sombras: [['cao2', 8, 2]], largura: 5.2 }); dedos(e, -52, 2, 6);
    // juba do peito
    e.forma(pelo([[-24, -140], [-10, -122], [6, -114, 1], [-8, -102], [0, -86, 1], [-18, -84], [-14, -64, 1], [-34, -70], [-40, -50, 1], [-56, -64], [-68, -48, 1], [-82, -72], [-96, -76, 1], [-94, -104], [-86, -128], [-56, -144]]), 'caoClaro', { sombras: [['cao', 11, 6]], largura: 5 });
    e.linha([[-62, -92], [-54, -82], [-52, -70]], 2.8); e.linha([[-34, -112], [-26, -102], [-24, -90]], 2.8);
    // cabeça grande, de focinho no ar
    const c = [[-34, -146], [-38, -176], [-58, -194], [-86, -194], [-105, -180], [-130, -178], [-148, -168], [-149, -150], [-134, -138], [-106, -128], [-82, -117], [-52, -120]];
    e.forma(c, 'cao', { sombras: [['cao2', 7, 12]], largura: 6.6 });
    e.cor([[-105, -180], [-130, -178], [-148, -168], [-149, -150], [-134, -138], [-110, -129], [-96, -142], [-96, -166]], 'caoEscuro', { desvio: 0.6 });
    e.contorno(c, 6.6);
    preto(e, -145, -172, 8.4, 6.6, -10); e.brilho([[-149, -174], [-144, -175.5]], 2.8, { entrada: 1, saida: 1 });
    e.linha([[-141, -150], [-126, -150], [-110, -157]], 3.4);
    e.cor(elipse(-88, -171, 5.4, 7), '#231C18', { desvio: 0 }); e.cor(elipse(-90, -174, 2.1, 2.3), '#FFFBF1', { desvio: 0 });
    e.linha([[-98, -186], [-89, -189], [-79, -184]], 3.6, { entrada: 3, saida: 4 });
    e.forma([[-58, -196], [-42, -204], [-24, -190], [-16, -164], [-26, -148], [-42, -160], [-54, -178]], 'caoEscuro', { largura: 5 });
  },
};
