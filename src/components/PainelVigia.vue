<script setup>
/* Painel do vigia: uma tabuleta com quatro leituras (nível, pontos, perigo e insígnias). O perigo é
   a meia-lua de cinco cores que há à entrada dos parques, com o ponteiro na leitura do dia. */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useVigiaStore } from '../stores/vigia.js';
import { NIVEIS, INSIGNIAS, CLASSES, ZONAS } from '../logica/regras.js';
import InsigniaArte from './InsigniaArte.vue';
import Recorte from '../desenho/Recorte.vue';
import { MOSTRADOR, PONTEIRO, EIXO, PINHEIRINHO, PINHEIRINHO_APAGADO } from '../desenho/instrumentos.js';

const s = useVigiaStore();
const reduzir = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- pontos: contagem animada (o valor anunciado é sempre o final) ----------
const mostrado = ref(s.pontosVigilancia);
let pedido = 0;
watch(() => s.pontosVigilancia, (novo, antigo) => {
  cancelAnimationFrame(pedido);
  if (reduzir || antigo === undefined) { mostrado.value = novo; return; }
  const ini = performance.now(), de = mostrado.value, dur = Math.min(1400, 500 + Math.abs(novo - de) * 12);
  const passo = t => {
    const q = Math.min(1, (t - ini) / dur), e = 1 - (1 - q) ** 3;
    mostrado.value = Math.round(de + (novo - de) * e);
    if (q < 1) pedido = requestAnimationFrame(passo);
  };
  pedido = requestAnimationFrame(passo);
});
onBeforeUnmount(() => cancelAnimationFrame(pedido));

// ---------- nível: dois troços da escala (0–40 e 40–240), cada um enche com os pontos ----------
const indice = computed(() => NIVEIS.findIndex(n => n.id === s.nivel));
const trocos = computed(() => {
  const p = s.pontosVigilancia, [, vig, gua] = NIVEIS;
  return [
    Math.min(1, p / vig.pontos),
    Math.max(0, Math.min(1, (p - vig.pontos) / (gua.pontos - vig.pontos))),
  ];
});
const progresso = computed(() => Math.round(50 * (trocos.value[0] + trocos.value[1])));
const proximo = computed(() => NIVEIS[indice.value + 1]);
// o ponteiro vai de -90 (0) a 90 graus (100): cada classe do IPMA ocupa 36
const angulo = computed(() => s.perigoDoDia.valor * 1.8 - 90);
</script>

<template>
  <header class="painel instrumentos tabuleta" aria-label="Painel do vigia">
    <section class="nivel">
      <div class="titulo-nivel">
        <h3>Nível</h3>
        <p class="valor">{{ s.nivelAtual.nome }}</p>
      </div>
      <div class="escala">
        <div class="barra" role="progressbar" :aria-valuenow="progresso" aria-valuemin="0" aria-valuemax="100" :aria-valuetext="`${s.pontosVigilancia} pontos, nível ${s.nivelAtual.nome}`" aria-label="Progresso nos níveis">
          <span v-for="(t, i) in trocos" :key="i"><i :style="{ '--t': t }"></i></span>
        </div>
        <ol aria-label="Níveis">
          <li v-for="(n, i) in NIVEIS" :key="n.id" :class="{ atual: i === indice }" :aria-current="i === indice ? 'step' : null">
            <b>{{ n.nome }}</b> <span class="pts">{{ n.pontos }}</span>
          </li>
        </ol>
      </div>
      <p v-if="s.proximoNivel" class="nota">
        Para {{ s.proximoNivel.nivel.nome }}:
        <strong v-if="s.proximoNivel.pontos">mais {{ s.proximoNivel.pontos }} pontos</strong>
        <template v-if="s.proximoNivel.pontos && s.proximoNivel.zonas.length"> e </template>
        <template v-if="s.proximoNivel.zonas.length">concluir {{ s.proximoNivel.zonas.join(', ') }}</template>.
      </p>
      <p v-else class="nota">Chegaste ao nível mais alto.</p>
      <div v-if="s.podeAvancar" class="avancar">
        <button type="button" class="botao pequeno" @click="s.avancarSemPontuacao()">Avançar sem a pontuação</button>
        <p class="nota">Passas já a {{ proximo.nome }}. Os pontos em falta ganham-se depois, a repetir desafios.</p>
      </div>
    </section>

    <section class="pontos">
      <h3>Pontos de vigilância</h3>
      <p class="contador" aria-hidden="true"><span v-for="(c, i) in String(mostrado)" :key="i" class="casa">{{ c }}</span></p>
      <output class="sr" aria-live="polite">{{ s.pontosVigilancia }} pontos</output>
      <div class="zonas-feitas">
        <ol class="zonas" aria-hidden="true">
          <li v-for="z in ZONAS" :key="z.id" :title="z.nome">
            <svg viewBox="0 0 30 40"><Recorte :pecas="s.estados[z.id] === 'concluida' ? PINHEIRINHO : PINHEIRINHO_APAGADO" /></svg>
          </li>
        </ol>
        <p class="nota">{{ s.zonasConcluidas }} de 5 zonas</p>
      </div>
    </section>

    <section class="perigo">
      <h3>Perigo de incêndio {{ s.zonasConcluidas < 5 ? 'nas zonas por concluir' : 'no parque' }}</h3>
      <div class="placa">
        <svg class="mostrador" viewBox="0 0 220 118" aria-hidden="true">
          <Recorte :pecas="MOSTRADOR" />
          <g class="ponteiro" :style="{ transform: `rotate(${angulo}deg)`, transformOrigin: `${EIXO[0]}px ${EIXO[1]}px` }"><Recorte :pecas="PONTEIRO" /></g>
        </svg>
        <p class="ipma-pontas" aria-hidden="true"><span>Reduzido</span><span>Máximo</span></p>
      </div>
      <p class="valor">{{ s.perigoDoDia.nome }}</p>
      <ol class="sr" aria-label="Classes de perigo do IPMA">
        <li v-for="c in CLASSES" :key="c.nome" :aria-current="s.perigoDoDia.nome === c.nome ? 'true' : null">{{ c.nome }}</li>
      </ol>
    </section>

    <section class="insignias">
      <h3>Insígnias</h3>
      <ul>
        <li v-for="i in INSIGNIAS" :key="i.id" :class="{ ganha: s.insignias.includes(i.id) }" :title="i.criterio">
          <InsigniaArte :id="i.id" :ganha="s.insignias.includes(i.id)" />
          <span>{{ i.nome }}</span>
          <span class="sr">{{ s.insignias.includes(i.id) ? '(ganha)' : '(por ganhar)' }}: {{ i.criterio }}</span>
        </li>
      </ul>
    </section>
  </header>
</template>

<style scoped>
.painel { flex: none; display: grid; grid-template-columns: 1.3fr .72fr 1.32fr 1.34fr; margin: 26px 0 30px; padding: 24px 12px 26px; }
/* quatro leituras na mesma tabuleta, separadas por um filete */
.painel > section { min-width: 0; padding: 0 24px; }
.painel > section + section { box-shadow: inset 2px 0 0 var(--verde-L); }
.painel h3 { font-weight: 600; font-size: var(--t-rotulo); line-height: 1.25; color: #D5DCBB; }
.valor { font-size: 1.75rem; font-weight: 800; line-height: 1.1; }
.nota { font-size: var(--t-nota); line-height: 1.38; color: #D5DCBB; }
.nota strong { color: var(--folha); font-weight: 700; }

/* nível: uma régua com dois troços (0 a 40 e 40 a 240) que se enche com os pontos */
.titulo-nivel { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 11px; }
.escala { margin-top: 9px; }
.escala .barra { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; height: 14px; }
.escala .barra span { position: relative; overflow: hidden; background: var(--verde-S); }
.escala .barra i { position: absolute; inset: 0; background: linear-gradient(var(--giesta) 64%, var(--giesta-S) 0); transform: translateX(calc((var(--t) - 1) * 100%)); transition: transform var(--dur-longa) var(--ease-saida); }
.escala ol { list-style: none; padding: 0; margin: 6px 0 9px; display: grid; grid-template-columns: 1fr auto 1fr; font-size: var(--t-nota); line-height: 1.25; color: #D5DCBB; }
.escala li:nth-child(2) { text-align: center; }
.escala li:last-child { text-align: right; }
.escala li b { font-weight: 600; }
.escala li.atual, .escala li.atual b { font-weight: 800; color: var(--giesta); }
.avancar { margin-top: 12px; }
.avancar .nota { margin-top: 8px; }

/* pontos */
.contador { white-space: nowrap; font-size: 4rem; font-weight: 800; line-height: .94; margin: 6px 0 9px -.05em; color: var(--giesta); }
.zonas-feitas { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
.zonas { list-style: none; padding: 0; margin: 0; display: flex; gap: 2px; }
.zonas li { width: 22px; }
.zonas svg { display: block; width: 100%; height: auto; overflow: visible; }

/* perigo: o mostrador à esquerda, a leitura em grande ao lado */
.perigo { display: grid; grid-template-columns: minmax(0, 184px) minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 24px; align-items: start; }
.perigo h3 { grid-column: 2; }
.perigo .placa { grid-column: 1; grid-row: 1 / 3; align-self: center; }
.perigo .valor { grid-column: 2; margin-top: 8px; }
.mostrador { display: block; width: 100%; height: auto; overflow: visible; }
.ponteiro { transition: transform var(--dur-longa) var(--ease-mola); }
.ipma-pontas { display: flex; justify-content: space-between; margin-top: 5px; font-size: var(--t-nota); line-height: 1.2; color: #D5DCBB; }

/* insígnias: o emblema e o nome ao lado, duas a duas */
.insignias ul { list-style: none; padding: 0; margin: 7px 0 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px 12px; }
.insignias li { display: grid; grid-template-columns: 54px minmax(0, 1fr); align-items: center; gap: 11px; font-size: var(--t-nota); font-weight: 500; line-height: 1.2; color: #D5DCBB; }
.insignias li.ganha { color: var(--folha); font-weight: 700; }

@media (max-width: 1359px) {
  .painel { grid-template-columns: minmax(0, 1.05fr) 190px minmax(0, 1fr) minmax(0, 1.2fr); }
  .painel > section { padding: 0 18px; }
  .perigo { grid-template-columns: minmax(0, 146px) minmax(0, 1fr); column-gap: 18px; }
  .valor { font-size: 1.5rem; }
}
@media (max-width: 1220px) {
  .painel { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); row-gap: 24px; }
  .painel > section:nth-child(odd) { box-shadow: none; }
  .perigo { grid-template-columns: minmax(0, 176px) minmax(0, 1fr); }
}
/* telemóvel: o essencial em tiras baixas, para o mapa aparecer cedo */
@media (max-width: 640px) {
  .painel { grid-template-columns: minmax(0, 1fr) auto; gap: 16px 0; margin: 16px 0 24px; padding: 20px 8px 22px; }
  .painel > section { padding: 0 14px; }
  .painel h3 { font-size: var(--t-nota); }
  .valor { font-size: 1.375rem; }
  .escala { margin-top: 7px; }
  .escala .barra { height: 12px; }
  .escala ol { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .nivel .nota { margin-top: 9px; line-height: 1.3; }
  .pontos { width: 132px; }
  .contador { font-size: 2.9rem; margin: 3px 0 7px; }
  .zonas { gap: 0; }
  .zonas li { width: 20px; }
  .painel > .perigo, .painel > .insignias { grid-column: 1 / -1; margin: 0 14px; padding: 16px 0 0; box-shadow: inset 0 2px 0 var(--verde-L); }
  .perigo { grid-template-columns: 118px minmax(0, 1fr); column-gap: 16px; grid-template-rows: auto auto; align-content: center; }
  .perigo .valor { align-self: start; margin-top: 2px; }
  .ipma-pontas { display: none; }
  .insignias h3 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .insignias ul { margin: 0; gap: 8px; }
  .insignias li { grid-template-columns: 40px minmax(0, 1fr); gap: 9px; line-height: 1.14; }
}
</style>
