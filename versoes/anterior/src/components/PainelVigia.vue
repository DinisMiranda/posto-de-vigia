<script setup>
/* Painel do vigia: um só painel com quatro leituras (nível, pontos, perigo e insígnias).
   O nível usa a barra de escala da carta militar; o perigo, a escala do IPMA em plano. */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useVigiaStore } from '../stores/vigia.js';
import { NIVEIS, INSIGNIAS, CLASSES, ZONAS } from '../logica/regras.js';
import InsigniaArte from './InsigniaArte.vue';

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
</script>

<template>
  <header class="painel instrumentos" aria-label="Painel do vigia">
    <section class="nivel">
      <h3>Nível</h3>
      <p class="valor">{{ s.nivelAtual.nome }}</p>
      <div class="escala">
        <div class="barra" role="progressbar" :aria-valuenow="progresso" aria-valuemin="0" aria-valuemax="100" :aria-valuetext="`${s.pontosVigilancia} pontos, nível ${s.nivelAtual.nome}`" aria-label="Progresso nos níveis">
          <span v-for="(t, i) in trocos" :key="i"><i :style="{ transform: `scaleX(${t})` }"></i></span>
        </div>
        <ol aria-label="Níveis">
          <li v-for="(n, i) in NIVEIS" :key="n.id" :class="{ atual: i === indice }" :aria-current="i === indice ? 'step' : null">
            <b>{{ n.nome }}</b><span class="pts">{{ n.pontos }}</span>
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
        <button type="button" class="botao secundario" @click="s.avancarSemPontuacao()">Avançar sem a pontuação</button>
        <p class="nota">Passas já a {{ proximo.nome }}. Os pontos em falta ganham-se depois, a repetir desafios.</p>
      </div>
    </section>

    <section class="pontos">
      <h3>Pontos de vigilância</h3>
      <p class="contador leitura" aria-hidden="true">{{ mostrado }}</p>
      <output class="sr" aria-live="polite">{{ s.pontosVigilancia }} pontos</output>
      <p class="nota">{{ s.zonasConcluidas }} de 5 zonas</p>
      <ol class="zonas" aria-hidden="true">
        <li v-for="z in ZONAS" :key="z.id" :class="{ feita: s.estados[z.id] === 'concluida' }" :title="z.nome"></li>
      </ol>
    </section>

    <section class="perigo">
      <h3>Perigo de incêndio {{ s.zonasConcluidas < 5 ? 'nas zonas por concluir' : 'no parque' }}</h3>
      <p class="valor">{{ s.perigoDoDia.nome }}</p>
      <ol class="ipma" aria-label="Classes de perigo do IPMA">
        <li v-for="c in CLASSES" :key="c.nome" :class="{ atual: s.perigoDoDia.nome === c.nome }" :style="{ '--c': c.cor }" :aria-current="s.perigoDoDia.nome === c.nome ? 'true' : null">
          <span class="sr">{{ c.nome }}</span>
        </li>
      </ol>
      <p class="ipma-pontas" aria-hidden="true"><span>Reduzido</span><span>Máximo</span></p>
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
/* um só painel, com réguas finas entre os instrumentos */
.painel {
  display: grid;
  grid-template-columns: 1.35fr .8fr 1.1fr 1fr;
  margin: 26px 0 22px;
  border: 1px solid var(--madeira-3);
  border-radius: var(--raio);
  background: var(--madeira-2);
}
.painel > section { padding: var(--e-4) var(--e-5) var(--e-5); min-width: 0; }
.painel > section + section { border-left: 1px solid var(--madeira-3); }
.painel h3 { font: 500 var(--t-rotulo)/1.3 var(--cond); color: var(--texto-2); margin-bottom: var(--e-2); }
.valor { font: 700 1.75rem/1.1 var(--serif); }
.nota { font-size: var(--t-rotulo); line-height: 1.4; color: var(--texto-2); margin-top: var(--e-3); }
.nota strong { color: var(--texto); font-weight: 600; }

/* nível: barra de escala de carta militar, com troços alternados */
.escala { margin-top: var(--e-4); }
.escala .barra { display: grid; grid-template-columns: 1fr 1fr; height: 10px; border: 1.5px solid var(--texto); }
.escala .barra span { position: relative; overflow: hidden; }
.escala .barra span + span { border-left: 1.5px solid var(--texto); }
.escala .barra i { position: absolute; inset: 0; background: var(--texto); transform-origin: left; transition: transform var(--dur-longa) var(--ease-saida); }
.escala ol { list-style: none; padding: 0; margin: 6px 0 0; display: grid; grid-template-columns: repeat(3, 1fr); font-size: var(--t-rotulo); line-height: 1.25; color: var(--texto-2); }
.escala li b { display: block; font-weight: 600; color: var(--texto); }
.escala li.atual b { color: var(--lampada); }
.escala li:nth-child(2) { text-align: center; }
.escala li:last-child { text-align: right; }
.escala .pts { font-family: var(--mono); font-size: var(--t-nota); }
.avancar { margin-top: var(--e-3); }
.avancar .nota { margin-top: var(--e-2); }

/* pontos */
.contador { font: 600 2.75rem/1 var(--mono); font-variant-numeric: tabular-nums; letter-spacing: -.02em; color: var(--texto); }
.zonas { list-style: none; padding: 0; margin: var(--e-2) 0 0; display: flex; gap: 6px; }
.zonas li { width: 22px; height: 6px; background: var(--madeira-3); transition: background-color var(--dur-media); }
.zonas li.feita { background: var(--texto); }

/* perigo: a escala do IPMA em plano; a classe atual tem contorno, além da cor */
.ipma { list-style: none; padding: 0; margin: var(--e-3) 0 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 3px; }
.ipma li { height: 12px; background: var(--c); opacity: .38; }
.ipma li.atual { opacity: 1; outline: 2px solid var(--texto); outline-offset: 2px; }
.ipma-pontas { display: flex; justify-content: space-between; margin-top: 6px; font-size: var(--t-nota); color: var(--texto-2); }

/* insígnias: carimbos com o nome por baixo */
.insignias ul { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--e-3) var(--e-2); }
.insignias li { display: grid; justify-items: center; gap: 6px; text-align: center; font-size: var(--t-nota); line-height: 1.2; color: var(--texto-2); }
.insignias li :deep(svg) { width: min(56px, 100%); }
.insignias li > span { overflow-wrap: anywhere; }
.insignias li.ganha { color: var(--lampada); }
.insignias li.ganha > span { color: var(--texto); }

@media (max-width: 980px) {
  .insignias ul { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .painel { grid-template-columns: 1fr 1fr; }
  .painel > section:nth-child(3) { border-left: 0; }
  .painel > section:nth-child(n+3) { border-top: 1px solid var(--madeira-3); }
}
@media (max-width: 520px) {
  .painel { margin: 18px 0; }
  .painel > section { padding: 14px 16px 18px; grid-column: 1 / -1; border-left: 0 !important; }
  .painel > section + section { border-top: 1px solid var(--madeira-3); }
  .pontos { display: grid; grid-template-columns: auto 1fr; column-gap: 16px; align-items: end; }
  .pontos h3, .pontos .zonas { grid-column: 1 / -1; }
  .pontos .nota { margin: 0; }
  .valor { font-size: 1.5rem; }
  .contador { font-size: 2.25rem; }
  .insignias li :deep(svg) { width: 52px; }
}
</style>
