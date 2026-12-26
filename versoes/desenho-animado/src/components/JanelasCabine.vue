<script setup>
/* As janelas da cabine: a noite da abertura vista de dentro, com o incêndio ao longe a noroeste.
   Liga o fim da cena (o zoom para dentro da janela) ao interior do posto. */
import { ref } from 'vue';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { JANELAS, JANELA_LARGA, FUMO_SUSTO, BINOCULOS, CANECA } from '../desenho/cabine.js';
import { ceraDeCeu } from '../desenho/papelaria.js';
import { useEpocaStore } from '../stores/epoca.js';

const epoca = useEpocaStore();
const cera = ref('none');
ceraDeCeu('#1F3A63', 512, 180, 0.86, 0.3).then(u => { if (u) cera.value = `url("${u}")`; });
</script>

<template>
  <div class="janelas" :class="{ susto: epoca.estado.marcas.susto }" :style="{ '--cera-noite': cera }" aria-hidden="true">
    <div v-for="(j, i) in JANELAS" :key="i" class="janela">
      <div class="vidro">
        <svg :viewBox="`0 0 ${JANELA_LARGA} 130`" preserveAspectRatio="xMidYMid slice">
          <DesenhoTinta :pecas="j" />
          <!-- Diário da Época: as cinzas de julho (NO_03, opção C) deixam fumo do lado do parque de merendas -->
          <DesenhoTinta v-if="i === 2 && epoca.estado.marcas.susto" :pecas="FUMO_SUSTO" />
        </svg>
      </div>
      <span class="montante"></span>
    </div>
    <div class="parapeito"></div>
    <svg class="coisa binoculos" viewBox="-54 -62 96 70"><DesenhoTinta :pecas="BINOCULOS" /></svg>
    <svg class="coisa caneca" viewBox="-24 -70 60 78"><DesenhoTinta :pecas="CANECA" /></svg>
  </div>
</template>

<style scoped>
.janelas {
  position: relative; flex: none;
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 26px;
  margin: 0 calc(-1 * var(--gutter)); padding: 28px var(--gutter) 32px;
}
.janela { position: relative; height: 118px; }
.janela::after { content: ""; position: absolute; inset: 0; border: 1px solid transparent; border-image: var(--caixilho) 40 / 40px / 6px stretch; }
.vidro { position: absolute; inset: 10px; overflow: hidden; background: var(--cera-noite) center / 100% 100%, var(--noite); }
.vidro svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.montante { position: absolute; top: 10px; bottom: 10px; left: calc(50% - 12px); width: 24px; background: var(--montante) center / 100% 100% no-repeat; }
.parapeito { position: absolute; left: 0; right: 0; bottom: 0; height: 34px; background: var(--parapeito) center / 100% 100% no-repeat; }
.coisa { position: absolute; bottom: 18px; overflow: visible; transform: translateX(-50%); }
.binoculos { left: 50%; width: 80px; }
.caneca { left: calc(75% - var(--gutter) / 2 + 4px); width: 48px; }

@media (max-width: 900px) {
  .janelas { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
  .janela { height: 112px; }
  .janela:nth-child(2) { display: none; }
  .binoculos { left: 34%; width: 72px; }
  .caneca { left: 66%; }
}
@media (max-width: 560px) {
  .janelas { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; padding: 18px var(--gutter) 28px; }
  .janela { height: 88px; }
  .parapeito { height: 30px; }
  /* no telemóvel ficam a do incêndio e a da lua; se houver fumo de julho, essa troca com a da lua */
  .janela:nth-child(3) { display: none; }
  .susto .janela:nth-child(3) { display: block; }
  .susto .janela:nth-child(4) { display: none; }
  .binoculos { display: none; }
  .caneca { left: 50%; width: 38px; bottom: 15px; }
}
</style>
