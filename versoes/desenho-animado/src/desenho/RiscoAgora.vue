<script setup>
/* Um risco que aparece como se a caneta o fizesse agora: as peças ficam por baixo de uma máscara
   que corre ao longo da linha `guia`. Uma só vez, ao entrar. */
import { useId } from 'vue';
import DesenhoTinta from './DesenhoTinta.vue';
defineProps({
  pecas: { type: Array, required: true },
  guia: { type: String, required: true },
  /** largura da máscara: folgada, para apanhar o traço todo */
  largura: { type: Number, default: 30 },
  /** x, y, largura e altura do desenho */
  caixa: { type: Array, required: true },
});
const id = useId();
</script>

<template>
  <mask :id="id" maskUnits="userSpaceOnUse" :x="caixa[0]" :y="caixa[1]" :width="caixa[2]" :height="caixa[3]">
    <path class="guia" :d="guia" pathLength="1" :stroke-width="largura" />
  </mask>
  <g :mask="`url(#${id})`"><DesenhoTinta :pecas="pecas" /></g>
</template>

<style scoped>
.guia { fill: none; stroke: #fff; stroke-dasharray: 1; animation: riscar .44s var(--ease-saida); }
@keyframes riscar { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
</style>
