import { describe, it, expect } from 'vitest';
import { faca, facaAberta, reamostrar, curva, percurso, fita, oval, estojo, emD, desenho } from '../src/desenho/recorte.js';
import { DIA, TARDE, NOITE, paletaEm, prova } from '../src/desenho/tintas.js';
import { mapaDaEncosta, vegetacao, PLANTAS, CHAO } from '../src/desenho/encosta.js';
import { coisa, LUZ } from '../src/desenho/cenarios.js';
import { MARCO } from '../src/desenho/marcos.js';
import { INSIGNIA } from '../src/desenho/insignias.js';
import { TIPOS, novaEncosta, POLIGONOS } from '../src/logica/encosta.js';
import { ZONAS, INSIGNIAS } from '../src/logica/regras.js';
import desafios from '../src/dados/desafios.json';

const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const pontos = d => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [+x, +y]);
const finito = pecas => pecas.every(p => p.d && !/NaN|undefined|Infinity/.test(p.d) && /^(#|rgba)/.test(p.cor));

describe('recorte: a faca', () => {
  const roda = oval(0, 0, 60, 60, 40);

  it('com a mesma semente, corta sempre igual', () => {
    expect(faca(roda, 4)).toEqual(faca(roda, 4));
    expect(faca(roda, 4)).not.toEqual(faca(roda, 5));
  });

  it('corta em troços direitos sem sair da forma', () => {
    const P = faca(roda, 4, 8, 20);
    expect(P.length).toBeLessThan(40);
    expect(P.every(([x, y]) => Math.abs(Math.hypot(x, y) - 60) < 2)).toBe(true);
  });

  it('numa linha aberta, começa e acaba onde se mandou', () => {
    const P = facaAberta([[0, 0], [100, 10], [200, 0]], 3);
    expect(P[0]).toEqual([0, 0]); expect(P.at(-1)).toEqual([200, 0]);
  });
});

describe('recorte: pontos', () => {
  it('reamostra a distâncias iguais e mantém as pontas', () => {
    const P = reamostrar([[0, 0], [30, 0], [30, 70]], 10);
    expect(P[0]).toEqual([0, 0]); expect(P.at(-1)).toEqual([30, 70]);
    expect(P.slice(1).every((p, i) => Math.abs(Math.hypot(p[0] - P[i][0], p[1] - P[i][1]) - 10) < 0.01)).toBe(true);
  });

  it('a curva passa pelos pontos dados', () => {
    const pts = [[0, 0], [40, 30], [90, -10], [140, 20]], C = curva(pts, { por: 8 });
    for (const [x, y] of pts) expect(Math.min(...C.map(p => Math.hypot(p[0] - x, p[1] - y)))).toBeLessThan(1e-6);
  });

  it('um percurso passa em cada ponto à hora marcada e, depois do último, não volta ao princípio', () => {
    const sol = percurso([[0, 10, 1], [0.2, 40, 30], [0.5, 90, 8], [0.58, 95, -20]]);
    expect(sol(0)).toEqual([10, 1]);
    [40, 30].forEach((v, e) => expect(sol(0.2)[e]).toBeCloseTo(v)); [90, 8].forEach((v, e) => expect(sol(0.5)[e]).toBeCloseTo(v));
    for (const p of [0.58, 0.59, 1]) [95, -20].forEach((v, e) => expect(sol(p)[e]).toBeCloseTo(v));
  });

  it('uma fita tem a largura pedida em cada ponta', () => {
    const F = fita([[0, 0], [50, 0], [100, 0]], t => 10 - t * 6);
    expect(Math.abs(F[0][1] - F.at(-1)[1])).toBeCloseTo(10); expect(Math.abs(F[2][1] - F[3][1])).toBeCloseTo(4);
  });
});

describe('recorte: o estojo', () => {
  it('põe as formas a rodar para o mesmo lado e junta as da mesma tinta que se seguem', () => {
    const e = estojo();
    e.caixa(0, 0, 10, 10, 'a'); e.cor([[0, 0], [0, 10], [10, 10], [10, 0]], 'a'); e.caixa(0, 0, 5, 5, 'b');
    expect(e.pecas.map(p => [p.tinta, p.formas.length])).toEqual([['a', 2], ['b', 1]]);
    expect(new Set(e.pecas.flatMap(p => p.formas).map(f => Math.sign(area(f)))).size).toBe(1);
  });

  it('desloca, roda, espelha e aumenta', () => {
    const e = estojo();
    e.em(100, 50, { escala: 2, rodar: 90 }, () => e.cor([[10, 0], [10, 1], [9, 1]], 'a'));
    const [x, y] = e.pecas[0].formas[0].find(([a, b]) => Math.abs(a - 100) < 1e-6 && Math.abs(b - 70) < 1e-6);
    expect([x, y].map(Math.round)).toEqual([100, 70]);
    e.em(0, 0, { espelhar: true }, () => e.cor([[10, 5], [12, 5], [12, 8]], 'b'));
    expect(e.pecas[1].formas[0].some(([a, b]) => a === -10 && b === 5)).toBe(true);
  });

  it('em SVG, cada peça leva a cor da paleta ou a que lhe deram', () => {
    const p = desenho(e => { e.caixa(0, 0, 1, 1, 'giz'); e.caixa(0, 0, 1, 1, '#123456'); }, { giz: '#FFFFFF' });
    expect(p.map(q => q.cor)).toEqual(['#FFFFFF', '#123456']);
    expect(emD([[0, 0], [1.26, 0], [1, 1]])).toBe('M0 0L1.3 0L1 1Z');
  });
});

describe('tintas', () => {
  it('as três luzes têm as mesmas tintas, e o dia passa de uma para a outra', () => {
    expect(Object.keys(TARDE)).toEqual(Object.keys(DIA)); expect(Object.keys(NOITE)).toEqual(Object.keys(DIA));
    expect(paletaEm(0)).toBe(DIA); expect(paletaEm(1)).toBe(TARDE); expect(paletaEm(2)).toBe(NOITE);
    expect(paletaEm(0.5).serraL).not.toBe(DIA.serraL);
  });

  it('uma prova a uma só tinta vai da escura à clara sem trocar a ordem', () => {
    const p = prova({ preto: '#000000', cinza: '#777777', branco: '#FFFFFF' }, '#102030', '#D0E0F0');
    expect(p.preto).toBe('#102030'); expect(p.branco).toBe('#d0e0f0');
    expect(p.cinza > p.preto && p.cinza < p.branco).toBe(true);
  });
});

describe('nada fica por desenhar', () => {
  it('cada objeto dos desafios tem desenho à hora da sua cena', () => {
    for (const d of Object.values(desafios).filter(x => x.tipo === 'cena')) {
      expect(LUZ[d.cenario], d.cenario).toBeTypeOf('number');
      for (const o of [...d.decor, ...d.alvos]) { const c = coisa(o.s, o.cor, d.cenario, 0); expect(c.pecas.length, `${d.cenario}: ${o.s}`).toBeGreaterThan(0); expect(finito(c.pecas), o.s).toBe(true); }
    }
  });

  it('cada zona e cada insígnia tem as duas versões', () => {
    for (const { id } of ZONAS) for (const v of ['cor', 'prova']) expect(finito(MARCO[id][v]) && MARCO[id][v].length > 0, `${id} ${v}`).toBe(true);
    for (const { id } of INSIGNIAS) { expect(INSIGNIA[id].ganha.length, id).toBeGreaterThan(0); for (const p of Object.values(INSIGNIA[id].porGanhar)) expect(finito(p) && p.length > 0, id).toBe(true); }
  });
});

describe('mapa da encosta', () => {
  for (const estreito of [false, true]) it(`tem as nove parcelas, com as plantas dentro do papel (${estreito ? 'telemóvel' : 'ecrã largo'})`, () => {
    const m = mapaDaEncosta(estreito);
    expect(m.parcelas).toHaveLength(POLIGONOS.length);
    for (const p of m.parcelas) {
      const P = pontos(p.forma), xs = P.map(q => q[0]), ys = P.map(q => q[1]);
      expect(p.centro[0]).toBeGreaterThan(Math.min(...xs)); expect(p.centro[0]).toBeLessThan(Math.max(...xs));
      expect(p.plantas.length).toBeGreaterThan(3);
      expect(p.plantas.every(({ p: [x, y] }) => x > Math.min(...xs) && x < Math.max(...xs) && y > Math.min(...ys) && y < Math.max(...ys))).toBe(true);
    }
    expect(finito([...m.fundo, ...m.estrada, ...m.parcelas.flatMap(p => p.relevo)])).toBe(true);
  });

  it('mostra o que cresce em cada parcela, o combustível e o fogo', () => {
    const m = mapaDaEncosta(), [q] = novaEncosta().parcelas, nomes = o => new Set(vegetacao(m.parcelas[q.id], { ...q, ...o.q }, { ardida: false, arde: false, escala: 1, ...o }).map(v => v.nome));
    for (const tipo of ['mato', 'eucalipto', 'pinhal', 'autoctone']) expect(nomes({ q: { tipo, comb: 60 } }).has(tipo)).toBe(true);
    expect(nomes({ q: { comb: 60 } }).has('seco')).toBe(true); expect(nomes({ q: { comb: 0 } }).has('seco')).toBe(false);
    expect(nomes({ arde: true }).has('chama')).toBe(true);
    expect([...nomes({ ardida: true })]).toEqual(['ardido']);
    for (const t of Object.keys(TIPOS)) { expect(CHAO[t]).toMatch(/^#/); expect(PLANTAS[t].length).toBeGreaterThan(0); }
  });
});
