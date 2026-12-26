<script setup>
/* Mapa do parque em cartão recortado. A paisagem imprime-se num canvas (desenho/parque.js); por cima
   ficam as cinco zonas, cada uma um botão com o seu desenho e a sua tabuleta. Zona fechada: prova a
   uma só tinta. Aberta: todas as tintas. O estado lê-se também no selo da tabuleta. */
import { computed, onBeforeUnmount, ref } from 'vue';
import Recorte from '../desenho/Recorte.vue';
import TelaImpressa from '../desenho/TelaImpressa.vue';
import { pintarParque, esticar, POSTO, ENCOSTA, W, H, H_ALTO } from '../desenho/parque.js';
import { MARCO, SELOS, ANEL, ATENCAO, chao } from '../desenho/marcos.js';
import { mistura } from '../desenho/tintas.js';
import { ZONAS, classeDe } from '../logica/regras.js';

const props = defineProps({
  estados: { type: Object, required: true },
  riscos: { type: Object, required: true },
  selecionada: { type: String, default: null },
  sugerida: { type: String, default: null },
  camada: { type: String, default: 'estado' },
  /** Diário da Época: plantou-se a faixa de folhosas na Meia Encosta (NO_01, opção A) */
  mosaico: { type: Boolean, default: false },
});
const emit = defineEmits(['escolher']);

// num ecrã estreito o papel é mais alto; as zonas ficam onde regras.js diz, só com mais espaço entre elas
const estreito = typeof matchMedia !== 'undefined' ? matchMedia('(max-width: 640px)') : null;
const alto = ref(!!estreito?.matches);
const mudar = e => { alto.value = e.matches; };
estreito?.addEventListener('change', mudar);
onBeforeUnmount(() => estreito?.removeEventListener('change', mudar));

const em = (v, total) => `${(v / total * 100).toFixed(2)}%`;
const lugar = ({ x, y }) => ({ left: em(x, W), top: alto.value ? em(esticar(y), H_ALTO) : em(y, H) });
const pintar = (x, w, h) => pintarParque(x, w, h, { alto: alto.value, mosaico: props.mosaico, risco: props.camada === 'risco' });

// a clareira onde cada zona assenta: terra clara, terra por abrir ou a cor do perigo
const feitas = new Map();
function clareira(cor, borda) {
  if (!feitas.has(cor)) feitas.set(cor, chao(cor, borda));
  return feitas.get(cor);
}
const zonas = computed(() => ZONAS.map(z => {
  const estado = props.estados[z.id], risco = props.riscos[z.id], classe = classeDe(risco), fechada = estado === 'bloqueada';
  return {
    ...z, estado, risco, classe,
    // no telemóvel o nome parte antes da última palavra
    nome2: z.nome.replace(/ (?=.* )/g, '\u00A0'),
    desenho: MARCO[z.id][fechada ? 'prova' : 'cor'],
    chao: fechada ? clareira('#AEBB97', '#84987C') : clareira('#EAD6A0', '#B08D4C'),
    perigo: clareira(classe.cor, mistura(classe.cor, '#122F37', 0.4)),
  };
}));

function teclado(e, id) {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); emit('escolher', id); }
}
</script>

<template>
  <div class="mapa" :class="`camada-${camada}`" role="group" aria-label="Carta do parque. Escolhe uma zona.">
    <div class="mundo">
      <TelaImpressa class="paisagem" :pintar="pintar" :chave="`${alto}/${mosaico}/${camada}`" />

      <p class="toponimo nome-posto" :style="lugar(POSTO)">Posto de vigia</p>
      <p class="nome-rio">Ribeira da<br>Fervença</p>
      <!-- Meia Encosta: a faixa de folhosas plantada em março. A placa fica por cima das árvores: por baixo tapavam-na os pinheiros da estrada -->
      <p v-if="mosaico" class="toponimo nome-encosta" :style="lugar({ x: ENCOSTA.x + (alto ? -8 : 18), y: ENCOSTA.y - 46 })">Meia Encosta <span>folhosas</span></p>

      <div
        v-for="z in zonas" :key="z.id"
        class="zona" :class="[z.estado, { selecionada: selecionada === z.id, sugerida: sugerida === z.id && z.estado === 'por-explorar', funda: z.mapa.y > 560, encostada: z.mapa.x < 200 }]"
        :style="lugar(z.mapa)"
        role="button" tabindex="0"
        :aria-label="`${z.nome}: ${z.estado === 'bloqueada' ? 'bloqueada' : z.estado === 'concluida' ? 'concluída' : 'por explorar'}. ${z.causa}.`"
        :aria-pressed="selecionada === z.id"
        @click="emit('escolher', z.id)" @keydown="teclado($event, z.id)"
      >
        <svg class="arte" viewBox="-124 -122 248 200" aria-hidden="true">
          <ellipse class="alvo" cy="-14" rx="104" ry="80" />
          <g v-if="camada === 'risco'" transform="translate(0,2) scale(1.12)"><Recorte :pecas="z.perigo" /></g>
          <Recorte v-else :key="z.estado" :pecas="z.chao" />
          <path v-if="selecionada === z.id" class="anel" :d="ANEL" />
          <g class="desenho"><Recorte :key="z.estado" :pecas="z.desenho" /></g>
          <g v-if="sugerida === z.id && z.estado === 'por-explorar'" class="atencao"><Recorte :pecas="ATENCAO" /></g>
        </svg>
        <span class="placa">
          <svg class="selo" viewBox="0 0 28 28" aria-hidden="true"><Recorte :key="z.estado" :pecas="SELOS[z.estado]" /></svg>
          <span class="nome">{{ z.nome2 }}</span>
          <span v-if="camada === 'risco'" class="detalhe"><i :style="{ background: z.classe.cor }"></i><span class="extra">Risco </span><b>{{ z.risco }}%</b><span class="extra"> · {{ z.classe.nome }}</span></span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mapa { position: relative; isolation: isolate; aspect-ratio: 1000 / 680; overflow: hidden; background: #C2B968; user-select: none; container: mapa / inline-size; }
.mapa::after { content: ""; position: absolute; inset: 0; z-index: 8; pointer-events: none; background: var(--grao-tinta, none) 0 0 / 384px; }
.mundo { position: absolute; inset: 0; }
.paisagem { position: absolute; inset: 0; width: 100%; height: 100%; }

/* nomes de sítios: tabuletas de madeira pequenas, sem relevo, porque não se carregam */
.toponimo { position: absolute; padding: 3px 11px 4px; background: var(--madeira); clip-path: var(--corte-c); color: var(--creme); font-weight: 600; font-size: 1rem; line-height: 1.15; white-space: nowrap; pointer-events: none; }
.nome-posto { transform: translate(38px, 10%); }
.nome-encosta { z-index: 1; transform: translate(-50%, calc(-100% - 4px)); text-align: center; }
.nome-encosta span { font-weight: 500; }
.nome-rio { position: absolute; left: 38.6%; top: 86.2%; font-weight: 700; font-size: 1rem; line-height: 1.12; pointer-events: none; }

/* ---------- zonas ---------- */
.zona { position: absolute; width: 21.4%; aspect-ratio: 248 / 200; transform: translate(-50%, -61%); cursor: pointer; outline: none; pointer-events: none; }
.arte { display: block; width: 100%; height: 100%; overflow: visible; }
.alvo { fill: transparent; pointer-events: all; }
.placa { pointer-events: auto; }
.zona:hover, .zona:focus-visible { z-index: 3; }
.zona.selecionada { z-index: 2; }
.zona.bloqueada { cursor: not-allowed; }
.anel { fill: var(--tinta); fill-rule: evenodd; }
.desenho { transition: transform var(--dur-media) var(--ease-saida); }
.zona:not(.bloqueada):hover .desenho { transform: translateY(-5px); }
.zona:active .desenho { transform: none; transition-duration: .06s; }
.encostada .atencao { transform: scaleX(-1); }

/* a tabuleta com o nome */
.placa {
  --cor-placa: var(--folha); --lado-placa: rgba(18, 47, 55, .45);
  --chanfro-placa: polygon(7px 0, calc(100% - 7px) 0, 100% 7px, 100% calc(100% - 7px), calc(100% - 7px) 100%, 7px 100%, 0 calc(100% - 7px), 0 7px);
  position: absolute; isolation: isolate; left: 50%; top: 84%; transform: translateX(-50%);
  display: grid; grid-template-columns: auto auto; align-items: center; column-gap: 8px;
  padding: 5px 15px 6px 11px; color: var(--tinta);
  white-space: nowrap; transition: transform var(--dur-media) var(--ease-saida);
}
.placa::before, .placa::after { content: ""; position: absolute; inset: 0; clip-path: var(--chanfro-placa); }
.placa::after { z-index: -1; background: var(--cor-placa); }
.placa::before { z-index: -2; background: var(--lado-placa); transform: translate(2px, 4px); }
.nome { font-weight: 800; font-size: 1.0625rem; line-height: 1.2; }
.selo { width: 22px; height: 22px; overflow: visible; }
.por-explorar .placa { --cor-placa: var(--giesta); }
.bloqueada .placa { --cor-placa: #C9D0AE; --lado-placa: rgba(18, 47, 55, .22); }
.bloqueada .nome { font-weight: 700; color: #3E4D46; }
.zona:hover .placa { transform: translate(-50%, 3px); }
.selecionada .placa { --lado-placa: rgba(18, 47, 55, .9); }
.camada-risco .placa { --cor-placa: var(--folha); display: block; padding: 4px 15px 6px; text-align: center; }
.camada-risco .nome { color: var(--tinta); font-size: 1rem; }
.camada-risco .selo { display: none; }
.camada-risco .funda .placa { top: 74%; }
.detalhe { grid-column: 1 / -1; display: flex; align-items: center; justify-content: center; font-size: 1rem; font-weight: 600; line-height: 1.25; white-space: pre; }
.detalhe b { font-weight: 800; }
.detalhe i { width: 17px; height: 17px; margin-right: 8px; clip-path: var(--corte-b); }
.zona:focus-visible .placa { outline: 3px solid var(--tinta); outline-offset: 3px; box-shadow: 0 0 0 3px var(--folha-L), 0 0 0 9px var(--folha-L); }

@media (max-width: 1100px) and (min-width: 641px) {
  .nome { font-size: 1rem; }
  .placa { padding: 4px 12px 5px 9px; }
}
/* mapa estreito ao lado da ficha ou num tablet: o risco cabe numa linha só, sem sair do papel */
@media (min-width: 641px) {
  @container mapa (max-width: 860px) {
    .camada-risco .placa { display: grid; grid-template-columns: auto auto; column-gap: 9px; padding: 4px 12px 6px; }
    .camada-risco .detalhe { grid-column: auto; }
    .camada-risco .detalhe .extra { display: none; }
    .camada-risco .detalhe i { width: 16px; height: 16px; margin-right: 6px; }
    /* com o mapa estreito, à direita da torre já estão as árvores da floresta de produção */
    .nome-posto { transform: translate(calc(-100% - 24px), -112%); }
  }
}
/* telemóvel: aproxima-se das zonas, os desenhos crescem e os nomes partem em duas linhas */
@media (max-width: 640px) {
  .mapa { aspect-ratio: 830 / 990; }
  .mundo { inset: 0 auto auto -7.47%; width: 120.48%; aspect-ratio: 1; }
  .zona { width: 30%; }
  .placa, .camada-risco .placa { top: 87%; display: block; padding: 4px 9px 5px; text-align: center; white-space: normal; width: min-content; }
  .camada-risco .funda .placa { top: 77%; }
  .nome, .camada-risco .nome { display: block; font-size: var(--t-nota); line-height: 1.12; }
  .selo { position: absolute; left: -15px; top: -13px; width: 24px; height: 24px; }
  /* junto à margem do mapa, o selo passa para o outro lado para não ficar cortado */
  .encostada .selo { left: auto; right: -13px; }
  .toponimo, .nome-rio { font-size: var(--t-nota); }
  .toponimo { padding: 2px 8px 3px; }
  .nome-posto { transform: translate(calc(-100% - 22px), -112%); }
  .nome-rio { left: 39.6%; top: 77%; }
  .nome-encosta { width: min-content; white-space: normal; }
  .nome-encosta span { display: none; }
  .detalhe { margin-top: 1px; }
  .detalhe .extra { display: none; }
  .detalhe i { width: 15px; height: 15px; margin-right: 6px; }
}
</style>
