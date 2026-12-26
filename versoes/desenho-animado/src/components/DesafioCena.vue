<script setup>
/* Desafio "encontra o risco": uma cena ilustrada com elementos em que se pode tocar.
   +10 por cada risco encontrado; dois erros seguidos dão uma pista. */
import { computed, onBeforeUnmount, ref } from 'vue';
import { Flame, ShieldCheck, Lightbulb, Timer } from 'lucide-vue-next';
import CenaFundo from './cena/CenaFundo.vue';
import SimboloCena from './cena/SimboloCena.vue';
import NumeroFixo from './NumeroFixo.vue';

const props = defineProps({
  desafio: { type: Object, required: true },
  /** Nível 1: os elementos em que se pode tocar ficam marcados desde o início */
  guiado: { type: Boolean, default: false },
  dificil: { type: Boolean, default: false },
});
const emit = defineEmits(['terminar']);

// caixa de toque de cada símbolo [x, y, largura, altura], à escala 1
const CAIXAS = {
  fogueira: [-50, -120, 100, 128], cinzas: [-46, -70, 92, 78], descartavel: [-50, -50, 100, 58],
  grelhador: [-50, -90, 100, 94], balde: [-26, -52, 52, 56], contentor: [-30, -72, 60, 76],
  fogareiro: [-46, -60, 92, 70], bancada: [-64, -92, 128, 96], lanterna: [-42, -62, 84, 84],
  led: [-32, -62, 64, 66], extintor: [-30, -134, 64, 138], fogocampo: [-62, -130, 124, 136],
  fumador: [-26, -110, 64, 114], beata: [-42, -52, 84, 60], garrafa: [-56, -26, 112, 36],
  placa: [-68, -124, 138, 128], caminhante: [-34, -102, 64, 106], carroerva: [-122, -96, 244, 104],
  carrojanela: [-108, -94, 214, 114], atrelado: [-154, -96, 350, 104], estacionamento: [-150, -162, 324, 172],
  faixa: [-152, -130, 314, 134],
};

const encontrados = ref([]);
const seguros = ref([]);
const erros = ref(0);
const errosSeguidos = ref(0);
const pistas = ref(0);
const ultimo = ref(null);
const tempo = ref(props.dificil ? 60 : null);
let relogio = null;

const riscos = computed(() => props.desafio.alvos.filter(a => a.risco));
const elementos = computed(() => [
  ...props.desafio.decor.map(d => ({ ...d, decor: true })),
  ...props.desafio.alvos,
].sort((a, b) => a.y - b.y));
// enquadramento: corta o céu vazio (no campismo fica o céu, por causa da lanterna)
const topo = computed(() => (props.desafio.cenario === 'campismo' ? 70 : 230));
const acabou = computed(() => encontrados.value.length === riscos.value.length || tempo.value === 0);
const mostraPista = computed(() => pistas.value > 0 && !acabou.value);

function caixa(a) {
  const [x, y, w, h] = CAIXAS[a.s] || [-40, -80, 80, 84];
  return { x, y, w, h };
}

function tocar(a) {
  if (acabou.value) return;
  ultimo.value = a;
  if (a.risco) {
    if (!encontrados.value.includes(a.id)) encontrados.value.push(a.id);
    errosSeguidos.value = 0;
    if (encontrados.value.length === riscos.value.length) terminar();
  } else {
    if (!seguros.value.includes(a.id)) seguros.value.push(a.id);
    erros.value += 1;
    errosSeguidos.value += 1;
    if (errosSeguidos.value >= 2 && !props.dificil && pistas.value === 0) pistas.value = 1;
  }
}

function terminar() {
  clearInterval(relogio);
  emit('terminar', {
    acertos: encontrados.value.length,
    pistas: pistas.value,
    perfeito: erros.value === 0 && encontrados.value.length === riscos.value.length,
    total: riscos.value.length,
  });
}

if (props.dificil) {
  relogio = setInterval(() => {
    tempo.value -= 1;
    if (tempo.value <= 0) { tempo.value = 0; terminar(); }
  }, 1000);
}
onBeforeUnmount(() => clearInterval(relogio));

function teclado(e, a) {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(a); }
}
</script>

<template>
  <div class="desafio-cena">
    <div class="barra-estado">
      <p class="contador papelinho" aria-live="polite">
        <Flame aria-hidden="true" /> {{ encontrados.length }} de {{ riscos.length }} riscos encontrados
      </p>
      <p v-if="dificil" class="relogio papelinho" :class="{ urgente: tempo <= 10 }"><Timer aria-hidden="true" /> <span><NumeroFixo :valor="tempo" /> s</span></p>
      <p v-else-if="guiado" class="guiado papelinho">Modo guiado: os elementos em que podes tocar estão marcados.</p>
    </div>

    <p class="deslizar papelinho" aria-hidden="true">Desliza para ver a cena toda ↔</p>
    <div class="quadro-cena papel">
    <div class="palco-cena" tabindex="-1">
      <svg class="cena" :viewBox="`0 ${topo} 1200 ${700 - topo}`" role="group" :aria-label="`Cena: ${desafio.titulo}. ${desafio.instrucao}`">
        <CenaFundo :tipo="desafio.cenario" />
        <g v-for="(e, i) in elementos" :key="e.id || 'd' + i" :transform="`translate(${e.x},${e.y}) scale(${e.e || 1})`">
          <SimboloCena v-if="e.decor" :s="e.s" :cor="e.cor" style="pointer-events: none" />
          <g
            v-else class="alvo"
            :class="{
              encontrado: encontrados.includes(e.id),
              seguro: seguros.includes(e.id),
              marcado: guiado && !encontrados.includes(e.id) && !seguros.includes(e.id),
              pista: mostraPista && e.risco && !encontrados.includes(e.id),
            }"
            role="button" tabindex="0" :aria-label="e.nome + (encontrados.includes(e.id) ? ' (risco encontrado)' : seguros.includes(e.id) ? ' (seguro)' : '')"
            @click="tocar(e)" @keydown="teclado($event, e)"
          >
            <SimboloCena :s="e.s" :cor="e.cor" />
            <rect class="toque" :x="caixa(e).x" :y="caixa(e).y" :width="caixa(e).w" :height="caixa(e).h" rx="14" />
          </g>
        </g>
        <!-- marcas por cima de tudo -->
        <g v-for="a in desafio.alvos.filter(a => encontrados.includes(a.id) || seguros.includes(a.id))" :key="'m' + a.id"
           :transform="`translate(${a.x + (caixa(a).x + caixa(a).w) * (a.e || 1)},${a.y + caixa(a).y * (a.e || 1)})`" class="marca" :class="a.risco ? 'risco' : 'ok'">
          <circle r="17" />
          <path v-if="a.risco" d="M0,-8 V2 M0,8 V8.5" />
          <path v-else d="M-7,0 L-2,5 L7,-5" />
        </g>
      </svg>
    </div>
    </div>

    <div class="explicacao papel" aria-live="polite">
      <template v-if="ultimo">
        <p class="tipo" :class="ultimo.risco ? 'risco' : 'ok'">
          <component :is="ultimo.risco ? Flame : ShieldCheck" aria-hidden="true" />
          {{ ultimo.risco ? 'Risco encontrado' : 'Isto é seguro' }}
        </p>
        <h4>{{ ultimo.nome }}</h4>
        <p>{{ ultimo.explicacao }}</p>
      </template>
      <p v-else class="instrucao">{{ desafio.instrucao }}</p>
      <p v-if="mostraPista" class="pista bilhete"><Lightbulb aria-hidden="true" /> <span><strong>Pista:</strong> {{ desafio.pista }} Os riscos que faltam estão a piscar.</span></p>
    </div>
  </div>
</template>

<style scoped>
.desafio-cena { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
.barra-estado { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 16px; }
.contador { font-size: 1.125rem; font-weight: 800; }
.contador svg { color: var(--telha-2); }
.guiado { font-weight: 600; line-height: 1.35; --moldura: var(--moldura-etiqueta-lapis); }
.relogio { font-size: 1.125rem; }
.relogio.urgente { --cor-papel: var(--telha-2); color: #FFFBF1; }

/* a cena é uma estampa presa à parede, com margem de papel */
.quadro-cena { --moldura: var(--moldura-c); padding: 16px; }
.palco-cena { position: relative; overflow: hidden; border-radius: 6px; }
.quadro-cena > .palco-cena { box-shadow: 0 0 0 3.4px var(--traco); }
.cena { display: block; width: 100%; height: auto; }
.deslizar { display: none; }
/* em ecrãs estreitos a cena fica maior e desliza na horizontal, para os elementos se poderem tocar */
@media (max-width: 640px) {
  .quadro-cena { padding: 10px; }
  .palco-cena { overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; }
  .cena { width: 660px; max-width: none; }
  .deslizar { display: inline-flex; width: fit-content; min-height: 0; padding: 4px 13px 6px; margin-bottom: -4px; font-size: var(--t-nota); }
}

/* onde se pode tocar: um recorte a tracejado branco, debruado a tinta para se ver em qualquer fundo.
   O debrum é um filtro: com ele a caixa não pode ter cor por dentro, senão escurece e tapa o elemento */
.alvo { cursor: pointer; outline: none; }
.alvo .toque { fill: transparent; stroke: transparent; stroke-width: 3.2; }
.alvo:hover .toque, .alvo.marcado .toque { stroke: #FFFBF1; stroke-dasharray: 9 10; filter: drop-shadow(1px 1px 0 #231C18) drop-shadow(-.8px -.8px 0 #231C18); }
.alvo.pista .toque { stroke: var(--giesta); stroke-width: 7; stroke-dasharray: none; filter: drop-shadow(1.6px 0 0 #231C18) drop-shadow(-1.6px 0 0 #231C18) drop-shadow(0 1.6px 0 #231C18) drop-shadow(0 -1.6px 0 #231C18); animation: piscar .9s ease-in-out 5; }
@keyframes piscar { 50% { opacity: .12; } }
.alvo.encontrado .toque { stroke: var(--telha-2); stroke-width: 5; stroke-dasharray: none; fill: rgba(224, 74, 58, .12); filter: none; }
.alvo.seguro .toque { stroke: var(--certo); stroke-width: 5; stroke-dasharray: none; fill: rgba(111, 174, 107, .16); filter: none; }
.alvo:focus-visible .toque { stroke: var(--foco); stroke-width: 6; stroke-dasharray: none; filter: drop-shadow(1.6px 0 0 #FFFBF1) drop-shadow(-1.6px 0 0 #FFFBF1) drop-shadow(0 1.6px 0 #FFFBF1) drop-shadow(0 -1.6px 0 #FFFBF1); }
.marca circle { stroke: var(--traco); stroke-width: 4; }
.marca path { stroke: #FFFBF1; stroke-width: 4.4; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.marca.risco circle { fill: var(--telha-2); }
.marca.ok circle { fill: var(--certo); }
.marca { animation: aparecer .2s linear; }
@keyframes aparecer { from { opacity: 0; } }

.explicacao { --moldura: var(--moldura-b); padding: 18px 24px 22px; min-height: 134px; }
.explicacao h4 { font: 400 1.5rem/1.15 var(--titulo); margin: 5px 0 6px; }
.explicacao > p { font-size: 1.125rem; }
.instrucao { font-weight: 700; }
.explicacao > .tipo { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 1.0625rem; }
.tipo.risco { color: var(--perigo); }
.tipo.ok { color: var(--certo); }
.pista { margin-top: 14px; }
</style>
