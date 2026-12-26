<script setup>
/* Progresso como risquinhos no caderno: quatro traços e o quinto a cortá-los. A lápis azul os que
   faltam, a tinta os feitos. É só decoração; o texto "Pergunta X de Y" é o que os leitores de ecrã leem. */
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { RISQUINHOS } from '../desenho/instrumentos.js';
defineProps({ total: { type: Number, required: true }, feitas: { type: Number, required: true } });
</script>

<template>
  <svg class="marcas" :viewBox="`0 0 ${total >= 5 ? 56 : total * 12 + 4} 42`" aria-hidden="true">
    <g v-for="(r, i) in RISQUINHOS.slice(0, total)" :key="i" :class="{ feito: i < feitas }">
      <g class="lapis"><DesenhoTinta :pecas="r.lapis" /></g>
      <g class="tinta"><DesenhoTinta :pecas="r.tinta" /></g>
    </g>
  </svg>
</template>

<style scoped>
.marcas { height: 38px; width: auto; flex: none; overflow: visible; }
.tinta { clip-path: inset(0 0 100% 0); }
.feito .tinta { clip-path: inset(-4px); transition: clip-path .34s var(--ease-saida); }
.feito .lapis { opacity: 0; }
</style>
