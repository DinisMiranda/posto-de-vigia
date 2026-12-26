<script setup>
// As insígnias como emblemas bordados. Por ganhar, são uma prova a uma só tinta, para o estado se
// distinguir pelo desenho e não por uma cor.
import Recorte from '../desenho/Recorte.vue';
import { INSIGNIA } from '../desenho/insignias.js';
defineProps({
  id: { type: String, required: true },
  ganha: { type: Boolean, default: true },
  /** onde assenta: 'chapa', 'papel' ou 'madeira' */
  sobre: { type: String, default: 'chapa' },
});
</script>

<template>
  <svg viewBox="4 4 112 116" class="insignia-arte" :class="{ 'por-ganhar': !ganha }" aria-hidden="true">
    <Recorte :pecas="ganha ? INSIGNIA[id].ganha : INSIGNIA[id].porGanhar[sobre]" />
  </svg>
</template>

<style scoped>
.insignia-arte { display: block; width: 100%; height: auto; overflow: visible; }
</style>
