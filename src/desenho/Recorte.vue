<script setup>
/* Mostra dentro de um <svg> as peças feitas por desenho(). */
defineProps({ pecas: { type: Array, required: true } });
</script>

<template><path v-for="(p, i) in pecas" :key="i" :d="p.d" :fill="p.cor" :class="p.classe" /></template>
