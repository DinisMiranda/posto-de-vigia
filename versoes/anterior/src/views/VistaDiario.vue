<script setup>
/* Diário da Época (GDD, secções 9 a 11): a narrativa ramificada, de março a setembro. */
import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, ArrowRight, Lock, RotateCcw } from 'lucide-vue-next';
import PainelEpoca from '../components/PainelEpoca.vue';
import { useEpocaStore } from '../stores/epoca.js';
import { EPISODIOS, VARIAVEIS, noPorId } from '../logica/narrativa.js';

const e = useEpocaStore();
const router = useRouter();
const tituloNo = ref(null);
const tituloFechado = ref(null);
const blocoResposta = ref(null);

const nomeVar = Object.fromEntries(VARIAVEIS.map(v => [v.id, v]));
// separa os milhares com espaço, como no texto («2 500 €»)
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
/** "risco −5, confiança +10" com os nomes por extenso */
function descrever(efeitos = {}) {
  const partes = Object.entries(efeitos).map(([k, v]) => `${nomeVar[k].nome.toLowerCase()} ${v > 0 ? '+' : '−'}${fmt(Math.abs(v))}${nomeVar[k].unidade}`);
  return partes.length ? partes.join(', ') : 'nenhuma variável muda';
}

const opcaoEscolhida = computed(() => e.pendente && e.no.opcoes.find(o => o.id === e.pendente.opcao));
const rotuloSeguir = computed(() => {
  const s = e.pendente?.seguinte;
  if (!s) return '';
  if (s === 'final') return 'Ver como acaba';
  return `Seguir para ${noPorId(s).chegada}`;
});

async function escolher(id) {
  const r = e.escolher(id);
  await nextTick();
  if (r === 'cartao') return router.push({ name: 'cartao' });
  (e.pendente ? blocoResposta.value : tituloNo.value)?.focus();
}

async function seguir() {
  e.seguir();
  await nextTick();
  // se o episódio seguinte ainda está fechado, o foco vai para o aviso
  (e.aberto ? tituloNo.value : tituloFechado.value)?.focus();
}

// ---------- balanço de setembro ----------
const decisoes = computed(() => e.estado.historico
  .map(h => {
    const no = noPorId(h.no);
    const opcao = no.opcoes.find(o => o.id === h.opcao);
    return { ...h, no, opcao, marco: h.no === 'NO_01' };
  })
  .filter(d => !d.no.final));
const finalVisto = computed(() => [...e.estado.historico].reverse().map(h => noPorId(h.no)).find(n => n.final)
  || (e.no.final ? e.no : null));
const ligacao = computed(() => (e.estado.marcas.mosaico
  ? 'Em março plantaste a faixa de folhosas. Só em agosto se viu o efeito: o risco desceu 15 e a resiliência subiu 20 quando o fogo lá chegou.'
  : 'Em março, a Meia Encosta ficou com o eucaliptal. Sem a faixa de folhosas, nenhuma escolha de julho ou de agosto chegava para o melhor final.'));
</script>

<template>
  <div class="vista-diario">
    <RouterLink class="voltar" :to="{ name: 'mapa' }"><ArrowLeft aria-hidden="true" /> Voltar ao mapa</RouterLink>
    <div class="cabecalho-vista">
      <div>
        <p class="etiqueta">Episódio {{ e.episodio.numero }} de {{ EPISODIOS.length }}: {{ e.episodio.titulo }}</p>
        <h2>Diário da Época</h2>
        <p class="lead">És o vigia novo. Decides pelos outros, de março a setembro, e só no fim se vê o que a primeira decisão mudou.</p>
      </div>
    </div>

    <p v-if="e.semGuardar" class="aviso-guardar" role="alert">Não conseguimos guardar o diário neste dispositivo. Podes continuar, mas não feches a página.</p>

    <div v-if="!e.aberto" class="papel fechado">
      <Lock aria-hidden="true" />
      <div>
        <h3 ref="tituloFechado" tabindex="-1">O episódio {{ e.episodio.numero }} ainda está fechado</h3>
        <p>{{ e.episodio.fechado }}</p>
        <RouterLink class="botao primario" :to="{ name: 'mapa' }">Ir para o mapa <ArrowRight aria-hidden="true" /></RouterLink>
      </div>
    </div>

    <div v-else class="grelha">
      <PainelEpoca class="lateral" />

      <article class="papel pagina" :aria-labelledby="'no-' + e.no.id">
        <p class="data">{{ e.no.momento }}. {{ e.no.local }}</p>
        <h3 :id="'no-' + e.no.id" ref="tituloNo" tabindex="-1">{{ e.no.titulo }}</h3>

        <p v-for="a in e.chegaram" :key="a.legenda" class="chegou">
          <strong>{{ a.legenda }}:</strong> {{ descrever(a.efeitos) }}.
        </p>

        <p v-for="(p, i) in e.texto" :key="i" class="texto">{{ p }}</p>

        <!-- balanço de setembro: as decisões em fila, com a de março sublinhada -->
        <template v-if="e.no.balanco">
          <ol class="linha-tempo">
            <li v-for="d in decisoes" :key="d.no.id + d.opcao.id" :class="{ marco: d.marco }">
              <span class="quando">{{ d.no.momento }}</span>
              <span class="o-que">{{ d.opcao.rotulo }}</span>
            </li>
            <li v-if="finalVisto" class="desfecho">
              <span class="quando">{{ finalVisto.momento }}</span>
              <span class="o-que">{{ finalVisto.titulo }}</span>
            </li>
          </ol>
          <p class="ligacao">{{ ligacao }}</p>
          <details class="numeros">
            <summary>Ver a tabela completa</summary>
            <table>
              <caption class="sr">Todas as decisões da época e o que mudaram</caption>
              <thead><tr><th scope="col">Momento</th><th scope="col">Escolha</th><th scope="col">Efeito imediato</th></tr></thead>
              <tbody>
                <tr v-for="d in decisoes" :key="'t' + d.no.id">
                  <td>{{ d.no.momento }}</td><td>{{ d.opcao.rotulo }}</td><td>{{ descrever(d.efeitos) }}</td>
                </tr>
              </tbody>
            </table>
            <p>Finais que já viste: {{ e.finaisVistos.length }} de 4. Com dois diferentes ganhas a insígnia Outro Verão.</p>
          </details>
        </template>

        <fieldset class="opcoes" :disabled="!!e.pendente">
          <legend class="sr">O que fazes?</legend>
          <button
            v-for="o in e.opcoes" :key="e.no.id + o.id" type="button" class="opcao"
            :class="{ escolhida: e.pendente?.opcao === o.id }"
            :disabled="!o.disponivel || !!e.pendente"
            :aria-describedby="o.disponivel || e.pendente ? null : 'motivo-' + o.id"
            :aria-pressed="e.pendente ? e.pendente.opcao === o.id : null"
            @click="escolher(o.id)"
          >
            <span class="letra" aria-hidden="true">{{ o.id }}</span>
            <span class="rotulo">
              <span>{{ o.rotulo }}<template v-if="o.efeitos?.orcamento < 0"> · {{ fmt(-o.efeitos.orcamento) }} €</template></span>
              <span v-if="!o.disponivel && !e.pendente" :id="'motivo-' + o.id" class="motivo">{{ o.motivo }}</span>
            </span>
            <RotateCcw v-if="o.acao === 'recomecar'" aria-hidden="true" />
          </button>
        </fieldset>

        <div ref="blocoResposta" class="resposta-area" tabindex="-1" aria-live="polite">
          <div v-if="opcaoEscolhida" class="resposta">
            <p class="o-que-aconteceu">{{ opcaoEscolhida.resposta }}</p>
            <p v-if="opcaoEscolhida.regra" class="regra">{{ opcaoEscolhida.regra }}</p>
            <details class="numeros">
              <summary>Ver os números</summary>
              <p><strong>Agora:</strong> {{ descrever(e.pendente.efeitos) }}.</p>
              <p v-for="a in opcaoEscolhida.adiados || []" :key="a.em"><strong>Fica para agosto:</strong> {{ descrever(a.efeitos) }}.</p>
              <p v-if="e.no.detalhe">{{ e.no.detalhe }}</p>
              <p class="fonte">Dados reais: <a href="https://www.icnf.pt" rel="noopener" target="_blank">ICNF</a> (incêndios) e <a href="https://www.ipma.pt" rel="noopener" target="_blank">IPMA</a> (perigo de incêndio).</p>
            </details>
            <button type="button" class="botao primario" @click="seguir">{{ rotuloSeguir }} <ArrowRight aria-hidden="true" /></button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.grelha { display: grid; grid-template-columns: minmax(0, 46rem) 260px; gap: 32px; align-items: start; }
.lateral { grid-column: 2; grid-row: 1; position: sticky; top: 16px; }
.pagina { grid-column: 1; grid-row: 1; padding: clamp(22px, 4vw, 44px); }

.data { font-size: var(--t-rotulo); color: #4D5A47; margin: 0; }
h3 { font-size: var(--t-2xl); margin: 4px 0 18px; }
h3:focus { outline: none; }
.texto { font-family: var(--serif); font-size: 1.2rem; line-height: 1.6; max-width: 62ch; margin: 0 0 14px; }
.chegou { border-left: 3px solid var(--bom-papel); padding: 8px 14px; background: rgba(45, 106, 39, .08); margin: 0 0 18px; }

.opcoes { border: 0; padding: 0; margin: 26px 0 0; display: grid; gap: 10px; }
.opcao {
  display: flex; align-items: center; gap: 14px; width: 100%; min-height: 56px; padding: 10px 16px;
  border: 1.5px solid rgba(35, 50, 31, .35); border-radius: var(--raio); background: rgba(255, 255, 255, .35);
  color: var(--tinta); font: inherit; font-weight: 600; text-align: left; cursor: pointer;
  transition: background var(--dur-curta), border-color var(--dur-curta);
}
.opcao:hover:not(:disabled) { background: rgba(255, 255, 255, .7); border-color: var(--tinta); }
.opcao:disabled { cursor: default; }
.opcao:disabled:not(.escolhida) .rotulo > span:first-child, .opcao:disabled:not(.escolhida) .letra { opacity: .55; }
.opcao.escolhida { border-color: var(--tinta); background: var(--tinta); color: var(--carta); }
.opcao svg { margin-left: auto; width: 18px; height: 18px; flex: none; }
.letra { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border: 1.5px solid currentColor; border-radius: 50%; font-family: var(--serif); }
.rotulo { display: grid; gap: 2px; }
.motivo { font-weight: 400; font-size: var(--t-nota); color: #4D5A47; }

.resposta-area:focus { outline: none; }
.resposta { margin-top: 22px; padding-top: 20px; border-top: 1.5px dashed rgba(35, 50, 31, .35); }
.o-que-aconteceu { font-family: var(--serif); font-size: 1.2rem; line-height: 1.55; margin: 0 0 10px; }
.regra { font-weight: 600; margin: 0 0 14px; padding-left: 12px; border-left: 3px solid var(--tinta); }
.numeros { margin: 0 0 18px; font-size: var(--t-md); }
.numeros summary { cursor: pointer; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; width: fit-content; }
.numeros p { margin: 8px 0 0; }
.fonte a { color: inherit; }

.linha-tempo { list-style: none; padding: 0; margin: 22px 0 14px; display: grid; gap: 0; border-left: 2px solid rgba(35, 50, 31, .3); }
.linha-tempo li { display: grid; grid-template-columns: 9.5rem 1fr; gap: 12px; padding: 8px 0 8px 16px; position: relative; }
.linha-tempo li::before { content: ""; position: absolute; left: -6px; top: 15px; width: 10px; height: 10px; border-radius: 50%; background: var(--carta); border: 2px solid var(--tinta); }
.linha-tempo .quando { color: #4D5A47; }
.linha-tempo .o-que { font-weight: 600; }
/* a decisão de março, sublinhada a lápis vermelho */
.linha-tempo .marco .o-que { text-decoration: underline 2.5px var(--carimbo); text-underline-offset: 4px; }
.linha-tempo .desfecho::before { background: var(--tinta); }
.ligacao { font-family: var(--serif); font-size: 1.15rem; margin: 0 0 14px; }
table { border-collapse: collapse; width: 100%; margin-top: 10px; font-size: var(--t-md); }
th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid rgba(35, 50, 31, .2); vertical-align: top; }

.aviso-guardar { margin: 0 0 16px; padding: 10px 14px; border-left: 3px solid var(--lampada); background: rgba(240, 180, 60, .12); max-width: 46rem; }
.fechado h3:focus { outline: none; }
.fechado { display: flex; gap: 18px; padding: 28px; max-width: 46rem; }
.fechado > svg { flex: none; width: 28px; height: 28px; margin-top: 4px; }
.fechado h3 { margin-top: 0; font-size: var(--t-xl); }
.fechado p { margin: 0 0 18px; }

@media (max-width: 760px) {
  .grelha { grid-template-columns: 1fr; gap: 16px; }
  .lateral { grid-column: 1; position: sticky; top: 0; }
  .pagina { grid-row: 2; }
  .texto, .o-que-aconteceu { font-size: 1.125rem; }
  .linha-tempo li { grid-template-columns: 1fr; gap: 0; }
  /* não deixar o título ou a resposta focados por baixo da barra fixa */
  h3, .resposta-area { scroll-margin-top: 96px; }
}
</style>
