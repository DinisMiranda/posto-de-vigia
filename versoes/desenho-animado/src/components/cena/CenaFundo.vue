<script setup>
/* O fundo de uma cena, pintado à mão por desenho/fundos.js e posto como imagem dentro do SVG. */
import { ref, watchEffect } from 'vue';
import { fundo, LISO } from '../../desenho/fundos.js';

const props = defineProps({ tipo: { type: String, required: true } });
const imagem = ref(null);
watchEffect(() => { const pedido = props.tipo; fundo(pedido).then(u => { if (pedido === props.tipo) imagem.value = u; }); });
</script>

<template>
  <image v-if="imagem" :href="imagem" width="1200" height="700" />
  <template v-else>
    <rect width="1200" height="700" :fill="LISO[tipo][2]" /><rect width="1200" height="410" :fill="LISO[tipo][1]" /><rect width="1200" height="368" :fill="LISO[tipo][0]" />
  </template>
</template>
