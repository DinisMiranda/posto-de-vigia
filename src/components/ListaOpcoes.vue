<script setup>
/* Opções de resposta (A, B, C). Usada no quiz, no desafio final e nos desafios de escolha. */
import { Check, X } from 'lucide-vue-next';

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
      </span>
      <span class="texto">{{ o.texto }}</span>
    </button>
  </fieldset>
</template>

<style scoped>
.letra svg { width: 24px; height: 24px; stroke-width: 3.4; }
.opcao.escolhida { --ponta: var(--tinta); }
.opcao.escolhida .letra { color: var(--giesta); }
.opcao.certa { --face: var(--certo-fundo); --ponta: var(--certo); font-weight: 700; animation: assentar-opcao .3s var(--ease-saida); }
.opcao.errada { --face: var(--errado-fundo); --ponta: var(--errado); color: var(--tinta); }
.opcao.certa .letra, .opcao.errada .letra { color: var(--creme); }
.opcao.errada .texto { text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--errado) 60%, transparent); text-decoration-thickness: 1.5px; }
.opcao.errada:not(:disabled) { animation: abanar .32s; }
@keyframes assentar-opcao { 40% { transform: translateY(var(--altura)); } }
@keyframes abanar { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
</style>
