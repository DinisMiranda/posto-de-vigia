/* Estado do Diário da Época (GDD, secção 11.1). Lê a store do vigia para saber que episódios estão
   abertos e se o Observatório já foi consultado; só escreve nela para dar a insígnia «Outro Verão». */
import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { useVigiaStore } from './vigia.js';
import * as N from '../logica/narrativa.js';

const CHAVE = 'posto-de-vigia:epoca:v1';

function ler() {
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE));
    return g && typeof g === 'object' ? g : null;
  } catch { return null; }
}

/** Aceita só um estado guardado que ainda faça sentido com os dados atuais; completa o que faltar. */
function restaurar(e) {
  const ini = N.estadoInicial();
  if (!e || typeof e !== 'object' || !N.noPorId(e.no)) return ini;
  const lista = v => (Array.isArray(v) ? v : []);
  const numeros = Object.fromEntries(Object.entries(e.variaveis || {}).filter(([, v]) => Number.isFinite(v)));
  return {
    no: e.no,
    variaveis: { ...ini.variaveis, ...numeros },
    marcas: { ...ini.marcas, ...(e.marcas && typeof e.marcas === 'object' ? e.marcas : {}) },
    adiados: lista(e.adiados), aplicados: lista(e.aplicados), historico: lista(e.historico),
  };
}

/** Um pendente só vale se for uma opção com resposta do nó guardado. */
function pendenteValido(p, estado) {
  const opcao = p && N.noPorId(estado.no).opcoes.find(o => o.id === p.opcao);
  return opcao?.resposta ? { opcao: opcao.id, seguinte: opcao.seguinte, efeitos: opcao.efeitos || {} } : null;
}

const diferenca = (antes, depois) => Object.fromEntries(
  Object.keys(depois).map(k => [k, depois[k] - (antes[k] ?? 0)]).filter(([, v]) => v !== 0),
);

export const useEpocaStore = defineStore('epoca', () => {
  const vigia = useVigiaStore();
  const guardado = ler() || {};

  const estado = ref(restaurar(guardado.estado));
  /** Finais já vistos, em qualquer época (dois diferentes dão a insígnia). */
  const finaisVistos = ref(Array.isArray(guardado.finaisVistos) ? guardado.finaisVistos : []);
  /** Escolha feita no nó atual, à espera de "Seguir": guarda a resposta para a mostrar. */
  const pendente = ref(pendenteValido(guardado.pendente, estado.value));
  /** O que mudou nas variáveis com o último passo, para as setas do painel. */
  const variacao = ref(guardado.variacao && typeof guardado.variacao === 'object' ? guardado.variacao : {});
  /** O navegador recusou guardar (modo privado, sem espaço): a vista avisa. */
  const semGuardar = ref(false);

  // ---------- getters ----------
  const no = computed(() => N.noPorId(estado.value.no));
  const episodio = computed(() => N.EPISODIOS.find(e => e.numero === no.value.episodio));
  const contextoVigia = computed(() => ({ nivel: vigia.nivel, estados: vigia.estados }));
  const aberto = computed(() => N.episodioAberto(episodio.value, contextoVigia.value));
  const consultas = computed(() => Object.values(vigia.consultasObservatorio || {}).filter(n => n > 0).length);
  const texto = computed(() => N.textoDoNo(no.value, estado.value));
  const opcoes = computed(() => no.value.opcoes.map(o => ({ ...o, ...N.disponibilidade(o, estado.value, { consultas: consultas.value }) })));
  /** Efeitos adiados que chegaram ao entrar no nó atual (a faixa de março, o segundo vigia). */
  const chegaram = computed(() => estado.value.aplicados.filter(a => a.em === estado.value.no));
  const comecou = computed(() => estado.value.historico.length > 0);

  // ---------- ações ----------
  function escolher(opcaoId) {
    if (pendente.value || !aberto.value) return false;
    // ir ao cartão ou voltar a março não é uma decisão da época: não entra no histórico
    const acao = no.value.opcoes.find(o => o.id === opcaoId && o.acao);
    if (acao) return seguir(acao);
    const antes = estado.value.variaveis;
    const r = N.escolher(estado.value, estado.value.no, opcaoId, { consultas: consultas.value });
    if (!r.ok) return false;
    estado.value = r.estado;
    variacao.value = diferenca(antes, r.estado.variaveis);
    // sem resposta para mostrar (os finais e o balanço), segue logo
    if (!r.opcao.resposta) return seguir(r.opcao);
    pendente.value = { opcao: opcaoId, seguinte: r.seguinte, efeitos: r.opcao.efeitos || {} };
    return true;
  }

  /** Passa ao nó seguinte. Devolve 'cartao' quando a escolha leva ao cartão «O que fazer». */
  function seguir(opcao = null) {
    const alvo = opcao || no.value.opcoes.find(o => o.id === pendente.value?.opcao);
    if (!alvo) return false;
    pendente.value = null;
    if (alvo.acao === 'cartao') return 'cartao';
    if (alvo.acao === 'recomecar') { recomecarEpoca(); return true; }
    const antes = estado.value.variaveis;
    estado.value = N.entrar(estado.value, alvo.seguinte);
    variacao.value = diferenca(antes, estado.value.variaveis);
    if (no.value.final) registarFinal(no.value.id);
    return true;
  }

  function registarFinal(id) {
    if (!finaisVistos.value.includes(id)) finaisVistos.value.push(id);
    if (finaisVistos.value.length >= 2) vigia.desbloquearInsignia('outro-verao');
  }

  /** Volta a março sem mexer nos pontos, níveis e zonas do mapa (NO_07, opção A). */
  function recomecarEpoca() {
    estado.value = N.estadoInicial();
    pendente.value = null;
    variacao.value = {};
  }

  /** O "Recomeçar" geral apaga também os finais vistos. */
  function reiniciar() {
    recomecarEpoca();
    finaisVistos.value = [];
  }

  watch([estado, finaisVistos, pendente, variacao], () => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({
        estado: estado.value, finaisVistos: finaisVistos.value, pendente: pendente.value, variacao: variacao.value,
      }));
      semGuardar.value = false;
    } catch { semGuardar.value = true; /* o diário continua a funcionar nesta sessão */ }
  }, { deep: true });

  return {
    estado, finaisVistos, pendente, variacao, semGuardar,
    no, episodio, aberto, consultas, texto, opcoes, chegaram, comecou,
    escolher, seguir, recomecarEpoca, reiniciar,
  };
});
