<script setup>
/* A letra do jogo não tem algarismos de largura fixa. Aqui cada um vai na sua casa, para os
   números não dançarem quando mudam e ficarem alinhados em coluna. */
defineProps({ valor: { type: [String, Number], required: true } });
</script>

<template>
  <span class="numero-fixo"><span class="sr">{{ valor }}</span><span aria-hidden="true"><span v-for="(c, i) in String(valor)" :key="i" :class="{ casa: c >= '0' && c <= '9' }">{{ c }}</span></span></span>
</template>

<style scoped>
.numero-fixo { position: relative; white-space: pre; }
</style>
