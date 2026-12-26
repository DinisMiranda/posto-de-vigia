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
  <section class="painel-epoca" aria-label="Estado da época">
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
.painel-epoca { border: 1px solid var(--madeira-3); border-radius: var(--raio); background: var(--madeira); padding: var(--e-4) var(--e-5); }
dl { margin: 0; display: grid; gap: var(--e-4); }
.linha { display: grid; gap: 4px; }
dt { font-size: var(--t-rotulo); color: var(--texto-2); }
.curto { display: none; }
dd { margin: 0; display: grid; grid-template-columns: auto 1fr; align-items: baseline; gap: 2px 10px; }
.valor { font-family: var(--serif); font-weight: 700; font-size: 1.5rem; color: var(--texto); font-variant-numeric: tabular-nums; }
.delta { display: inline-flex; align-items: center; gap: 2px; font-weight: 600; font-size: var(--t-rotulo); color: var(--texto-2); }
.delta svg { width: 16px; height: 16px; }
.bom .delta { color: var(--bom-madeira); }
.mau .delta { color: var(--mau-madeira); }
.barra { grid-column: 1 / -1; height: 6px; background: rgba(243, 234, 219, .12); }
.barra span { display: block; height: 100%; background: var(--texto-2); transition: width var(--dur-longa) var(--ease-saida); }
.risco .barra span { background: var(--brasa); }

/* no telemóvel, uma barra fixa no topo com os quatro valores */
@media (max-width: 760px) {
  .painel-epoca { position: sticky; top: 0; z-index: 5; padding: 10px 12px; border-radius: 0; margin: 0 calc(-1 * var(--gutter)); border-width: 0 0 1px; }
  dl { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  dt { font-size: var(--t-nota); line-height: 1.15; }
  .longo { display: none; }
  .curto { display: inline; }
  dd { grid-template-columns: 1fr; }
  .valor { font-size: 1.1rem; }
  .delta { font-size: var(--t-nota); }
}
@media (prefers-reduced-motion: reduce) { .barra span { transition: none; } }
</style>
