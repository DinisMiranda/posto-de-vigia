<script setup>
/* A estampa da zona, na tabuleta do título: o mesmo desenho do mapa, à hora do seu desafio. */
import TelaImpressa from '../desenho/TelaImpressa.vue';
import { pintarEstampa } from '../desenho/cenarios.js';
const props = defineProps({ id: { type: String, required: true } });
</script>

<template>
  <div class="zona-arte"><TelaImpressa :pintar="(x, w, h) => pintarEstampa(x, w, h, props.id)" :chave="id" /></div>
</template>

<style scoped>
.zona-arte { position: relative; flex: none; width: 292px; height: 172px; margin: -4px 0; padding: 7px; background: var(--folha); }
.zona-arte::after { content: ""; position: absolute; inset: 0; background: var(--grao-tinta, none) 0 0 / 384px; }
.zona-arte .tela { width: 100%; height: 100%; }
@media (max-width: 1000px) { .zona-arte { width: 226px; height: 138px; } }
@media (max-width: 720px) { .zona-arte { display: none; } }
</style>
