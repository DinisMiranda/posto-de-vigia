/* Regras acrescentadas ou mudadas no GDD v6 (secções 1.1, 2.1, 4.2, 5.2, 6.2, 7.1 e 7.2). */
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useVigiaStore } from '../src/stores/vigia.js';
import { DESAFIOS, INSIGNIAS, resumoZona, avaliarPerguntaTrilho } from '../src/logica/regras.js';

const TODOS = Object.keys(DESAFIOS);
/** Conclui desafios com poucos pontos (sem chegar aos 240). */
const concluirComPoucos = (s, ids, pontos = 10) => {
  for (const id of ids) s.concluirDesafio(id, { acertos: 1, pistas: 1, pontos });
};

describe('GDD v6', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  describe('insígnia Conhecedor da Serra', () => {
    it('substitui a Guardião da Floresta', () => {
      const ids = INSIGNIAS.map(i => i.id);
      expect(ids).toContain('conhecedor-serra');
      expect(ids).not.toContain('guardiao-floresta');
      expect(INSIGNIAS.find(i => i.id === 'conhecedor-serra').nome).toBe('Conhecedor da Serra');
    });

    it('pede as cinco zonas e os 240 pontos', () => {
      const s = useVigiaStore();
      concluirComPoucos(s, TODOS); // 10 desafios × 10 = 100 pontos
      expect(s.zonasConcluidas).toBe(5);
      expect(s.insignias).not.toContain('conhecedor-serra');
      s.adicionarPontos(140);
      expect(s.pontosVigilancia).toBe(240);
      expect(s.insignias).toContain('conhecedor-serra');
    });

    it('também chega pelos pontos do desafio final', () => {
      const s = useVigiaStore();
      concluirComPoucos(s, TODOS, 20); // 200 pontos
      expect(s.insignias).not.toContain('conhecedor-serra');
      s.registarDesafioFinal(4); // +40
      expect(s.insignias).toContain('conhecedor-serra');
    });

    it('não é anunciada duas vezes', () => {
      const s = useVigiaStore();
      concluirComPoucos(s, TODOS, 30);
      s.adicionarPontos(10);
      s.adicionarPontos(10);
      expect(s.novidades.filter(n => n.id === 'conhecedor-serra')).toHaveLength(1);
      expect(s.insignias.filter(i => i === 'conhecedor-serra')).toHaveLength(1);
    });
  });

  describe('Avançar sem a pontuação', () => {
    it('não está disponível sem as zonas do nível', () => {
      const s = useVigiaStore();
      expect(s.podeAvancar).toBe(false);
      expect(s.avancarSemPontuacao()).toBe(false);
      expect(s.nivel).toBe('visitante');
    });

    it('passa a Vigilante com o parque de merendas concluído e menos de 40 pontos', () => {
      const s = useVigiaStore();
      s.registarQuizInicial(2);
      concluirComPoucos(s, ['merendas-cena', 'merendas-escolha']); // 20 pontos
      expect(s.nivel).toBe('visitante');
      expect(s.podeAvancar).toBe(true);
      expect(s.avancarSemPontuacao()).toBe(true);
      expect(s.nivel).toBe('vigilante');
      expect(s.avancosSemPontuacao).toEqual(['vigilante']);
      expect(s.estados.campismo).toBe('por-explorar');
      expect(s.novidades.some(n => n.tipo === 'nivel' && n.id === 'vigilante')).toBe(true);
      expect(s.podeAvancar).toBe(false);
    });

    it('passa a Guardião sem os 240, mas a insígnia continua a pedir os pontos', () => {
      const s = useVigiaStore();
      concluirComPoucos(s, TODOS, 20); // 200 pontos
      expect(s.nivel).toBe('vigilante');
      expect(s.avancarSemPontuacao()).toBe(true);
      expect(s.nivel).toBe('guardiao');
      expect(s.eGuardiao).toBe(true);
      expect(s.insignias).not.toContain('conhecedor-serra');
      s.adicionarPontos(40);
      expect(s.insignias).toContain('conhecedor-serra');
    });

    it('é guardado e apagado ao recomeçar', async () => {
      const s = useVigiaStore();
      concluirComPoucos(s, ['merendas-cena', 'merendas-escolha']);
      s.avancarSemPontuacao();
      await new Promise(r => setTimeout(r));
      expect(JSON.parse(localStorage.getItem('posto-de-vigia:v1')).avancosSemPontuacao).toEqual(['vigilante']);
      s.reiniciar();
      expect(s.avancosSemPontuacao).toEqual([]);
    });
  });

  describe('pontos (exemplos do GDD 5.2)', () => {
    it('a Rita passa a Vigilante com 30 + 25 = 55 pontos', () => {
      const s = useVigiaStore();
      s.registarQuizInicial(3);
      s.concluirDesafio('merendas-cena', { acertos: 3, pistas: 1, pontos: 30 });
      s.concluirDesafio('merendas-escolha', { acertos: 2, pistas: 0, pontos: 25 });
      expect(s.pontosVigilancia).toBe(55);
      expect(s.nivel).toBe('vigilante');
    });

    it('repetir no modo difícil só soma a diferença', () => {
      const s = useVigiaStore();
      s.concluirDesafio('merendas-cena', { acertos: 3, pistas: 0, pontos: 35 });
      s.concluirDesafio('merendas-cena', { acertos: 3, pistas: 0, pontos: 40, dificil: true });
      expect(s.pontosVigilancia).toBe(40);
    });
  });

  describe('Observatório', () => {
    it('a frase-resumo dá o risco, a classe e o fator que mais pesa', () => {
      expect(resumoZona('trilho')).toMatchObject({ risco: 66, classe: 'Muito elevado', fator: 'combustivel' });
      expect(resumoZona('merendas')).toMatchObject({ risco: 52, classe: 'Elevado', fator: 'visitantes' });
    });

    it('a pergunta do trilho pede pelo menos dois dos três fatores certos', () => {
      expect(avaliarPerguntaTrilho(['combustivel', 'declive'])).toBe(true);
      expect(avaliarPerguntaTrilho(['combustivel', 'declive', 'vigilancia'])).toBe(true);
      expect(avaliarPerguntaTrilho(['vigilancia'])).toBe(false);
      expect(avaliarPerguntaTrilho(['combustivel', 'declive', 'visitantes'])).toBe(false);
    });

    it('a store regista a resposta sem dar pontos', () => {
      const s = useVigiaStore();
      expect(s.responderPerguntaTrilho(['combustivel', 'vigilancia'])).toBe(true);
      expect(s.perguntaTrilho).toMatchObject({ acertou: true, tentativas: 1 });
      s.responderPerguntaTrilho(['visitantes']);
      expect(s.perguntaTrilho).toMatchObject({ acertou: true, tentativas: 2 });
      expect(s.pontosVigilancia).toBe(0);
    });
  });

  describe('progresso antigo', () => {
    it('tira a insígnia antiga a quem não tem os 240 pontos', () => {
      localStorage.setItem('posto-de-vigia:v1', JSON.stringify({ pontosVigilancia: 100, insignias: ['guardiao-floresta'] }));
      const s = useVigiaStore();
      expect(s.insignias).toEqual([]);
    });

    it('converte-a em Conhecedor da Serra, sem a anunciar, a quem tem as zonas e os pontos', () => {
      localStorage.setItem('posto-de-vigia:v1', JSON.stringify({
        pontosVigilancia: 250, nivel: 'guardiao', desafiosConcluidos: TODOS, insignias: ['guardiao-floresta', 'observador'],
      }));
      const s = useVigiaStore();
      expect(s.insignias).toEqual(['conhecedor-serra', 'observador']);
      expect(s.novidades).toEqual([]);
    });
  });
});
