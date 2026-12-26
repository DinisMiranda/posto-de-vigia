<script setup>
/* Desafio "encontra o risco": uma cena ilustrada com elementos em que se pode tocar.
   +10 por cada risco encontrado; dois erros seguidos dão uma pista. */
import { computed, onBeforeUnmount, ref } from 'vue';
import { Flame, ShieldCheck, Lightbulb, Timer } from 'lucide-vue-next';
import TelaImpressa from '../desenho/TelaImpressa.vue';
import { pintarCenario } from '../desenho/cenarios.js';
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
  ...props.desafio.decor.map((d, i, todos) => ({ ...d, decor: true, numero: todos.slice(0, i).filter(o => o.s === d.s).length })),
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

// a mira: os quatro cantos à volta do que se pode tocar, como num visor
function mira(a) {
  const { x, y, w, h } = caixa(a), l = Math.min(20, w * 0.26, h * 0.3), [d, b] = [x + w, y + h];
  return `M${x} ${y + l}V${y}H${x + l}M${d - l} ${y}H${d}V${y + l}M${d} ${b - l}V${b}H${d - l}M${x + l} ${b}H${x}V${b - l}`;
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
     <div class="estampa">
      <TelaImpressa class="fundo" :pintar="(x, w, h) => pintarCenario(x, w, h, desafio.cenario, topo)" />
      <svg class="cena" :viewBox="`0 ${topo} 1200 ${700 - topo}`" role="group" :aria-label="`Cena: ${desafio.titulo}. ${desafio.instrucao}`">
        <g v-for="(e, i) in elementos" :key="e.id || 'd' + i" :transform="`translate(${e.x},${e.y}) scale(${e.e || 1})`">
          <SimboloCena v-if="e.decor" :s="e.s" :cor="e.cor" :cenario="desafio.cenario" :numero="e.numero" style="pointer-events: none" />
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
            <SimboloCena :s="e.s" :cor="e.cor" :cenario="desafio.cenario" />
            <rect class="toque" :x="caixa(e).x" :y="caixa(e).y" :width="caixa(e).w" :height="caixa(e).h" />
            <g class="mira" aria-hidden="true"><path class="por-baixo" :d="mira(e)" /><path :d="mira(e)" /></g>
          </g>
        </g>
        <!-- marcas por cima de tudo -->
        <g v-for="a in desafio.alvos.filter(a => encontrados.includes(a.id) || seguros.includes(a.id))" :key="'m' + a.id"
           :transform="`translate(${a.x + (caixa(a).x + caixa(a).w) * (a.e || 1)},${a.y + caixa(a).y * (a.e || 1)})`" class="marca" :class="a.risco ? 'risco' : 'ok'">
          <circle r="19" class="aro" /><circle r="16" />
          <path v-if="a.risco" d="M0,-8 V2 M0,8 V8.5" />
          <path v-else d="M-7,0 L-2,5 L7,-5" />
        </g>
      </svg>
     </div>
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
      <p v-if="mostraPista" class="pista bilhete"><Lightbulb aria-hidden="true" /> <span><strong>Pista:</strong> {{ desafio.pista }} Os riscos que faltam estão marcados a amarelo.</span></p>
    </div>
  </div>
</template>

<style scoped>
.desafio-cena { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
.barra-estado { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 16px; }
.contador { font-size: 1.125rem; font-weight: 800; }
.contador svg { color: var(--telha); }
.guiado { font-weight: 600; line-height: 1.35; }
.relogio { font-size: 1.125rem; }
.relogio.urgente { --cor-papel: var(--telha-S); color: var(--creme); }

/* a cena é uma estampa com margem de papel */
.quadro-cena { --cai: 7px; padding: 14px; }
.palco-cena { position: relative; overflow: hidden; }
.estampa { position: relative; }
.estampa::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: var(--grao-tinta, none) 0 0 / 384px; }
.fundo { position: absolute; inset: 0; width: 100%; height: 100%; }
.cena { position: relative; display: block; width: 100%; height: auto; }
.deslizar { display: none; }
/* em ecrãs estreitos a cena fica maior e desliza na horizontal, para os elementos se poderem tocar */
@media (max-width: 640px) {
  .quadro-cena { padding: 9px; }
  .palco-cena { overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; }
  .estampa { width: 660px; }
  .deslizar { display: inline-flex; width: fit-content; min-height: 0; padding: 5px 13px 6px; margin-bottom: -6px; font-size: var(--t-nota); }
}

/* onde se pode tocar: os cantos de um visor, claros com um fundo escuro, para se verem de dia e de noite */
.alvo { cursor: pointer; outline: none; }
.toque { fill: transparent; }
.mira { opacity: 0; pointer-events: none; transition: opacity var(--dur-curta); }
.mira path { fill: none; stroke: var(--folha-L); stroke-width: 4; stroke-linecap: square; }
.mira .por-baixo { stroke: var(--tinta); stroke-width: 8.5; }
.alvo:hover .mira, .alvo.marcado .mira, .alvo.encontrado .mira, .alvo.seguro .mira, .alvo.pista .mira, .alvo:focus-visible .mira { opacity: 1; }
.alvo.encontrado .mira path:last-child { stroke: #F07A55; }
.alvo.seguro .mira path:last-child { stroke: #A9CF8E; }
.alvo.pista .mira path:last-child { stroke: var(--giesta); stroke-width: 7; }
.alvo.pista .mira .por-baixo { stroke-width: 12; }
.alvo.pista .mira { animation: piscar .9s ease-in-out 5; }
@keyframes piscar { 50% { opacity: .1; } }
/* com o teclado, a mira fecha-se numa moldura inteira */
.alvo:focus-visible .toque { stroke: var(--folha-L); stroke-width: 5; paint-order: stroke; filter: drop-shadow(0 0 1.5px var(--tinta)) drop-shadow(0 0 1.5px var(--tinta)); }
.marca .aro { fill: var(--folha-L); }
.marca path { stroke: var(--folha-L); stroke-width: 4.4; fill: none; stroke-linecap: square; }
.marca.risco circle:not(.aro) { fill: var(--telha-S); }
.marca.ok circle:not(.aro) { fill: var(--certo); }
.marca { animation: aparecer .2s linear; }
@keyframes aparecer { from { opacity: 0; } }

.explicacao { padding: 18px 26px 22px; min-height: 134px; }
.explicacao h4 { font-size: 1.5rem; line-height: 1.15; margin: 5px 0 6px; }
.explicacao > p { font-size: 1.125rem; max-width: 76ch; text-wrap: pretty; }
.instrucao { font-weight: 700; }
.explicacao > .tipo { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 1.0625rem; }
.tipo.risco { color: var(--perigo); }
.tipo.ok { color: var(--certo); }
.pista { margin-top: 14px; }
</style>
