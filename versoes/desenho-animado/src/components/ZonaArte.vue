<script setup>
/* O desenho da zona, o mesmo do mapa, de pé na borda de baixo da folha do título. */
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { ZONA_DESENHO, chao } from '../desenho/zonas.js';
import { ZONAS } from '../logica/regras.js';
const props = defineProps({ id: { type: String, required: true } });
const terra = chao(860 + ZONAS.findIndex(z => z.id === props.id), '#E8D28C', '#CDB05F', '#8B6B33');
</script>

<template>
  <svg class="zona-arte" viewBox="-104 -96 208 152" aria-hidden="true">
    <DesenhoTinta :pecas="terra" />
    <DesenhoTinta :pecas="ZONA_DESENHO[id].cor" />
  </svg>
</template>

<style scoped>
.zona-arte { flex: none; width: 212px; height: 155px; margin: -46px 0 -34px; overflow: visible; }
@media (max-width: 900px) { .zona-arte { width: 164px; height: 120px; margin: -34px 0 -30px; } }
@media (max-width: 640px) { .zona-arte { display: none; } }
</style>
