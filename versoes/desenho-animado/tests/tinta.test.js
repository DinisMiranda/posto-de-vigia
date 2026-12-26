import { describe, it, expect } from 'vitest';
import { traco, pintura, reamostrar, curva, elipse, retangulo, colocar, emD, LUZ } from '../src/desenho/tinta.js';

const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
// largura do traço no ponto i: o contorno vai por um lado e volta pelo outro
const larguraEm = (P, i) => { const a = P[i], b = P[P.length - 1 - i]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };

describe('caneta: traço', () => {
  const reta = [[0, 0], [100, 0], [200, 0]];

  it('com a mesma semente, desenha sempre o mesmo', () => {
    expect(traco(reta, { semente: 4 })).toEqual(traco(reta, { semente: 4 }));
    expect(traco(reta, { semente: 4 })).not.toEqual(traco(reta, { semente: 5 }));
  });

  it('pousa fina, engrossa e levanta em ponta', () => {
    const P = traco(reta, { largura: 8, tremor: 0, pressao: 0 });
    const meio = Math.floor(P.length / 4);
    expect(larguraEm(P, 0)).toBeLessThan(8 * 0.3);
    expect(larguraEm(P, meio)).toBeCloseTo(8, 0);
    expect(larguraEm(P, P.length / 2 - 1)).toBeLessThan(8 * 0.2);
  });

  it('roda sempre para o mesmo lado, para se poderem juntar traços num só caminho', () => {
    const sentidos = [
      traco(reta), traco([...reta].reverse()), traco([[0, 0], [0, 80], [40, 160]]),
      traco([[0, 160], [40, 80], [0, 0]]),
    ].map(P => Math.sign(area(P)));
    expect(new Set(sentidos).size).toBe(1);
  });

  it('numa forma fechada pesa mais do lado contrário à luz, seja qual for o sentido dos pontos', () => {
    for (const pts of [elipse(0, 0, 60), [...elipse(0, 0, 60)].reverse()]) {
      const P = traco(pts, { largura: 8, fechada: true, tremor: 0, pressao: 0, entrada: 0, saida: 0, inicio: 0, sobrepor: 0 });
      const n = P.length / 2;
      const lado = sinal => {
        let melhor = -Infinity, w = 0;
        for (let i = 2; i < n - 2; i++) {
          const x = (P[i][0] + P[P.length - 1 - i][0]) / 2, y = (P[i][1] + P[P.length - 1 - i][1]) / 2;
          const d = (x * LUZ[0] + y * LUZ[1]) * sinal;
          if (d > melhor) { melhor = d; w = larguraEm(P, i); }
        }
        return w;
      };
      expect(lado(-1)).toBeGreaterThan(lado(1) * 1.5);
    }
  });

  it('não rebenta com linhas degeneradas', () => {
    expect(traco([[5, 5], [5, 5]])).toEqual([]);
    expect(traco([[0, 0], [1, 0]]).flat().every(Number.isFinite)).toBe(true);
    expect(emD([])).toBe('');
  });
});

describe('caneta: pontos e cor', () => {
  it('reamostra a distâncias iguais e mantém as pontas', () => {
    const P = reamostrar([[0, 0], [30, 0], [30, 70]], 10);
    expect(P[0]).toEqual([0, 0]);
    expect(P[P.length - 1]).toEqual([30, 70]);
    expect(P.slice(1).every((p, i) => Math.abs(Math.hypot(p[0] - P[i][0], p[1] - P[i][1]) - 10) < 0.01)).toBe(true);
  });

  it('a curva passa pelos pontos dados', () => {
    const pts = [[0, 0], [40, 30], [90, -10], [140, 20]];
    const C = curva(pts, { por: 8 });
    for (const [x, y] of pts) expect(Math.min(...C.map(p => Math.hypot(p[0] - x, p[1] - y)))).toBeLessThan(1e-6);
  });

  it('a cor fica um pouco fora da linha, mas nunca longe dela', () => {
    const forma = retangulo(0, 0, 200, 120, 12);
    const P = pintura(forma, { desvio: 3, vaguear: 1, semente: 8 });
    const desvios = P.map(p => Math.min(...forma.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))));
    expect(Math.max(...desvios)).toBeLessThan(8);
    expect(Math.max(...desvios)).toBeGreaterThan(1);
  });

  it('coloca, roda e espelha', () => {
    const [[x, y]] = colocar([[10, 0]], 100, 50, { rodar: 90, escala: 2 });
    expect(x).toBeCloseTo(100); expect(y).toBeCloseTo(70);
    expect(colocar([[10, 5]], 0, 0, { espelhar: true })[0]).toEqual([-10, 5]);
  });
});
