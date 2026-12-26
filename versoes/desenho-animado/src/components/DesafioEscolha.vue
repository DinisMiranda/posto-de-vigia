<script setup>
/* Desafio de decisão: perguntas com explicação imediata.
   +10 se acertar à primeira; ao segundo erro aparece uma pista e uma opção errada sai. */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { ArrowRight, Lightbulb, Timer } from 'lucide-vue-next';
import ListaOpcoes from './ListaOpcoes.vue';
import MarcasProgresso from './MarcasProgresso.vue';
import NumeroFixo from './NumeroFixo.vue';

const props = defineProps({
  desafio: { type: Object, required: true },
  dificil: { type: Boolean, default: false },
});
const emit = defineEmits(['terminar']);
const SEGUNDOS = 25;

const perguntas = computed(() => props.dificil
  ? props.desafio.perguntas.map(p => ({ ...p, opcoes: [...p.opcoes].sort((a, b) => (a.id + p.id).localeCompare(b.id + p.id) * -1) }))
  : props.desafio.perguntas);
const indice = ref(0);
const escolhida = ref(null);
const riscadas = ref([]);
const resolvida = ref(false);
const acertos = ref(0);
const pistas = ref(0);
const erros = ref(0);
const comPista = ref(false);
const errosSeguidos = ref(0);
const tempo = ref(SEGUNDOS);
let relogio = null;

const p = computed(() => perguntas.value[indice.value]);
const ultima = computed(() => indice.value === perguntas.value.length - 1);
const acertouAPrimeira = computed(() => resolvida.value && riscadas.value.length === 0 && escolhida.value === p.value.certa);

function arrancarRelogio() {
  clearInterval(relogio);
  if (!props.dificil) return;
  tempo.value = SEGUNDOS;
  relogio = setInterval(() => {
    tempo.value -= 1;
    if (tempo.value <= 0) { clearInterval(relogio); tempo.value = 0; esgotou(); }
  }, 1000);
}
function esgotou() {
  if (resolvida.value) return;
  erros.value += 1;
  escolhida.value = null;
  resolvida.value = true;
}

function escolher(id) {
  if (resolvida.value) return;
  escolhida.value = id;
  if (id === p.value.certa) {
    resolvida.value = true;
    clearInterval(relogio);
    if (riscadas.value.length === 0) { acertos.value += 1; errosSeguidos.value = 0; }
    return;
  }
  erros.value += 1;
  errosSeguidos.value += 1;
  riscadas.value.push(id);
  if (props.dificil) { resolvida.value = true; clearInterval(relogio); return; }
  // se já só sobra a certa, mostra-a com a explicação
  if (p.value.opcoes.every(o => o.id === p.value.certa || riscadas.value.includes(o.id))) {
    resolvida.value = true;
    escolhida.value = null;
    return;
  }
  // quem erra duas vezes (sem acertar à primeira pelo meio) recebe uma pista
  if (errosSeguidos.value >= 2 && !comPista.value) { comPista.value = true; pistas.value += 1; }
}

function seguinte() {
  if (ultima.value) {
    emit('terminar', { acertos: acertos.value, pistas: pistas.value, perfeito: erros.value === 0, total: perguntas.value.length });
    return;
  }
  indice.value += 1;
  escolhida.value = null;
  riscadas.value = [];
  resolvida.value = false;
  comPista.value = false;
  arrancarRelogio();
  focarDepois = true;
}
let focarDepois = false;
function focarPergunta() {
  if (focarDepois) document.getElementById('escolha-pergunta')?.focus();
  focarDepois = false;
}

watch(() => props.dificil, arrancarRelogio, { immediate: true });
onBeforeUnmount(() => clearInterval(relogio));
</script>

<template>
  <section class="caderno-campo cartao" aria-live="polite">
    <div class="topo">
      <MarcasProgresso :total="perguntas.length" :feitas="indice + (resolvida ? 1 : 0)" />
      <p class="numero">Pergunta {{ indice + 1 }} de {{ perguntas.length }}</p>
      <p v-if="dificil" class="relogio papelinho" :class="{ urgente: tempo <= 7 && !resolvida }"><Timer aria-hidden="true" /> <span><NumeroFixo :valor="tempo" /> s</span></p>
    </div>
    <Transition name="pagina" mode="out-in" @after-enter="focarPergunta">
    <div :key="indice">
    <h3 id="escolha-pergunta" tabindex="-1" class="enunciado">{{ p.enunciado }}</h3>

    <ListaOpcoes
      :opcoes="p.opcoes" :escolhida="escolhida" :riscadas="riscadas" :legenda="p.enunciado"
      :certa="resolvida ? p.certa : null" :bloqueada="resolvida" @escolher="escolher"
    />

    <p v-if="!resolvida && riscadas.length && !comPista" class="aviso">Ainda não. Pensa outra vez.</p>
    <p v-if="comPista && !resolvida" class="pista bilhete"><Lightbulb aria-hidden="true" /> <span><strong>Pista:</strong> {{ p.pista }}</span></p>

    <div v-if="resolvida" class="explicacao bilhete" :class="acertouAPrimeira || escolhida === p.certa ? 'bem' : 'mal'">
      <p class="veredicto">
        <template v-if="acertouAPrimeira">Certo à primeira. +10 pontos.</template>
        <template v-else-if="escolhida === p.certa">Certo, mas não à primeira.</template>
        <template v-else-if="tempo === 0 && dificil">O tempo acabou.</template>
        <template v-else-if="escolhida === null">A resposta certa é esta.</template>
        <template v-else>Não era essa.</template>
      </p>
      <p>{{ p.explicacao }}</p>
    </div>

    </div>
    </Transition>

    <div class="acoes">
      <button v-if="resolvida" type="button" class="botao primario vivo" @click="seguinte">
        {{ ultima ? 'Ver resultado' : 'Pergunta seguinte' }} <ArrowRight aria-hidden="true" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.cartao { max-width: 860px; }
.topo { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-bottom: 10px; min-height: 40px; }
.topo .relogio { margin-left: auto; }
.relogio { --cor-papel: #FFFBF1; min-height: 38px; padding: 2px 14px 3px 10px; font-size: 1.125rem; }
.relogio.urgente { --cor-papel: var(--telha-2); color: #FFFBF1; }
.numero { font-size: 1.125rem; font-weight: 700; color: var(--tinta-2); white-space: nowrap; }
.enunciado { font-size: clamp(1.25rem, 1.1rem + .7vw, 1.5rem); font-weight: 700; line-height: 1.32; margin: 8px 0 20px; outline: none; text-wrap: pretty; }
.aviso { margin-top: 18px; font-weight: 700; color: var(--errado); }
.pista { margin-top: 18px; }
.explicacao { margin-top: 20px; }
.veredicto { font: 400 1.25rem/1.25 var(--titulo); margin-bottom: 4px; }
.acoes { display: flex; gap: 10px; margin-top: 24px; }
</style>
