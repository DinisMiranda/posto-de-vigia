<script setup>
/* Mostra as peças feitas por desenho() dentro de um <svg>. */
import { useId } from 'vue';
defineProps({ pecas: { type: Array, required: true } });
const id = useId();
</script>

<template>
  <template v-for="(p, i) in pecas" :key="i">
    <clipPath v-if="p.recorte" :id="`${id}-${i}`"><path :d="p.recorte" /></clipPath>
    <path :d="p.d" :fill="p.cor" :fill-rule="p.recorte ? 'evenodd' : undefined" :clip-path="p.recorte ? `url(#${id}-${i})` : undefined" :class="p.classe" />
  </template>
</template>
