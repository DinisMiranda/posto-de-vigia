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
  <section class="painel-epoca papel" aria-label="Estado da época">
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
.painel-epoca { --moldura: var(--moldura-c); padding: 18px 20px 22px; }
dl { margin: 0; display: grid; gap: var(--e-4); }
.linha { display: grid; gap: 2px; }
dt { font-size: var(--t-rotulo); font-weight: 600; color: var(--tinta-2); }
.curto { display: none; }
dd { margin: 0; display: grid; grid-template-columns: auto 1fr; align-items: baseline; gap: 3px 10px; }
.valor { font: 400 1.5rem/1.15 var(--titulo); white-space: nowrap; }
.delta { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; font-size: var(--t-rotulo); color: var(--tinta-2); }
.delta svg { width: 18px; height: 18px; stroke-width: 3.2; }
.bom .delta { color: var(--certo); }
.mau .delta { color: var(--errado); }
/* o mesmo tubo do nível, mais fino */
.barra { grid-column: 1 / -1; position: relative; height: 14px; border-radius: 6px; background: var(--folha-2); overflow: hidden; }
.barra::after { content: ""; position: absolute; inset: 0; border: 2.4px solid var(--traco); border-radius: 6px 5px 7px 5px; }
.barra span { display: block; height: 100%; background: linear-gradient(transparent 60%, rgba(35, 28, 24, .2) 0), var(--cor, var(--giesta)); border-right: 2.4px solid var(--traco); transition: width var(--dur-longa) var(--ease-saida); }
.risco { --cor: var(--telha); }
.resiliencia { --cor: var(--verde); }
.confianca { --cor: var(--ceu); }

/* no telemóvel, uma tira de papel presa ao topo com os quatro valores */
@media (max-width: 760px) {
  .painel-epoca { position: sticky; top: 0; z-index: 5; padding: 9px var(--gutter) 13px; margin: 0 calc(-1 * var(--gutter)); }
  .painel-epoca::before { inset: auto 0 0; height: 12px; border: 0; background: var(--risco-largo) bottom / 100% 12px no-repeat; z-index: 1; }
  dl { grid-template-columns: minmax(0, .7fr) minmax(0, 1.12fr) minmax(0, 1.12fr) minmax(0, 1.08fr); gap: 9px; }
  dt { font-size: var(--t-nota); line-height: 1.15; }
  .longo { display: none; }
  .curto { display: inline; }
  /* os números alinham em cima e as barras em baixo, haja ou não mudança para mostrar */
  .linha { grid-template-rows: auto 1fr; }
  dd { grid-template-columns: 1fr; align-content: space-between; }
  .valor { font-size: 1.0625rem; }
  .barra { height: 11px; }
  .delta { font-size: var(--t-nota); }
}
</style>
