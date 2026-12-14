/* Diário da Época (GDD, secções 9 a 11): lógica pura da narrativa ramificada.
   Nada aqui conhece o Vue nem o localStorage; a store epoca.js guarda o estado e chama estas funções. */
import narrativa from '../dados/narrativa.json';

export const NOS = narrativa.nos;
export const EPISODIOS = narrativa.episodios;
export const VARIAVEIS = narrativa.variaveis;
export const noPorId = id => NOS.find(n => n.id === id);

const ORDEM_NIVEIS = ['visitante', 'vigilante', 'guardiao'];
const MARCAS = Object.keys(narrativa.inicial.marcas);

export function estadoInicial() {
  return {
    no: narrativa.inicial.no,
    variaveis: { ...narrativa.inicial.variaveis },
    marcas: { ...narrativa.inicial.marcas },
    adiados: [],
    aplicados: [],
    historico: [],
  };
}

/** Soma os efeitos às variáveis: 0 a 100 para as escalas, e o orçamento nunca fica negativo. */
export function aplicarEfeitos(variaveis, efeitos = {}) {
  const out = { ...variaveis };
  for (const [k, v] of Object.entries(efeitos)) {
    const novo = (out[k] ?? 0) + v;
    out[k] = k === 'orcamento' ? Math.max(0, novo) : Math.min(100, Math.max(0, novo));
  }
  return out;
}

/** Condição sobre marcas (true/false), variáveis ({min, max}) e consultas ao Observatório. */
export function cumpre(cond = {}, { marcas = {}, variaveis = {}, consultas = 0 } = {}) {
  return Object.entries(cond).every(([k, v]) => {
    if (k === 'observatorio') return consultas >= v;
    if (MARCAS.includes(k)) return Boolean(marcas[k]) === v;
    const valor = variaveis[k] ?? 0;
    return (v.min === undefined || valor >= v.min) && (v.max === undefined || valor <= v.max);
  });
}

const contexto = (estado, ctx = {}) => ({ marcas: estado.marcas, variaveis: estado.variaveis, consultas: ctx.consultas ?? 0 });

/** Diz se a opção pode ser escolhida e, se não, porquê (o motivo aparece no botão). */
export function disponibilidade(opcao, estado, ctx = {}) {
  if (opcao.requer && !cumpre(opcao.requer, contexto(estado, ctx))) return { disponivel: false, motivo: opcao.bloqueada };
  const custo = -(opcao.efeitos?.orcamento ?? 0);
  if (custo > estado.variaveis.orcamento) return { disponivel: false, motivo: `Faltam ${custo - estado.variaveis.orcamento} €` };
  return { disponivel: true };
}

/** Aplica uma escolha. Não muda de nó: devolve o destino, para a interface mostrar primeiro a resposta. */
export function escolher(estado, noId, opcaoId, ctx = {}) {
  const no = noPorId(noId);
  const opcao = no?.opcoes.find(o => o.id === opcaoId);
  if (!opcao || estado.no !== noId) return { ok: false, motivo: 'Esta escolha não pertence ao momento atual.' };
  const d = disponibilidade(opcao, estado, ctx);
  if (!d.disponivel) return { ok: false, motivo: d.motivo };

  const novo = {
    ...estado,
    variaveis: aplicarEfeitos(estado.variaveis, opcao.efeitos),
    marcas: { ...estado.marcas, ...(opcao.marcas || {}) },
    adiados: [...estado.adiados, ...(opcao.adiados || [])],
    historico: [...estado.historico, { no: noId, opcao: opcaoId, efeitos: opcao.efeitos || {} }],
  };
  return { ok: true, estado: novo, seguinte: opcao.seguinte, opcao };
}

/** O final de agosto depende da marca mosaico e do risco que chegou até à escolha em NO_05. */
export function finalDe(estado) {
  return noPorId('NO_05').finais.find(f => cumpre(f.se, contexto(estado))).seguinte;
}

/** Entra num nó: aplica os efeitos adiados para ele e os efeitos de chegada (dos finais). */
export function entrar(estado, id) {
  const destino = id === 'final' ? finalDe(estado) : id;
  const no = noPorId(destino);
  let variaveis = estado.variaveis;
  const chegam = estado.adiados.filter(a => a.em === destino);
  for (const a of chegam) variaveis = aplicarEfeitos(variaveis, a.efeitos);
  if (no.aoEntrar) variaveis = aplicarEfeitos(variaveis, no.aoEntrar);
  return {
    ...estado,
    no: destino,
    variaveis,
    adiados: estado.adiados.filter(a => a.em !== destino),
    aplicados: [...estado.aplicados, ...chegam],
  };
}

/** O texto base do nó, ou a primeira variante cujas condições se cumprem. */
export function textoDoNo(no, estado) {
  const v = (no.variantes || []).find(x => cumpre(x.se, contexto(estado)));
  return v ? v.texto : no.texto;
}

/** Os episódios abrem com o progresso no mapa do Bloco 1. */
export function episodioAberto(episodio, { nivel = 'visitante', estados = {} }) {
  const a = episodio.abre;
  if (a.tipo === 'nivel') return ORDEM_NIVEIS.indexOf(nivel) >= ORDEM_NIVEIS.indexOf(a.min);
  if (a.tipo === 'zonas') return a.de.filter(z => estados[z] === 'concluida').length >= a.min;
  if (a.tipo === 'zonaAberta') return Boolean(estados[a.zona]) && estados[a.zona] !== 'bloqueada';
  return false;
}
