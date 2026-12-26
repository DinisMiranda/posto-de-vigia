<script setup>
/* Painel do vigia: uma chapa pintada com quatro instrumentos (nível, pontos, perigo e insígnias).
   O perigo é a meia-lua de cinco cores que há à entrada dos parques, com o ponteiro na leitura do dia. */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useVigiaStore } from '../stores/vigia.js';
import { NIVEIS, INSIGNIAS, CLASSES, ZONAS } from '../logica/regras.js';
import InsigniaArte from './InsigniaArte.vue';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { MOSTRADOR, PONTEIRO, EIXO, PINHEIRINHO, PINHEIRINHO_LAPIS, PARAFUSO } from '../desenho/instrumentos.js';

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
  <header class="painel instrumentos" aria-label="Painel do vigia">
    <svg v-for="c in ['ce', 'cd', 'be', 'bd']" :key="c" class="parafuso" :class="c" viewBox="0 0 20 20" aria-hidden="true"><DesenhoTinta :pecas="PARAFUSO" /></svg>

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
      <p class="contador letreiro" aria-hidden="true"><span v-for="(c, i) in String(mostrado)" :key="i" class="casa">{{ c }}</span></p>
      <output class="sr" aria-live="polite">{{ s.pontosVigilancia }} pontos</output>
      <div class="zonas-feitas">
        <ol class="zonas" aria-hidden="true">
          <li v-for="z in ZONAS" :key="z.id" :title="z.nome">
            <svg viewBox="0 0 30 40"><DesenhoTinta :key="s.estados[z.id]" :pecas="s.estados[z.id] === 'concluida' ? PINHEIRINHO : PINHEIRINHO_LAPIS" /></svg>
          </li>
        </ol>
        <p class="nota">{{ s.zonasConcluidas }} de 5 zonas</p>
      </div>
    </section>

    <section class="perigo">
      <h3>Perigo de incêndio {{ s.zonasConcluidas < 5 ? 'nas zonas por concluir' : 'no parque' }}</h3>
      <div class="placa">
        <svg class="mostrador" viewBox="0 0 220 124" aria-hidden="true">
          <DesenhoTinta :pecas="MOSTRADOR" />
          <g class="ponteiro" :style="{ transform: `rotate(${angulo}deg)`, transformOrigin: `${EIXO[0]}px ${EIXO[1]}px` }"><DesenhoTinta :pecas="PONTEIRO" /></g>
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
/* uma chapa verde-água, como as dos comandos antigos, aparafusada à parede */
.painel {
  position: relative; isolation: isolate; flex: none;
  display: grid; grid-template-columns: 1.2fr .78fr 1.34fr 1.28fr; gap: 14px;
  margin: 24px 0 30px; padding: 18px 30px 28px;
}
.painel::after { content: ""; position: absolute; inset: 0; z-index: -2; border-radius: 8px; background: var(--grao-papel, none) 0 0 / 384px, linear-gradient(transparent calc(100% - 12px), var(--agua-2) 0), var(--agua); }
.painel::before { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid transparent; border-image: var(--moldura-grande) 48 / 48px / 16px stretch; }
.parafuso { position: absolute; width: 19px; height: 19px; }
.parafuso.ce { left: 7px; top: 7px; } .parafuso.cd { right: 7px; top: 7px; }
.parafuso.be { left: 7px; bottom: 17px; } .parafuso.bd { right: 7px; bottom: 17px; }

/* cada instrumento tem a sua face de esmalte claro, onde se lê */
.painel > section { position: relative; isolation: isolate; min-width: 0; padding: 11px 16px 13px; }
.painel > section::after { content: ""; position: absolute; inset: 0; z-index: -2; border-radius: 8px; background: var(--folha); }
.painel > section::before { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid transparent; border-image: var(--moldura-solta) 44 / 44px / 14px stretch; }
.painel h3 { font-weight: 600; font-size: var(--t-rotulo); line-height: 1.25; color: var(--tinta-2); }
.valor { font: 400 1.6rem/1.1 var(--titulo); }
.nota { font-size: var(--t-nota); line-height: 1.38; color: var(--tinta-2); }
.nota strong { color: var(--tinta); font-weight: 800; }

/* nível: um tubo com dois troços (0 a 40 e 40 a 240) que se enche com os pontos */
.titulo-nivel { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 10px; }
.escala { margin-top: 7px; }
.escala .barra { position: relative; display: grid; grid-template-columns: 1fr 1fr; height: 20px; border-radius: 7px; background: var(--folha-2); overflow: visible; }
.escala .barra::after { content: ""; position: absolute; inset: 0; border: 1px solid transparent; border-image: var(--moldura-etiqueta) 24 / 24px / 6px stretch; }
.escala .barra span { position: relative; overflow: hidden; }
.escala .barra span:first-child { border-radius: 6px 0 0 6px; }
.escala .barra span + span { border-left: 2.6px solid var(--traco); border-radius: 0 6px 6px 0; }
.escala .barra i { position: absolute; inset: 0; background: linear-gradient(transparent 62%, var(--giesta-2) 0), var(--giesta); border-right: 2.6px solid var(--traco); transform: translateX(calc((var(--t) - 1) * 100% - (1 - var(--t)) * 3px)); transition: transform var(--dur-longa) var(--ease-saida); }
.escala ol { list-style: none; padding: 0; margin: 5px 0 7px; display: grid; grid-template-columns: 1fr auto 1fr; font-size: var(--t-nota); line-height: 1.25; }
.escala li:nth-child(2) { text-align: center; }
.escala li:last-child { text-align: right; }
.escala li b { display: block; width: fit-content; margin: 0 auto; font-weight: 600; color: var(--tinta-2); }
.escala li:first-child b { margin-left: 0; }
.escala li:last-child b { margin-right: 0; }
.escala li.atual b { font-weight: 800; color: var(--tinta); background: linear-gradient(transparent 60%, var(--giesta) 0); }
.escala .pts { font-weight: 700; }
.avancar { margin-top: var(--e-3); }
.avancar .nota { margin-top: var(--e-2); }

/* pontos */
.contador { white-space: nowrap; font-size: 3.9rem; line-height: 1; margin: 5px 0 9px; letter-spacing: 0; -webkit-text-stroke-width: .115em; }
.contador .casa { width: .78em; }
.zonas-feitas { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 12px; }
.zonas { list-style: none; padding: 0; margin: 0; display: flex; gap: 3px; }
.zonas li { width: 21px; }
.zonas svg { display: block; width: 100%; height: auto; overflow: visible; }

/* perigo: o mostrador à esquerda, a leitura em grande ao lado */
.perigo { display: grid; grid-template-columns: minmax(0, 176px) minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 24px; align-items: start; }
.perigo h3 { grid-column: 2; }
.perigo .placa { grid-column: 1; grid-row: 1 / 3; align-self: center; }
.perigo .valor { grid-column: 2; margin-top: 9px; font-size: 1.75rem; }
.mostrador { display: block; width: 100%; height: auto; overflow: visible; }
.ponteiro { transition: transform var(--dur-longa) var(--ease-mola); }
.ipma-pontas { display: flex; justify-content: space-between; margin: 3px 1px 0; font-size: var(--t-nota); line-height: 1.2; color: var(--tinta-2); }

/* insígnias: a medalha e o nome ao lado, duas a duas */
.insignias ul { list-style: none; padding: 0; margin: 5px 0 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; }
.insignias li { display: grid; grid-template-columns: 52px minmax(0, 1fr); align-items: center; gap: 9px; font-size: var(--t-nota); font-weight: 600; line-height: 1.2; color: var(--tinta-2); }
.insignias li.ganha { color: var(--tinta); font-weight: 700; }

@media (max-width: 1359px) {
  .painel { grid-template-columns: minmax(0, 1fr) 188px minmax(0, 1.05fr) 352px; }
  .perigo { grid-template-columns: minmax(0, 146px) minmax(0, 1fr); column-gap: 18px; }
  .perigo .valor { font-size: 1.5rem; }
}
@media (max-width: 1220px) {
  .painel { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .perigo { grid-template-columns: minmax(0, 176px) minmax(0, 1fr); }
}
/* telemóvel: o essencial em quatro tiras baixas, para o mapa aparecer cedo */
@media (max-width: 860px) {
  .insignias ul { gap: 4px 6px; }
  .insignias li { grid-template-columns: 40px minmax(0, 1fr); gap: 7px; }
}
@media (max-width: 640px) {
  .painel { grid-template-columns: minmax(0, 1fr) auto; gap: 8px; margin: 18px 0 24px; padding: 12px 12px 22px; }
  .painel > section { padding: 8px 12px 10px; }
  .parafuso { display: none; }
  .painel h3 { font-size: var(--t-nota); }
  .valor { font-size: 1.35rem; }
  .escala { margin-top: 5px; }
  .escala .barra { height: 16px; }
  .escala ol { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .nivel .nota { margin-top: 6px; line-height: 1.3; }
  .pontos { width: 124px; }
  .contador { font-size: 2.55rem; margin: 5px 0 7px; }
  .zonas { gap: 1px; }
  .zonas li { width: 19px; }
  .perigo, .insignias { grid-column: 1 / -1; }
  .perigo { grid-template-columns: 118px minmax(0, 1fr); column-gap: 14px; grid-template-rows: auto auto; align-content: center; }
  .perigo .valor { align-self: start; margin-top: 2px; font-size: 1.5rem; }
  .ipma-pontas { display: none; }
  .insignias h3 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .insignias ul { margin: 0; gap: 4px 8px; }
  .insignias li { grid-template-columns: 38px minmax(0, 1fr); gap: 7px; line-height: 1.12; }
}
</style>
