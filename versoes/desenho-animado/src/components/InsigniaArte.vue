<script setup>
// As insígnias como medalhas desenhadas. Ganha: tinta e cor. Por ganhar: o esboço a lápis azul,
// na casa tracejada onde a medalha há de entrar, para o estado não depender só da cor.
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { MEDALHAS } from '../desenho/medalhas.js';
defineProps({ id: { type: String, required: true }, ganha: { type: Boolean, default: true } });
</script>

<template>
  <svg viewBox="-2 -2 124 136" class="insignia-arte" :class="{ 'por-ganhar': !ganha }" aria-hidden="true">
    <DesenhoTinta :pecas="ganha ? MEDALHAS[id].ganha : MEDALHAS[id].porGanhar" />
  </svg>
</template>

<style scoped>
.insignia-arte { display: block; width: 100%; height: auto; overflow: visible; }
</style>
