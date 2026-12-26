<script setup>
/* Progresso como as marcas dos trilhos: amarelo e vermelho quer dizer caminho certo. As que faltam
   ainda não têm tinta. É só decoração; o texto "Pergunta X de Y" é o que os leitores de ecrã leem. */
defineProps({ total: { type: Number, required: true }, feitas: { type: Number, required: true } });
</script>

<template>
  <svg class="marcas" :viewBox="`0 0 ${total * 34 - 8} 20`" aria-hidden="true">
    <g v-for="i in total" :key="i" :transform="`translate(${(i - 1) * 34}, 0)`" :class="{ feito: i <= feitas }">
      <path class="cima" d="M0 .6L26 0L25.6 8L.4 8.4Z" /><path class="baixo" d="M.4 11.6L25.6 11.2L26 19.4L0 20Z" />
    </g>
  </svg>
</template>

<style scoped>
.marcas { height: 20px; width: auto; flex: none; }
@media (max-width: 480px) { .marcas { height: 15px; } }
.marcas path { fill: #D8CA9F; transition: fill var(--dur-media) var(--ease-saida); }
.feito .cima { fill: var(--giesta); }
.feito .baixo { fill: var(--telha); transition-delay: .1s; }
</style>
