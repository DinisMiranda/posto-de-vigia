/* O interior da cabine, visto pela janela: a carta na parede, o candeeiro, o rádio. Ao longe são
   três ou quatro formas; de perto ganham as curvas de nível, os botões e as pregas. */
import { elipse } from '../desenho/tinta.js';
import { poli, caixa } from './formas.js';

export function interior(e) {
  const perto = e.tamanho() > 1.6, pd = e.cor(poli([[-120, -504], [120, -504], [120, -346], [-120, -346]]), 'dentro');
  // a luz do candeeiro na parede
  e.cor(poli([[82, -450], [98, -450], [136, -340], [36, -340]]), 'feixe', { desvio: 0 });
  if (perto) e.cera(elipse(88, -424, 70, 62), 'feixe', 0.42, { recorte: pd, angulo: 24 });
  // a sombra do teto
  e.cor(poli([[-120, -504], [120, -504], [120, -474], [-120, -470]]), 'dentro2', { desvio: 0 });
  // tábuas
  for (const [a, b, y] of [[-110, -70, -446], [40, 108, -436], [-108, -20, -404], [66, 112, -400]]) e.linha([[a, y], [(a + b) / 2, y - 0.6], [b, y + 1]], 2);
  if (perto) {
    e.linha([[-112, -470], [0, -472], [114, -474]], 2.2);
    for (const [a, b, y] of [[-66, -44, -452], [44, 62, -466], [-112, -92, -372], [44, 70, -372], [-64, -38, -384]]) e.linha([[a, y], [b, y + 0.6]], 1.5);
    for (const [a, b] of [[-60, -441], [-60, -409], [58, -441], [58, -405]]) e.ponto(a, b, 1.1);
    termometro(e);
  }
  carta(e, perto);
  candeeiro(e, perto);
  posto(e, perto);
  return pd;
}

// a carta militar da serra, com o sítio do fumo marcado
function carta(e, perto) {
  const p = e.forma(poli([[-110, -464], [-75, -466], [-74, -414], [-109, -412]]), 'panoD', { sombras: [['panoD2', 4, 4]], largura: 3 });
  if (!perto) { e.linha([[-102, -436], [-94, -448], [-86, -444], [-79, -454]], 2); e.linha([[-102, -424], [-92, -432], [-80, -428]], 2); return; }
  const curvaNivel = (x, y, r, k) => [[x - r, y + k], [x - r * 0.7, y - r * 0.7], [x + k, y - r * 0.9], [x + r * 0.9, y - r * 0.5], [x + r, y + r * 0.3], [x + r * 0.3, y + r * 0.8], [x - r * 0.6, y + r * 0.7]];
  e.cera(poli([[-110, -440], [-90, -446], [-74, -432], [-74, -412], [-110, -412]]), 'pinho', 0.3, { recorte: p });
  for (const [x, y, r, k] of [[-94, -447, 12, 1], [-94, -448, 8, 0], [-93, -449, 4.4, 1], [-86, -428, 8, -1], [-85, -428, 4.4, 0]]) e.linha(curvaNivel(x, y, r, k), 1.3, { fechada: true, cor: 'tronco2', entrada: 3, saida: 4, tremor: 0.4 });
  e.linha([[-109, -424], [-100, -426], [-96, -419], [-86, -416], [-76, -420]], 2, { cor: 'agua2', entrada: 2, saida: 3 });
  e.linha([[-106, -431], [-98, -434], [-90, -436], [-80, -441], [-76, -452]], 1.3, { entrada: 2, saida: 3 });
  e.forma(elipse(-97, -431, 2.6, 2.6), 'chama', { largura: 1.4, desvio: 0.3 });
  for (const [x, y] of [[-107.6, -462], [-77.4, -463.4], [-76.6, -416]]) e.forma(elipse(x, y, 1.7, 1.7), 'emblema', { largura: 1.3, desvio: 0.2 });
  // canto dobrado
  e.forma(poli([[-109, -418], [-103, -411.8], [-109, -412]], 2), 'panoD2', { largura: 1.6, desvio: 0 });
}

function termometro(e) {
  e.forma(caixa(-60, -466, -50, -426, 2.4), 'panoD', { sombras: [['panoD2', 2, 2]], largura: 2.2 });
  e.linha([[-55, -460], [-55, -434]], 2.2, { entrada: 1, saida: 1 });
  e.linha([[-55, -452], [-55, -434]], 1.6, { cor: 'chama', entrada: 1, saida: 1 });
  e.forma(elipse(-55, -432, 2.6, 2.6), 'chama', { largura: 1.6, desvio: 0.2 });
  for (const y of [-458, -452, -446, -440]) e.linha([[-59, y], [-57, y]], 1, { entrada: 0.4, saida: 0.6 });
}

function candeeiro(e, perto) {
  e.linha([[90, -504], [90, -468]], 3);
  if (perto) e.cera(elipse(90, -442, 20, 17), '#FFFBF1', 0.5, { angulo: 24 });
  e.forma(elipse(90, -449, 6.4, 6), 'luz', { largura: 2.6 });
  e.forma([[74, -450], [78, -459], [84, -467], [90, -470], [96, -467], [102, -459], [106, -450], [90, -448.6]], 'agua', { sombras: [['agua2', 6, 3]], largura: 3.4 });
  if (perto) { e.brilho([[79.4, -453], [82.6, -460], [86, -464]], 2.2); e.linha([[86.4, -469], [90, -467.4], [93.8, -469]], 1.6); }
}

// o rádio do posto, na prateleira
function posto(e, perto) {
  e.forma(caixa(64, -364, 124, -358, 1), 'dentro3', { sombras: [['tronco2', 0, 3]], largura: 2.6 });
  e.linha([[78, -390], [74, -424]], 2.8, { entrada: 1, saida: 3 }); e.ponto(74, -425, 1.8);
  e.forma(caixa(71, -392, 112, -365, 4), 'aparelho', { sombras: [['ferro2', 5, 4]], largura: 3.2 });
  if (!perto) return;
  // coluna, mostrador e botões
  for (const y of [-386, -382, -378, -374, -370]) e.linha([[75, y], [88, y + 0.2]], 1.4, { cor: 'aparelho2', entrada: 1, saida: 2 });
  e.forma(caixa(91.6, -387.6, 108.6, -379, 1.6), 'agua', { largura: 1.8, desvio: 0.4 });
  for (const x of [95, 98.4, 101.8, 105.2]) e.linha([[x, -386], [x, -383.6]], 1, { entrada: 0.3, saida: 0.5 });
  e.linha([[99.6, -380], [103, -386.4]], 1.3, { cor: 'chama', entrada: 0.4, saida: 0.8 });
  for (const x of [95, 104.6]) { e.forma(elipse(x, -372.4, 3.7, 3.7), 'panoD', { sombras: [['panoD2', 1.2, 1.2]], largura: 1.7, desvio: 0.3 }); e.linha([[x, -372.4], [x + 1.6, -374.8]], 1.2, { entrada: 0.3, saida: 0.6 }); }
  e.brilho([[73.6, -383], [74, -388], [78, -389.6]], 1.8);
}
