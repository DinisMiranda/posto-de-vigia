/* Store do Diário da Época (GDD, secção 11.1). */
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useVigiaStore } from '../src/stores/vigia.js';
import { useEpocaStore } from '../src/stores/epoca.js';
import { INSIGNIAS } from '../src/logica/regras.js';

/** Abre todos os episódios: nível Guardião, zonas concluídas e o Observatório consultado. */
function prepararGuardiao() {
  const v = useVigiaStore();
  v.nivel = 'guardiao';
  for (const z of v.zonas) z.estado = 'concluida';
  v.consultasObservatorio = { merendas: 1 };
  return v;
}

/** Joga uma sequência de escolhas, passando cada resposta com "Seguir". */
function jogar(e, ops) {
  for (const op of ops) {
    expect(e.escolher(op), `${e.estado.no} ${op}`).not.toBe(false);
    if (e.pendente) e.seguir();
  }
}

describe('store epoca', () => {
  beforeEach(() => { localStorage.clear(); setActivePinia(createPinia()); });

  it('o episódio 1 só abre no nível Vigilante', () => {
    const e = useEpocaStore();
    expect(e.aberto).toBe(false);
    expect(e.escolher('A')).toBe(false);
    useVigiaStore().nivel = 'vigilante';
    expect(e.aberto).toBe(true);
  });

  it('mostra a resposta antes de mudar de nó e guarda a variação', () => {
    prepararGuardiao();
    const e = useEpocaStore();
    e.escolher('B');
    expect(e.estado.no).toBe('NO_01');
    expect(e.pendente).toMatchObject({ opcao: 'B', seguinte: 'NO_02B' });
    expect(e.variacao).toEqual({ orcamento: -500, confianca: 10, risco: -5 });
    expect(e.escolher('A')).toBe(false); // não escolhe duas vezes
    e.seguir();
    expect(e.estado.no).toBe('NO_02B');
  });

  it('a opção do Observatório fica bloqueada sem consultas', () => {
    const v = prepararGuardiao();
    v.consultasObservatorio = {};
    const e = useEpocaStore();
    jogar(e, ['A']);
    expect(e.opcoes[0]).toMatchObject({ disponivel: false, motivo: 'Consulta primeiro o Observatório.' });
    expect(e.escolher('A')).toBe(false);
  });

  it('dá o Outro Verão ao segundo final diferente, e só aí', () => {
    const v = prepararGuardiao();
    const e = useEpocaStore();
    expect(INSIGNIAS.map(i => i.id)).toContain('outro-verao');
    jogar(e, ['A', 'A', 'A', 'A', 'A']);
    expect(e.estado.no).toBe('FIM_1');
    jogar(e, ['A']);
    expect(e.estado.no).toBe('NO_07');
    expect(v.insignias).not.toContain('outro-verao');
    jogar(e, ['A']); // voltar a março
    expect(e.estado.no).toBe('NO_01');
    expect(e.estado.historico).toEqual([]);
    jogar(e, ['A', 'A', 'A', 'A', 'A']); // o mesmo final não conta
    expect(v.insignias).not.toContain('outro-verao');
    jogar(e, ['A', 'A', 'C', 'B', 'C', 'B', 'C', 'B']); // setembro, março e outro caminho
    expect(e.estado.no).toBe('FIM_4');
    expect(e.finaisVistos).toEqual(['FIM_1', 'FIM_4']);
    expect(v.insignias).toContain('outro-verao');
    expect(v.pontosVigilancia).toBe(0); // as escolhas não dão pontos
  });

  it('o cartão sai do balanço sem recomeçar', () => {
    prepararGuardiao();
    const e = useEpocaStore();
    jogar(e, ['A', 'A', 'A', 'A', 'A', 'A']);
    expect(e.escolher('B')).toBe('cartao');
    expect(e.estado.no).toBe('NO_07');
  });

  it('guarda o progresso e aguenta dados estragados', async () => {
    prepararGuardiao();
    jogar(useEpocaStore(), ['C']);
    await Promise.resolve();
    const guardado = JSON.parse(localStorage.getItem('posto-de-vigia:epoca:v1'));
    expect(guardado.estado.no).toBe('NO_02C');
    setActivePinia(createPinia());
    expect(useEpocaStore().estado.no).toBe('NO_02C');
    localStorage.setItem('posto-de-vigia:epoca:v1', '{"estado":{"no":"NO_99"},"finaisVistos":"x"}');
    setActivePinia(createPinia());
    const e = useEpocaStore();
    expect(e.estado.no).toBe('NO_01');
    expect(e.finaisVistos).toEqual([]);
  });

  it('ver o cartão não mexe no histórico', () => {
    prepararGuardiao();
    const e = useEpocaStore();
    jogar(e, ['A', 'A', 'A', 'A', 'A', 'A']);
    const n = e.estado.historico.length;
    e.escolher('B'); e.escolher('B');
    expect(e.estado.historico.length).toBe(n);
  });

  it('recupera de um pendente inválido e de variáveis ou aplicados estragados', () => {
    prepararGuardiao();
    localStorage.setItem('posto-de-vigia:epoca:v1', JSON.stringify({
      estado: { no: 'NO_01', variaveis: { risco: 55 }, marcas: {}, adiados: [], historico: [], aplicados: null },
      pendente: { opcao: 'Z', seguinte: 'NO_02A', efeitos: {} },
    }));
    setActivePinia(createPinia()); prepararGuardiao();
    const e = useEpocaStore();
    expect(e.pendente).toBe(null);
    expect(e.estado.variaveis.orcamento).toBe(2500);
    expect(e.chegaram).toEqual([]);
    expect(e.escolher('B')).toBe(true);
  });

  it('mantém um pendente válido depois de recarregar', async () => {
    prepararGuardiao();
    useEpocaStore().escolher('C');
    await Promise.resolve();
    setActivePinia(createPinia()); prepararGuardiao();
    const e = useEpocaStore();
    expect(e.pendente).toMatchObject({ opcao: 'C', seguinte: 'NO_02C' });
    e.seguir();
    expect(e.estado.no).toBe('NO_02C');
  });

  it('avisa quando não consegue guardar', async () => {
    prepararGuardiao();
    const e = useEpocaStore();
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new Error('cheio'); };
    e.escolher('C');
    await Promise.resolve();
    Storage.prototype.setItem = original;
    expect(e.semGuardar).toBe(true);
  });

  it('o recomeçar geral apaga o diário', () => {
    prepararGuardiao();
    const e = useEpocaStore();
    jogar(e, ['A', 'A', 'A', 'A', 'A']);
    e.reiniciar();
    expect(e.estado.no).toBe('NO_01');
    expect(e.finaisVistos).toEqual([]);
  });
});
