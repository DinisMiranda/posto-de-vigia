<script setup>
/* Opções de resposta (A, B, C). Usada no quiz, no desafio final e nos desafios de escolha. */
import { Check, X } from 'lucide-vue-next';
import RiscoAgora from '../desenho/RiscoAgora.vue';
import { ANEL_LETRA, ANEL_LETRA_D } from '../desenho/instrumentos.js';

defineProps({
  opcoes: { type: Array, required: true },
  /** id da opção escolhida na última tentativa */
  escolhida: { type: String, default: null },
  /** id da opção certa, só quando já se pode revelar */
  certa: { type: String, default: null },
  /** opções já tentadas e erradas, ou eliminadas por uma pista */
  riscadas: { type: Array, default: () => [] },
  bloqueada: { type: Boolean, default: false },
  legenda: { type: String, required: true },
});
const emit = defineEmits(['escolher']);
const letras = 'ABCDE';
</script>

<template>
  <fieldset class="opcoes" :disabled="bloqueada">
    <legend class="sr">{{ legenda }}</legend>
    <button
      v-for="(o, i) in opcoes" :key="o.id" type="button" class="opcao"
      :class="{
        certa: certa === o.id,
        errada: riscadas.includes(o.id) || (certa && escolhida === o.id && certa !== o.id),
        escolhida: escolhida === o.id && !certa,
      }"
      :disabled="riscadas.includes(o.id)"
      :aria-pressed="escolhida === o.id"
      @click="emit('escolher', o.id)"
    >
      <span class="letra" aria-hidden="true">
        <Check v-if="certa === o.id" />
        <X v-else-if="riscadas.includes(o.id) || (certa && escolhida === o.id)" />
        <template v-else>{{ letras[i] }}</template>
        <!-- círculo à caneta à volta da letra escolhida -->
        <svg v-if="escolhida === o.id && !certa" class="circulo" viewBox="0 0 48 48"><RiscoAgora :pecas="ANEL_LETRA" :guia="ANEL_LETRA_D" :largura="12" :caixa="[-4, -4, 56, 56]" /></svg>
      </span>
      <span class="texto"><span class="realce">{{ o.texto }}</span></span>
    </button>
  </fieldset>
</template>

<style scoped>

.letra svg:not(.circulo) { width: 22px; height: 22px; stroke-width: 3.4; }
.circulo { position: absolute; inset: -11px; width: calc(100% + 22px); height: calc(100% + 22px); pointer-events: none; overflow: visible; }

.opcao.certa { --face: var(--certo-fundo); font-weight: 700; animation: assentar-opcao .34s var(--ease-mola); }
.opcao.certa .letra { background: var(--certo); color: #FFFBF1; }
.opcao.errada { --face: var(--errado-fundo); }
.opcao.errada .letra { background: var(--errado); color: #FFFBF1; }
.opcao.errada .realce { text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--errado) 55%, transparent); text-decoration-thickness: 1.5px; }
.opcao.errada:not(:disabled) { animation: abanar .32s; }
@keyframes assentar-opcao { 40% { transform: scale(1.012) rotate(-.25deg); } }
@keyframes abanar { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
</style>
