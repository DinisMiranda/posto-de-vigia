<script setup>
/* As quatro variáveis da época: nome, valor, barra e a seta da última mudança (a cor nunca é o único sinal). */
import { computed } from 'vue';
import { ArrowUp, ArrowDown } from 'lucide-vue-next';
import { VARIAVEIS } from '../logica/narrativa.js';
import { useEpocaStore } from '../stores/epoca.js';

const e = useEpocaStore();
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const CURTOS = { risco: 'Risco', orcamento: 'Orçamento', resiliencia: 'Resiliência', confianca: 'Confiança' };

const linhas = computed(() => VARIAVEIS.map(v => {
  const valor = e.estado.variaveis[v.id];
  const delta = e.variacao[v.id] || 0;
  return {
    ...v, valor, delta, curto: CURTOS[v.id],
    texto: `${fmt(valor)}${v.unidade}`,
    // o orçamento enche a barra a partir dos 2 500 € iniciais
    largura: v.id === 'orcamento' ? Math.min(100, valor / 25) : valor,
    bom: delta === 0 ? null : (delta > 0) === v.subirEBom,
  };
}));
</script>

<template>
  <section class="painel-epoca tabuleta" aria-label="Estado da época">
    <h3 class="sr">Estado da época</h3>
    <dl>
      <div v-for="l in linhas" :key="l.id" class="linha" :class="[l.id, { bom: l.bom === true, mau: l.bom === false }]">
        <dt><span class="longo">{{ l.nome }}</span><span class="curto">{{ l.curto }}</span></dt>
        <dd>
          <span class="valor">{{ l.texto }}</span>
          <span v-if="l.delta" class="delta">
            <component :is="l.delta > 0 ? ArrowUp : ArrowDown" aria-hidden="true" />
            <span aria-hidden="true">{{ fmt(Math.abs(l.delta)) }}</span>
            <span class="sr">({{ l.delta > 0 ? 'subiu' : 'desceu' }} {{ fmt(Math.abs(l.delta)) }})</span>
          </span>
          <span class="barra" aria-hidden="true"><span :style="{ width: l.largura + '%' }"></span></span>
        </dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.painel-epoca { padding: 24px 26px 28px; }
dl { margin: 0; display: grid; gap: 17px; }
.linha { display: grid; gap: 2px; }
dt { font-size: var(--t-rotulo); font-weight: 600; color: #D5DCBB; }
.curto { display: none; }
dd { margin: 0; display: grid; grid-template-columns: auto 1fr; align-items: baseline; gap: 5px 10px; }
.valor { font-weight: 800; font-size: 1.625rem; line-height: 1.15; white-space: nowrap; }
.delta { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; font-size: var(--t-rotulo); }
.delta svg { width: 18px; height: 18px; stroke-width: 3.2; }
.bom .delta { color: #B9DB9C; }
.mau .delta { color: #F9BC9B; }
.barra { grid-column: 1 / -1; height: 12px; background: var(--verde-S); }
.barra span { display: block; height: 100%; background: linear-gradient(var(--cor, var(--giesta)) 62%, var(--sombra, var(--giesta-S)) 0); transition: width var(--dur-longa) var(--ease-saida); }
.risco { --cor: #E4694A; --sombra: #A83A26; }
.resiliencia { --cor: #8DBB74; --sombra: #5A8A55; }
.confianca { --cor: var(--ceu-L); --sombra: #5E9A9C; }

/* no telemóvel, uma chapa presa ao topo com os quatro valores */
@media (max-width: 760px) {
  .painel-epoca { position: sticky; top: 0; z-index: 5; padding: 10px var(--gutter) 13px; margin: 0 calc(-1 * var(--gutter)); }
  .painel-epoca::before { clip-path: none; box-shadow: inset 0 -4px 0 var(--verde-S); }
  .painel-epoca::after { display: none; }
  dl { grid-template-columns: minmax(0, .7fr) minmax(0, 1.12fr) minmax(0, 1.12fr) minmax(0, 1.08fr); gap: 9px; }
  dt { font-size: var(--t-nota); line-height: 1.15; }
  .longo { display: none; }
  .curto { display: inline; }
  /* os números alinham em cima e as barras em baixo, haja ou não mudança para mostrar */
  .linha { grid-template-rows: auto 1fr; }
  dd { grid-template-columns: 1fr; align-content: space-between; }
  .valor { font-size: 1.0625rem; }
  .barra { height: 9px; }
  .delta { font-size: var(--t-nota); }
}
</style>
