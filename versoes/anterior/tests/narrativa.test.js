/* Diário da Época (GDD, Parte B): os dados da narrativa e a lógica pura que os percorre. */
import { describe, it, expect } from 'vitest';
import narrativa from '../src/dados/narrativa.json';
import {
  NOS, noPorId, estadoInicial, aplicarEfeitos, cumpre, disponibilidade, escolher, entrar, textoDoNo, episodioAberto,
} from '../src/logica/narrativa.js';

// Tabela 9.2 do GDD: os efeitos imediatos de cada opção
const TABELA = {
  NO_01: { A: { orcamento: -1500, confianca: -10 }, B: { orcamento: -500, confianca: 10, risco: -5 }, C: {} },
  NO_02A: { A: { confianca: 10 }, B: { orcamento: -300, confianca: 15 }, C: { confianca: -5 } },
  NO_02B: { A: { orcamento: -300, risco: -5 }, B: {} },
  NO_02C: { A: { orcamento: -1000 }, B: {} },
  NO_03: { A: { risco: -5, confianca: 10 }, B: { risco: -5, confianca: -15 }, C: { risco: 10, confianca: 5 } },
  NO_03C: { A: { risco: -5 }, B: { risco: 5 } },
  NO_04: { A: { risco: -10, confianca: -10 }, B: { orcamento: -200, risco: -10, confianca: 5 }, C: { risco: 15 } },
  NO_05: { A: { risco: -5 }, B: { confianca: 5 }, C: { risco: -10 } },
};

const palavras = paragrafos => paragrafos.join(' ').split(/\s+/).filter(Boolean).length;

/** Joga uma sequência de opções a partir de março e devolve o estado e o nó final. */
function jogar(opcoes, ctx = { consultas: 1 }) {
  let estado = estadoInicial();
  for (const op of opcoes) {
    const r = escolher(estado, estado.no, op, ctx);
    expect(r.ok, `${estado.no} ${op}: ${r.motivo || ''}`).toBe(true);
    estado = entrar(r.estado, r.seguinte);
  }
  return estado;
}

describe('dados da narrativa', () => {
  it('tem os 13 nós do GDD', () => {
    expect(NOS.map(n => n.id).sort()).toEqual(
      ['FIM_1', 'FIM_2', 'FIM_3', 'FIM_4', 'NO_01', 'NO_02A', 'NO_02B', 'NO_02C', 'NO_03', 'NO_03C', 'NO_04', 'NO_05', 'NO_07'].sort(),
    );
  });

  it('todos os destinos existem', () => {
    for (const no of NOS) for (const o of no.opcoes) {
      if (['final', 'cartao'].includes(o.seguinte)) continue;
      expect(noPorId(o.seguinte), `${no.id} ${o.id} → ${o.seguinte}`).toBeTruthy();
    }
    for (const f of noPorId('NO_05').finais) expect(noPorId(f.seguinte)).toBeTruthy();
  });

  it('os efeitos imediatos são os da tabela 9.2', () => {
    for (const [no, ops] of Object.entries(TABELA)) {
      for (const [id, efeitos] of Object.entries(ops)) {
        expect(noPorId(no).opcoes.find(o => o.id === id).efeitos, `${no} ${id}`).toEqual(efeitos);
      }
    }
  });

  it('segue as regras de escrita da secção 10.1', () => {
    for (const no of NOS) {
      for (const texto of [no.texto, ...(no.variantes || []).map(v => v.texto)]) {
        expect(palavras(texto), no.id).toBeLessThanOrEqual(60);
        expect(texto.length, no.id).toBeGreaterThanOrEqual(2);
        expect(texto.length, no.id).toBeLessThanOrEqual(3);
      }
      expect(no.opcoes.map(o => o.id)).toEqual(['A', 'B', 'C'].slice(0, no.opcoes.length));
      for (const o of no.opcoes) expect(['Sim', 'Não', 'Continuar']).not.toContain(o.rotulo);
    }
  });

  it('cada episódio tem uma regra de abertura', () => {
    expect(narrativa.episodios.map(e => e.numero)).toEqual([1, 2, 3, 4]);
    for (const no of NOS) expect([1, 2, 3, 4]).toContain(no.episodio);
  });
});

describe('lógica da narrativa', () => {
  it('começa com os valores do GDD', () => {
    expect(estadoInicial()).toMatchObject({
      no: 'NO_01', variaveis: { risco: 55, orcamento: 2500, resiliencia: 35, confianca: 50 },
      marcas: { mosaico: false, vigiaExtra: false, susto: false }, adiados: [],
    });
  });

  it('mantém as variáveis entre 0 e 100 e o orçamento acima de 0', () => {
    expect(aplicarEfeitos({ risco: 95, orcamento: 100, resiliencia: 5, confianca: 50 }, { risco: 15, orcamento: -300, resiliencia: -35 }))
      .toEqual({ risco: 100, orcamento: 0, resiliencia: 0, confianca: 50 });
  });

  it('avalia condições sobre marcas, variáveis e consultas', () => {
    const ctx = { marcas: { mosaico: true }, variaveis: { risco: 40, confianca: 55 }, consultas: 0 };
    expect(cumpre({ mosaico: true, risco: { max: 49 } }, ctx)).toBe(true);
    expect(cumpre({ mosaico: false }, ctx)).toBe(false);
    expect(cumpre({ confianca: { min: 50 } }, ctx)).toBe(true);
    expect(cumpre({ observatorio: 1 }, ctx)).toBe(false);
  });

  it('mostra porque é que uma opção está bloqueada', () => {
    const estado = estadoInicial();
    const semObs = disponibilidade(noPorId('NO_02A').opcoes[0], estado, { consultas: 0 });
    expect(semObs).toEqual({ disponivel: false, motivo: 'Consulta primeiro o Observatório.' });
    const pobre = { ...estado, variaveis: { ...estado.variaveis, orcamento: 100 } };
    expect(disponibilidade(noPorId('NO_04').opcoes[1], pobre, {})).toEqual({ disponivel: false, motivo: 'Faltam 100 €' });
    expect(escolher({ ...estado, no: 'NO_02A' }, 'NO_02A', 'A', { consultas: 0 }).ok).toBe(false);
  });

  it('não deixa escolher fora do nó atual', () => {
    expect(escolher(estadoInicial(), 'NO_03', 'A', {}).ok).toBe(false);
  });

  it('a faixa de março só mexe no risco e na resiliência em agosto', () => {
    let e = estadoInicial();
    const r = escolher(e, 'NO_01', 'A', {});
    expect(r.estado.variaveis).toMatchObject({ risco: 55, resiliencia: 35, orcamento: 1000, confianca: 40 });
    expect(r.estado.marcas.mosaico).toBe(true);
    e = entrar(r.estado, 'NO_02A');
    expect(e.variaveis.risco).toBe(55);
    e = entrar({ ...e, no: 'NO_04' }, 'NO_05');
    expect(e.variaveis).toMatchObject({ risco: 40, resiliencia: 55 });
    expect(e.adiados).toEqual([]);
    expect(e.aplicados.map(a => a.legenda)).toContain('A faixa que plantaste em março');
  });

  it('o segundo vigia faz descer o risco 10 em agosto', () => {
    const e = jogar(['C', 'A', 'A', 'A']); // até NO_05
    expect(e.no).toBe('NO_05');
    expect(e.marcas.vigiaExtra).toBe(true);
    expect(e.variaveis.risco).toBe(55 - 5 - 10 - 10);
  });

  describe('os quatro finais', () => {
    it('FIM_1: com a faixa e o risco baixo, o fogo para no souto', () => {
      const e = jogar(['A', 'A', 'A', 'A', 'A']);
      expect(e.no).toBe('FIM_1');
      expect(e.variaveis).toMatchObject({ risco: 20, resiliencia: 65 });
    });

    it('FIM_2: com a faixa e o risco alto; sem confiança não há ajuda', () => {
      let e = jogar(['A', 'C', 'C', 'B', 'C']);
      expect(e.no).toBe('NO_05');
      expect(disponibilidade(noPorId('NO_05').opcoes[2], e, {})).toEqual({ disponivel: false, motivo: 'Pouca gente te atende o telefone.' });
      e = entrar(escolher(e, 'NO_05', 'A', {}).estado, 'final');
      expect(e.no).toBe('FIM_2');
      expect(e.variaveis.risco).toBe(65);
      expect(textoDoNo(noPorId('FIM_2'), e).join(' ')).toMatch(/cinzas/);
    });

    it('FIM_3: sem a faixa e com o risco baixo, ninguém se magoa', () => {
      const e = jogar(['B', 'A', 'A', 'B', 'C']);
      expect(e.no).toBe('FIM_3');
      expect(e.variaveis).toMatchObject({ risco: 20, resiliencia: 15 });
    });

    it('FIM_4: sem a faixa e com o risco alto', () => {
      const e = jogar(['C', 'B', 'C', 'B', 'C', 'B']);
      expect(e.no).toBe('FIM_4');
      expect(e.variaveis).toMatchObject({ risco: 85, resiliencia: 0 });
    });

    it('todos os finais levam ao balanço de setembro', () => {
      const e = jogar(['A', 'A', 'A', 'A', 'A', 'A']);
      expect(e.no).toBe('NO_07');
    });
  });

  it('o balanço muda com a confiança', () => {
    const no = noPorId('NO_07');
    expect(textoDoNo(no, { marcas: {}, variaveis: { confianca: 60 } }).join(' ')).toMatch(/vizinhos/);
    expect(textoDoNo(no, { marcas: {}, variaveis: { confianca: 30 } }).join(' ')).not.toMatch(/vizinhos/);
  });

  it('os episódios abrem com o progresso no mapa', () => {
    const [e1, e2, e3, e4] = narrativa.episodios;
    const ctx = (nivel, estados = {}) => ({ nivel, estados });
    expect(episodioAberto(e1, ctx('visitante'))).toBe(false);
    expect(episodioAberto(e1, ctx('vigilante'))).toBe(true);
    expect(episodioAberto(e2, ctx('vigilante', { campismo: 'concluida', trilho: 'por-explorar' }))).toBe(false);
    expect(episodioAberto(e2, ctx('vigilante', { campismo: 'concluida', trilho: 'concluida' }))).toBe(true);
    expect(episodioAberto(e3, ctx('vigilante', { floresta: 'bloqueada' }))).toBe(false);
    expect(episodioAberto(e3, ctx('vigilante', { floresta: 'por-explorar' }))).toBe(true);
    expect(episodioAberto(e4, ctx('vigilante'))).toBe(false);
    expect(episodioAberto(e4, ctx('guardiao'))).toBe(true);
  });
});
