<script setup>
/* Um elemento das cenas dos desafios, impresso nas tintas da hora a que a cena se passa. O desenho
   vem de desenho/cenarios.js; aqui juntam-se o letreiro e o pouco que mexe: lume, brasas e fumo. */
import { computed } from 'vue';
import Recorte from '../../desenho/Recorte.vue';
import { coisa } from '../../desenho/cenarios.js';

const props = defineProps({
  s: { type: String, required: true },
  cor: { type: String, default: undefined },
  cenario: { type: String, required: true },
  /** para duas pessoas na mesma cena não saírem iguais */
  numero: { type: Number, default: 0 },
});
const c = computed(() => coisa(props.s, props.cor, props.cenario, props.numero));
</script>

<template>
  <g class="simbolo">
    <Recorte :pecas="c.pecas" />
    <text v-if="c.letreiro" :x="c.letreiro.x" :y="c.letreiro.y" :font-size="c.letreiro.corpo" :fill="c.letreiro.cor" text-anchor="middle">{{ c.letreiro.texto }}</text>
  </g>
</template>

<style scoped>
text { font-family: var(--letra); font-weight: 700; }
.simbolo :deep(.chamas) { transform-box: fill-box; transform-origin: 50% 100%; animation: arder 1.1s ease-in-out infinite alternate; }
.simbolo :deep(.fumo), .simbolo :deep(.faulha) { transform-box: fill-box; transform-origin: 50% 100%; animation: subir 2.4s ease-in-out infinite alternate; }
.simbolo :deep(.brilho), .simbolo :deep(.faiscas) { animation: avivar .9s ease-in-out infinite alternate; }
@keyframes arder { from { transform: scaleY(.95) skewX(-1.5deg); } to { transform: scaleY(1.05) skewX(2.5deg); } }
@keyframes subir { from { transform: none; } to { transform: translateY(-3px) skewX(-5deg); opacity: .75; } }
@keyframes avivar { from { opacity: 1; } to { opacity: .55; } }
</style>
