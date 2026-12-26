<script setup>
/* A janela corrida da cabine: a noite da abertura vista de dentro, com o incêndio ao longe a
   noroeste. Liga o fim da cena (a entrada pela janela) ao interior do posto. */
import { computed } from 'vue';
import TelaImpressa from '../desenho/TelaImpressa.vue';
import { pintarJanela } from '../desenho/cabine.js';
import { useEpocaStore } from '../stores/epoca.js';

const epoca = useEpocaStore();
// Diário da Época: as cinzas de julho (NO_03, opção C) deixam fumo do lado do parque de merendas
const susto = computed(() => !!epoca.estado.marcas.susto);
</script>

<template>
  <TelaImpressa class="janelas" :pintar="(x, w, h) => pintarJanela(x, w, h, susto)" :chave="susto" />
</template>

<style scoped>
.janelas { flex: none; width: calc(100% + 2 * var(--gutter)); height: 176px; margin: 0 calc(-1 * var(--gutter)); }
@media (max-width: 760px) { .janelas { height: 138px; } }
</style>
