<script setup>
/* Diário da Época (GDD, secções 9 a 11): a narrativa ramificada, de março a setembro. */
import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, RotateCcw } from 'lucide-vue-next';
import PainelEpoca from '../components/PainelEpoca.vue';
import Recorte from '../desenho/Recorte.vue';
import { SELOS } from '../desenho/marcos.js';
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
    <div class="cabecalho-vista tabuleta">
      <div>
        <p class="etiqueta">Episódio {{ e.episodio.numero }} de {{ EPISODIOS.length }}: {{ e.episodio.titulo }}</p>
        <h2>Diário da Época</h2>
        <p class="lead">És o vigia novo. Decides pelos outros, de março a setembro, e só no fim se vê o que a primeira decisão mudou.</p>
      </div>
    </div>

    <p v-if="e.semGuardar" class="aviso-guardar bilhete mal" role="alert">Não conseguimos guardar o diário neste dispositivo. Podes continuar, mas não feches a página.</p>

    <div v-if="!e.aberto" class="papel fechado">
      <svg class="cadeado" viewBox="0 0 28 28" aria-hidden="true"><Recorte :pecas="SELOS.bloqueada" /></svg>
      <div>
        <h3 ref="tituloFechado" tabindex="-1">O episódio {{ e.episodio.numero }} ainda está fechado</h3>
        <p>{{ e.episodio.fechado }}</p>
        <RouterLink class="botao primario seta" :to="{ name: 'mapa' }">Ir para o mapa</RouterLink>
      </div>
    </div>

    <div v-else class="grelha">
      <PainelEpoca class="lateral" />

      <article class="papel pagina" :aria-labelledby="'no-' + e.no.id">
        <p class="data">{{ e.no.momento }}. {{ e.no.local }}</p>
        <h3 :id="'no-' + e.no.id" ref="tituloNo" tabindex="-1">{{ e.no.titulo }}</h3>

        <p v-for="a in e.chegaram" :key="a.legenda" class="chegou bilhete bem">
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
              <span>{{ o.rotulo }}<template v-if="o.efeitos?.orcamento < 0"> · {{ fmt(-o.efeitos.orcamento) }}&nbsp;€</template></span>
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
            <button type="button" class="botao primario seta" @click="seguir">{{ rotuloSeguir }}</button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.cabecalho-vista { max-width: calc(47rem + 34px + 290px); }
.grelha { display: grid; grid-template-columns: minmax(0, 47rem) 290px; gap: 34px; align-items: start; }
.lateral { grid-column: 2; grid-row: 1; position: sticky; top: 20px; }
.pagina { grid-column: 1; grid-row: 1; padding: clamp(24px, 4vw, 42px) clamp(20px, 4vw, 46px) clamp(26px, 4vw, 46px); }

.data { font-weight: 700; color: var(--tinta-2); }
h3 { font-size: var(--t-2xl); line-height: 1.12; margin: 5px 0 18px; text-wrap: balance; }
h3:focus { outline: none; }
.texto { font-size: 1.1875rem; line-height: 1.6; max-width: 60ch; margin: 0 0 14px; text-wrap: pretty; }
.chegou { margin: 0 0 20px; }

.opcoes { margin-top: 28px; }
.opcao .rotulo { display: grid; gap: 2px; font-weight: 600; }
.opcao.escolhida { --ponta: var(--tinta); }
.opcao.escolhida .letra { color: var(--giesta); }
.opcao.escolhida .rotulo { font-weight: 800; }
.motivo { font-weight: 500; color: var(--tinta-2); }
.opcao > svg { width: 20px; height: 20px; }

.resposta-area:focus { outline: none; }
.resposta { margin-top: 26px; padding-top: 24px; box-shadow: inset 0 2px 0 var(--folha-2); }
.o-que-aconteceu { font-size: 1.1875rem; line-height: 1.55; margin: 0 0 14px; max-width: 60ch; }
.regra { font-weight: 700; margin: 0 0 16px; }
.numeros { margin: 0 0 20px; }
.numeros summary { display: list-item; cursor: pointer; padding: 10px 0; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; width: fit-content; }
.numeros p { margin: 6px 0 0; }

/* as decisões da época, ligadas pelo tracejado do trilho */
.linha-tempo { list-style: none; padding: 0; margin: 24px 0 18px; }
.linha-tempo li { display: grid; grid-template-columns: 9.5rem 1fr; gap: 12px; padding: 8px 0 12px 46px; position: relative; }
.linha-tempo li:not(:last-child)::after { content: ""; position: absolute; left: 13px; top: 37px; bottom: -6px; width: 4px; background: repeating-linear-gradient(var(--telha-S) 0 9px, transparent 0 15px); }
.linha-tempo li::before { content: ""; position: absolute; left: 3px; top: 8px; width: 24px; height: 24px; border-radius: 50%; background: var(--verde); }
.linha-tempo .quando { color: var(--tinta-2); font-weight: 600; }
.linha-tempo .o-que { font-weight: 700; }
/* a decisão de março, sublinhada, como diz o texto do balanço */
.linha-tempo .marco::before { background: var(--giesta); }
.linha-tempo .marco .o-que { text-decoration: underline; text-decoration-color: var(--telha); text-decoration-thickness: 4px; text-underline-offset: 5px; }
.linha-tempo .desfecho::before { background: var(--tinta); }
.ligacao { font-size: 1.125rem; margin: 0 0 14px; }
table { border-collapse: collapse; width: 100%; margin-top: 6px; }
th, td { text-align: left; padding: 9px 10px 10px 0; vertical-align: top; border-bottom: 2px solid var(--folha-2); }
th { color: var(--tinta-2); }

.aviso-guardar { margin: 0 0 20px; max-width: 47rem; }
.fechado { display: flex; gap: 20px; padding: 30px; max-width: 47rem; }
.fechado h3:focus { outline: none; }
.fechado .cadeado { flex: none; width: 46px; height: 46px; overflow: visible; }
.fechado h3 { margin: 2px 0 8px; font-size: var(--t-xl); }
.fechado p { margin: 0 0 18px; }

@media (max-width: 1000px) and (min-width: 761px) { .grelha { grid-template-columns: minmax(0, 1fr) 232px; gap: 24px; } }
@media (max-width: 760px) {
  .grelha { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .lateral { grid-column: 1; position: sticky; top: 0; }
  .pagina { grid-row: 2; }
  .texto, .o-que-aconteceu { font-size: 1.125rem; }
  .linha-tempo li { grid-template-columns: 1fr; gap: 0; }
  .fechado { flex-direction: column; gap: 10px; padding: 24px 20px; }
  /* não deixar o título ou a resposta focados por baixo da barra fixa */
  h3, .resposta-area { scroll-margin-top: 110px; }
}
</style>
