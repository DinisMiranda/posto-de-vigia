<script setup>
// As insígnias como carimbos a uma tinta (currentColor), com a cor herdada de quem as mostra.
// Ganha: orla cheia e desenho a traço inteiro. Por ganhar: orla tracejada e desenho esbatido,
// para o estado não depender só da cor.
defineProps({ id: { type: String, required: true }, ganha: { type: Boolean, default: true } });
</script>

<template>
  <svg viewBox="0 0 64 64" class="insignia-arte" :class="{ apagada: !ganha }" aria-hidden="true"
       fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="32" cy="32" r="29" class="orla" :stroke-dasharray="ganha ? null : '3 4'" />
    <circle v-if="ganha" cx="32" cy="32" r="25" stroke-width="1" />
    <g class="desenho">
      <template v-if="id === 'conhecedor-serra'">
        <!-- a serra com um pinheiro à frente -->
        <path d="M13 44 L24 27 L30 35 L37 23 L51 44" />
        <path d="M32 47 V41 M32 27 L38 36 H35 L40 42 H24 L29 36 H26 Z" />
        <path d="M12 47 H52" />
      </template>
      <template v-else-if="id === 'estrategista'">
        <!-- chama com um visto: o fogo evitado -->
        <path d="M32 13 C36 22 44 26 44 36 C44 44 38 50 32 50 C26 50 20 44 20 36 C20 30 23 27 26 23 C27 28 29 30 31 31 C30 25 30 19 32 13 Z" />
        <path d="M27 38 L31 42 L38 34" />
      </template>
      <template v-else-if="id === 'outro-verao'">
        <!-- dois sóis: duas épocas, dois finais -->
        <circle cx="25" cy="30" r="6" />
        <path d="M25 19 V21 M25 39 V41 M14 30 H16 M34 30 H36 M17.5 22.5 L19 24 M31 36 L32.5 37.5 M17.5 37.5 L19 36 M31 24 L32.5 22.5" />
        <circle cx="40" cy="38" r="5" />
        <path d="M14 47 H50" />
      </template>
      <template v-else>
        <!-- a torre de vigia a observar -->
        <path d="M24 16 H40 L38 22 H26 Z" />
        <path d="M27 22 V29 H37 V22" />
        <path d="M28 29 L24 50 M36 29 L40 50 M26 40 H38" />
        <path d="M43 24 C46 26 48 29 48 32" />
      </template>
    </g>
  </svg>
</template>

<style scoped>
.insignia-arte { display: block; width: 100%; height: auto; }
.apagada .desenho { opacity: .5; }
.apagada .orla { opacity: .7; }
</style>
