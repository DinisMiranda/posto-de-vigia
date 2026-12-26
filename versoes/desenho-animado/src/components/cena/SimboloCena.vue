<script setup>
/* Um elemento das cenas dos desafios. O desenho vem de desenho/cenas.js; aqui juntam-se os
   letreiros e o pouco que mexe: chamas, brasas e faíscas, aos saltos, como desenho animado. */
import { computed } from 'vue';
import DesenhoTinta from '../../desenho/DesenhoTinta.vue';
import { desenhoDe, LETREIROS } from '../../desenho/cenas.js';

const props = defineProps({ s: { type: String, required: true }, cor: { type: String, default: undefined } });
const pecas = computed(() => desenhoDe(props.s, props.cor) ?? []);
const letreiro = computed(() => LETREIROS[props.s]);
</script>

<template>
  <g class="simbolo">
    <DesenhoTinta :pecas="pecas" />
    <text v-if="letreiro" :x="letreiro[0]" :y="letreiro[1]" :font-size="letreiro[2]" :fill="letreiro[4]" text-anchor="middle">{{ letreiro[3] }}</text>
  </g>
</template>

<style scoped>
text { font-family: var(--letra); font-weight: 800; }
.simbolo :deep(.chamas) { transform-box: view-box; animation: tremer .5s steps(2, jump-none) infinite alternate; }
.simbolo :deep(.fumo) { animation: subir 1.6s steps(3, jump-none) infinite alternate; }
.simbolo :deep(.brilho) { animation: piscar 1.2s steps(2, jump-none) infinite alternate; }
.simbolo :deep(.faulha) { animation: subir .9s steps(3, jump-none) infinite alternate; }
.simbolo :deep(.faiscas) { animation: piscar .4s steps(2, jump-none) infinite alternate; }
@keyframes tremer { to { transform: skewX(3deg) scale(1.02, .97); } }
@keyframes subir { to { transform: translate(2px, -4px); opacity: .7; } }
@keyframes piscar { to { opacity: .45; } }
</style>
