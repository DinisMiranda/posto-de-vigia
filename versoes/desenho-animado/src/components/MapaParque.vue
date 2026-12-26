<script setup>
/* Mapa ilustrado do parque, daqueles que se dão aos visitantes. A paisagem é uma imagem pintada
   uma só vez; por cima ficam as cinco zonas, cada uma um botão com o seu desenho e a sua etiqueta.
   Zona fechada: esboço a lápis azul. Aberta: tinta e cor. O estado lê-se também no selo da etiqueta. */
import { computed, onBeforeUnmount, ref, watchEffect } from 'vue';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import RiscoAgora from '../desenho/RiscoAgora.vue';
import { imagemDaPaisagem, esticar, W, H, H_ALTO } from '../desenho/paisagem.js';
import { ZONA_DESENHO, TORRE, MEIA_ENCOSTA, SELOS, ANEL, ANEL_FOCO, VOLTA_D, ATENCAO, chao } from '../desenho/zonas.js';
import { escuro } from '../desenho/instrumentos.js';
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

const POSTO = { x: 470, y: 152 }, ENCOSTA = { x: 806, y: 462 };

// num ecrã estreito o papel é mais alto; as zonas ficam onde regras.js diz, só com mais espaço entre elas
const estreito = typeof matchMedia !== 'undefined' ? matchMedia('(max-width: 640px)') : null;
const alto = ref(!!estreito?.matches);
const mudar = e => { alto.value = e.matches; };
estreito?.addEventListener('change', mudar);
onBeforeUnmount(() => estreito?.removeEventListener('change', mudar));

const paisagem = ref(null);
watchEffect(() => { const pedido = alto.value; imagemDaPaisagem(pedido).then(u => { if (pedido === alto.value) paisagem.value = u; }); });

const em = (v, total) => `${(v / total * 100).toFixed(2)}%`;
const lugar = ({ x, y }) => ({ left: em(x, W), top: alto.value ? em(esticar(y), H_ALTO) : em(y, H) });

// a clareira onde cada desenho assenta: terra batida, papel por desenhar ou a cor do perigo
const feitas = new Map();
function clareira(i, ...cores) {
  const chave = i + cores.join();
  if (!feitas.has(chave)) feitas.set(chave, chao(800 + i, ...cores));
  return feitas.get(chave);
}
const zonas = computed(() => ZONAS.map((z, i) => {
  const estado = props.estados[z.id], risco = props.riscos[z.id], classe = classeDe(risco), fechada = estado === 'bloqueada';
  return {
    ...z, estado, risco, classe,
    // no telemóvel o nome parte antes da última palavra
    nome2: z.nome.replace(/ (?=.* )/g, '\u00A0'),
    desenho: ZONA_DESENHO[z.id][fechada ? 'lapis' : 'cor'],
    chao: fechada ? clareira(i, '#F9F2E3', '#E3D9C4') : clareira(i, '#E8D28C', '#CDB05F', '#8B6B33'),
    perigo: clareira(i, classe.cor, escuro(classe.cor, 0.78), '#231C18'),
  };
}));

function teclado(e, id) {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); emit('escolher', id); }
}
</script>

<template>
  <div class="mapa" :class="`camada-${camada}`" role="group" aria-label="Carta do parque. Escolhe uma zona.">
    <div class="recorte"><div class="mundo">
      <img v-if="paisagem" class="paisagem" :src="paisagem" alt="" draggable="false">
      <!-- na vista de risco, uma folha de papel vegetal acalma a paisagem -->
      <div class="veu" aria-hidden="true"></div>

      <svg class="marco posto" viewBox="-40 -122 80 132" :style="lugar(POSTO)" aria-hidden="true"><DesenhoTinta :pecas="TORRE" /></svg>
      <p class="toponimo nome-posto">Posto de vigia</p>
      <p class="toponimo nome-rio">Ribeira da<br>Fervença</p>

      <!-- Meia Encosta: a faixa de folhosas plantada em março, a tracejado -->
      <template v-if="mosaico">
        <svg class="marco encosta" viewBox="-104 -60 208 112" :style="lugar(ENCOSTA)" aria-hidden="true"><DesenhoTinta :pecas="MEIA_ENCOSTA" /></svg>
        <p class="toponimo nome-encosta">Meia Encosta <span>folhosas</span></p>
      </template>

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
          <g v-if="camada === 'risco'" transform="translate(0,4) scale(1.2)"><DesenhoTinta :key="z.classe.nome" :pecas="z.perigo" /></g>
          <DesenhoTinta v-else :key="z.estado" :pecas="z.chao" />
          <g class="desenho"><DesenhoTinta :key="z.estado" :pecas="z.desenho" /></g>
          <g v-if="sugerida === z.id && z.estado === 'por-explorar' && selecionada !== z.id" class="atencao"><DesenhoTinta :pecas="ATENCAO" /></g>
          <g v-if="selecionada === z.id" class="anel"><RiscoAgora :pecas="ANEL" :guia="VOLTA_D" :caixa="[-124, -122, 248, 200]" /></g>
          <g class="anel-foco" transform="scale(1.04)"><DesenhoTinta :pecas="ANEL_FOCO" /></g>
        </svg>
        <span class="placa">
          <svg class="selo" viewBox="0 0 28 28" aria-hidden="true"><DesenhoTinta :key="z.estado" :pecas="SELOS[z.estado]" /></svg>
          <span class="nome">{{ z.nome2 }}</span>
          <span v-if="camada === 'risco'" class="detalhe"><i :style="{ background: z.classe.cor }"></i><span class="extra">Risco </span><b>{{ z.risco }}%</b><span class="extra"> · {{ z.classe.nome }}</span></span>
        </span>
      </div>
    </div></div>
  </div>
</template>

<style scoped>
.mapa { position: relative; isolation: isolate; aspect-ratio: 1000 / 680; user-select: none; container: mapa / inline-size; }
.mapa::after { content: ""; position: absolute; inset: -5px; z-index: 9; pointer-events: none; border: 1px solid transparent; border-image: var(--moldura-solta) 44 / 44px / 14px stretch; }
.mapa::before { content: ""; position: absolute; inset: 0; z-index: 8; pointer-events: none; border-radius: 5px; background: var(--grao-papel, none) 0 0 / 384px; }
.recorte { position: absolute; inset: 0; overflow: hidden; border-radius: 5px; background: var(--prado); }
.mundo { position: absolute; inset: 0; }
.paisagem { position: absolute; inset: 0; width: 100%; height: 100%; animation: aparecer .2s linear; }
@keyframes aparecer { from { opacity: 0; } }
.veu { position: absolute; inset: 0; background: var(--folha); opacity: 0; transition: opacity var(--dur-media) linear; }
.camada-risco .veu { opacity: .7; }

.marco { position: absolute; overflow: visible; }
.posto { width: 8%; transform: translate(-50%, -92.4%); }
.encosta { width: 20.8%; transform: translate(-50%, -53.6%); }
.toponimo { position: absolute; font-weight: 700; font-size: 1rem; line-height: 1.12; paint-order: stroke fill; -webkit-text-stroke: 5px var(--folha); stroke-linejoin: round; pointer-events: none; }
.nome-posto { left: 51.2%; top: 14.4%; }
.nome-rio { left: 39.4%; top: 86.4%; color: var(--noite); -webkit-text-stroke-color: #DCE9AE; transform: rotate(-3deg); }
.nome-encosta { left: 80.6%; top: 67.2%; transform: translateX(-50%); text-align: center; font-size: 1.0625rem; white-space: nowrap; -webkit-text-stroke-color: #CBE08F; }
.nome-encosta span { display: block; font-size: var(--t-nota); font-weight: 600; }
.camada-risco .nome-rio, .camada-risco .nome-encosta { -webkit-text-stroke-color: var(--folha); }

/* ---------- zonas ---------- */
.zona { position: absolute; width: 21.4%; aspect-ratio: 248 / 200; transform: translate(-50%, -61%); cursor: pointer; outline: none; pointer-events: none; }
.arte { display: block; width: 100%; height: 100%; overflow: visible; }
.alvo { fill: transparent; pointer-events: all; }
.placa { pointer-events: auto; }
.zona:hover, .zona:focus-visible { z-index: 3; }
.zona.selecionada { z-index: 2; }
.zona.bloqueada { cursor: not-allowed; }
.desenho { transition: transform var(--dur-media) var(--ease-mola); transform-origin: 0 40px; }
.zona:hover .desenho { transform: translateY(-5px) rotate(-1.2deg); }
.zona:active .desenho { transform: none; transition-duration: .06s; }

/* a etiqueta com o nome */
.placa {
  --cor-placa: var(--folha); --moldura: var(--moldura-etiqueta);
  position: absolute; isolation: isolate; left: 50%; top: 85%; transform: translateX(-50%);
  display: grid; grid-template-columns: auto auto; align-items: center; column-gap: 7px;
  padding: 5px 15px 7px 10px; border-radius: 8px;
  color: var(--tinta); box-shadow: 2px 4px 0 rgba(35, 28, 24, .26);
  white-space: nowrap; transition: transform var(--dur-media) var(--ease-mola);
}
.placa::after { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid transparent; border-radius: 8px; background: var(--cor-placa); border-image: var(--moldura) 24 / 24px / 6px stretch; }
.nome { font-weight: 800; font-size: 1.0625rem; line-height: 1.2; }
.selo { width: 26px; height: 26px; margin: -3px 0; overflow: visible; }
.por-explorar .placa { --cor-placa: #FFE48C; }
.concluida .placa { --cor-placa: var(--certo-fundo); }
.bloqueada .placa { --moldura: var(--moldura-etiqueta-lapis); }
.bloqueada .nome { font-weight: 700; color: var(--tinta-2); }
.zona:hover .placa { transform: translate(-50%, 3px); }
.camada-risco .placa { --cor-placa: var(--folha); --moldura: var(--moldura-etiqueta); }
.camada-risco .nome { color: var(--tinta); font-size: 1rem; }
.camada-risco .placa { display: block; padding: 4px 14px 7px; text-align: center; }
.camada-risco .selo { display: none; }
.camada-risco .funda .placa { top: 74%; }
.detalhe { grid-column: 1 / -1; display: flex; align-items: center; justify-content: center; font-size: 1rem; font-weight: 600; line-height: 1.25; white-space: pre; }
.detalhe b { font: 400 1.125rem/1.2 var(--titulo); }
.detalhe i { width: 19px; height: 19px; margin-right: 8px; border: 2.5px solid var(--traco); border-radius: 52% 48% 45% 55%; }

.anel-foco { display: none; }
.zona:focus-visible .anel-foco { display: inline; }
.zona:focus-visible .anel { display: none; }
.zona:focus-visible .placa { outline: 3px solid var(--foco); outline-offset: 3px; }

@media (max-width: 1100px) and (min-width: 641px) {
  .nome, .toponimo { font-size: 1rem; }
  .placa { padding: 4px 12px 6px 8px; }
}
/* mapa estreito ao lado do caderno ou num tablet: o risco cabe numa linha só, sem sair do papel */
@media (min-width: 641px) {
  @container mapa (max-width: 860px) {
    .camada-risco .placa { display: grid; grid-template-columns: auto auto; column-gap: 9px; padding: 4px 12px 6px; }
    .camada-risco .detalhe { grid-column: auto; }
    .camada-risco .detalhe .extra { display: none; }
    .camada-risco .detalhe i { width: 17px; height: 17px; margin-right: 6px; }
  }
}
/* telemóvel: aproxima-se das zonas, os desenhos crescem e os nomes partem em duas linhas */
@media (max-width: 640px) {
  .mapa { aspect-ratio: 830 / 990; }
  .mundo { inset: 0 auto auto -7.47%; width: 120.48%; aspect-ratio: 1; }
  .posto { width: 10%; }
  .zona { width: 30%; }
  .placa, .camada-risco .placa { top: 87%; display: block; padding: 3px 8px 5px; text-align: center; white-space: normal; width: min-content; }
  .camada-risco .funda .placa { top: 77%; }
  .nome, .camada-risco .nome { display: block; font-size: var(--t-nota); line-height: 1.12; }
  .selo { position: absolute; left: -17px; top: -15px; width: 25px; height: 25px; margin: 0; }
  /* junto à margem do mapa, o selo passa para o outro lado para não ficar cortado */
  .encostada .selo { left: auto; right: -13px; }
  .toponimo { font-size: var(--t-nota); }
  .nome-posto { left: auto; right: 56.5%; top: 9.4%; }
  .nome-rio { left: 39.6%; top: 77%; }
  .nome-encosta { top: 58.4%; white-space: normal; width: min-content; line-height: 1.02; }
  .nome-encosta span { display: none; }
  .detalhe { margin-top: 1px; }
  .detalhe .extra { display: none; }
  .detalhe b { font-size: 1.1875rem; }
  .detalhe i { width: 16px; height: 16px; margin-right: 6px; }
}
</style>
