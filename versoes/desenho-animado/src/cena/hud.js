/* As peças do painel da abertura: um despertador e uma gota de água. Os ponteiros rodam e a gota
   esvazia com variáveis de CSS (--minutos e --nivel) que a cena atualiza com o scroll. */
import { elipse, pintura, emD } from '../desenho/tinta.js';
import { desenho } from '../desenho/svg.js';


// caixa de 60 x 64, com o eixo dos ponteiros em (30, 36)
export const RELOGIO = {
  corpo: desenho(501, e => {
    for (const s of [-1, 1]) {
      e.linha([[30 + s * 13, 53], [30 + s * 18, 61]], 5, { entrada: 1, saida: 1 });
      e.forma(elipse(30 + s * 14, 12.5, 8.6, 6.6, { rodar: s * 32, n: 20 }), '#F8CD48', { sombras: [['#DDA526', 2, 3]], largura: 3, desvio: 0.6 });
    }
    e.linha([[30, 14], [30, 5]], 3.4, { entrada: 1, saida: 1 }); e.linha([[26, 4.5], [34, 4.2]], 3.6, { entrada: 1, saida: 1 });
    e.forma(elipse(30, 36, 23, 22.4), '#86CDBF', { sombras: [['#3F877F', 4, 4]], largura: 4, desvio: 0.8 });
    e.forma(elipse(30, 36, 16.4, 16), '#FFFBF1', { sombras: [['#D9D3CB', -3, -3]], largura: 2.6, desvio: 0.4 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; e.linha([[30 + Math.cos(a) * 13.6, 36 + Math.sin(a) * 13.4], [30 + Math.cos(a) * 11, 36 + Math.sin(a) * 10.8]], 2.2, { entrada: 0.5, saida: 0.5 }); }
    e.brilho([[12.4, 30], [16, 22.4], [21, 18.4]], 2.8);
  }),
  horas: desenho(502, e => e.linha([[30, 37], [30, 28.4]], 4, { entrada: 0.5, saida: 2 })),
  minutos: desenho(503, e => e.linha([[30, 37.4], [30, 24]], 2.8, { entrada: 0.5, saida: 2.5 })),
  eixo: desenho(504, e => e.ponto(30, 36, 2.6)),
};

const GOTA_PTS = [[22, 5], [27.6, 18], [35, 29], [38.6, 41], [35, 52], [22, 58.6], [9, 52], [5.4, 41], [9, 29], [16.4, 18]];
export const GOTA = {
  forma: emD(pintura(GOTA_PTS, { desvio: 0, vaguear: 0.4, passo: 3 })),
  // a água: uma ondinha em cima, e o resto cheio; desce com a humidade
  agua: 'M-30 7Q-23 3 -16 7T-2 7T12 7T26 7T40 7T54 7T68 7V80H-30Z',
  traco: desenho(505, e => {
    e.contorno(GOTA_PTS, 4, { entrada: 8, saida: 12 });
    e.brilho([[12.6, 44], [12.4, 36], [16, 28]], 3);
  }),
};
