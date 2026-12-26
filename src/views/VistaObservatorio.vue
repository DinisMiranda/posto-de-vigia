<script setup>
/* Observatório: histórico, causas e risco estimado por zona (valores ilustrativos). */
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, Lock, Info, Telescope } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import { ZONAS, zonaPorId, classeDe, resumoZona } from '../logica/regras.js';
import obs from '../dados/observatorio.json';
import InsigniaArte from '../components/InsigniaArte.vue';
import NumeroFixo from '../components/NumeroFixo.vue';
import Recorte from '../desenho/Recorte.vue';
import { desenho } from '../desenho/recorte.js';

const props = defineProps({ id: { type: String, default: '' } });
const s = useVigiaStore();
const router = useRouter();

const acessivel = id => s.estados[id] === 'concluida' || s.eGuardiao;
const primeira = ZONAS.find(z => acessivel(z.id))?.id || null;
const atual = computed(() => (props.id && acessivel(props.id) ? props.id : primeira));
const zona = computed(() => atual.value && zonaPorId(atual.value));
const dados = computed(() => atual.value && obs.zonas[atual.value]);
const risco = computed(() => atual.value && s.riscoPorZona[atual.value]);
const consultadas = computed(() => ZONAS.filter(z => (s.consultasObservatorio[z.id] || 0) > 0).length);

watch(atual, id => { if (id) s.abrirObservatorio(id); }, { immediate: true });
function escolher(id) { if (acessivel(id)) router.replace({ name: 'observatorio', params: { id } }); }

// ---------- gráfico de barras do histórico ----------
const G = { w: 560, h: 200, m: { t: 18, r: 8, b: 26, l: 30 } };
const maxOc = computed(() => Math.max(12, ...(dados.value?.ocorrencias || [0])));
const barras = computed(() => {
  if (!dados.value) return [];
  const iw = G.w - G.m.l - G.m.r, ih = G.h - G.m.t - G.m.b;
  const passo = iw / obs.anos.length, larg = Math.min(30, passo - 8);
  return dados.value.ocorrencias.map((v, i) => {
    const alt = (v / maxOc.value) * ih;
    const x = G.m.l + i * passo + (passo - larg) / 2, y = G.m.t + ih - alt;
    // cada coluna tem o lado do sol e o lado da sombra; a zero fica só a linha de base
    const chao = G.m.t + ih, meio = x + larg * 0.66, t = i % 2 ? 1 : -1;
    const pecas = alt < 4 ? [] : desenho(e => {
      e.grupo('sol', () => e.cor([[x, y + t], [x + larg, y - t], [x + larg, chao], [x, chao]], '#5E9A9C'));
      e.grupo('sombra', () => e.cor([[meio - 1, y - t * 0.4], [x + larg, y - t], [x + larg, chao], [meio + 1, chao]], '#3E7880'));
    }, {});
    return { ano: obs.anos[i], v, x, y, larg, pecas, alvo: { x: G.m.l + i * passo, w: passo } };
  });
});
const grelha = computed(() => {
  const ih = G.h - G.m.t - G.m.b;
  return [0, Math.round(maxOc.value / 2), maxOc.value].map(v => ({ v, y: G.m.t + ih - (v / maxOc.value) * ih }));
});
const sobre = ref(null);
const total = computed(() => dados.value?.ocorrencias.reduce((a, b) => a + b, 0) || 0);

const contribuicoes = computed(() => dados.value && obs.fatores.map(f => ({
  ...f, valor: dados.value.fatores[f.id], pontos: Math.round(100 * f.peso * dados.value.fatores[f.id]), max: Math.round(100 * f.peso),
})).sort((a, b) => b.pontos - a.pontos));
const principal = computed(() => contribuicoes.value?.[0]);

const resumo = computed(() => atual.value && resumoZona(atual.value));

// ---------- pergunta do trilho (GDD 1.1 e 2.1): aparece depois de ver as duas zonas ----------
const viuAsDuas = computed(() => (s.consultasObservatorio.merendas || 0) > 0 && (s.consultasObservatorio.trilho || 0) > 0);
// mostra a última resposta guardada, para não aparecer em branco depois de recarregar
const escolhidos = ref([...(s.perguntaTrilho?.fatores || [])]);
const resposta = ref(s.perguntaTrilho ? s.perguntaTrilho.acertou : null);
function responder() {
  if (!escolhidos.value.length) return;
  resposta.value = s.responderPerguntaTrilho(escolhidos.value);
}

const comparacao = computed(() => ZONAS.map(z => ({
  ...z, risco: s.riscoPorZona[z.id], total: obs.zonas[z.id].ocorrencias.reduce((a, b) => a + b, 0),
})).sort((a, b) => b.risco - a.risco));
</script>

<template>
  <div class="vista-obs">
    <RouterLink class="voltar" :to="{ name: 'mapa' }"><ArrowLeft aria-hidden="true" /> Voltar ao mapa</RouterLink>
    <div class="cabecalho-vista tabuleta">
      <div>
        <p class="etiqueta"><Telescope aria-hidden="true" /> Observatório</p>
        <h2>Os números por trás de cada zona</h2>
        <p class="lead">Histórico de ocorrências, causas mais frequentes e uma estimativa do risco para o próximo verão, com os fatores que a explicam.</p>
      </div>
      <div class="observador">
        <div class="mini-insignia"><InsigniaArte id="observador" sobre="madeira" :ganha="s.insignias.includes('observador')" /></div>
        <p><strong>Observador</strong><br>{{ consultadas }} de 5 zonas consultadas</p>
      </div>
    </div>

    <p class="aviso bilhete"><Info aria-hidden="true" /> <span>{{ obs.aviso }}</span></p>

    <div class="separadores" role="tablist" aria-label="Zonas">
      <button
        v-for="z in ZONAS" :key="z.id" type="button" role="tab" class="separador papelinho"
        :class="{ ativo: atual === z.id }" :aria-selected="atual === z.id" :disabled="!acessivel(z.id)"
        @click="escolher(z.id)"
      >
        <Lock v-if="!acessivel(z.id)" aria-hidden="true" /> {{ z.nome }}
      </button>
    </div>

    <p v-if="!zona" class="vazio papel">Ainda não há dados abertos. Cada zona concluída desbloqueia os seus dados aqui.</p>

    <section v-else class="painel papel" role="tabpanel" :aria-label="zona.nome">
      <div class="topo-painel">
        <div>
          <h3>{{ zona.nome }}</h3>
          <p class="nota">{{ dados.nota }}</p>
        </div>
        <div class="risco" :style="{ '--c': classeDe(risco).cor }">
          <p class="rotulo">Risco estimado para o próximo verão</p>
          <p class="numero">{{ risco }}<span>%</span></p>
          <p class="classe">{{ classeDe(risco).nome }}</p>
        </div>
      </div>

      <p class="resumo">Risco {{ resumo.classe.toLowerCase() }} ({{ resumo.risco }}%). O que mais pesa: {{ resumo.fatorNome.toLowerCase() }}.</p>

      <div class="graficos">
        <figure class="grafico">
          <figcaption>Ocorrências por ano, 2015–2024 <span class="muted">· {{ total }} no total</span></figcaption>
          <div class="svg-envolvente">
            <svg :viewBox="`0 0 ${G.w} ${G.h}`" role="img" :aria-label="`Ocorrências por ano em ${zona.nome}`" @mouseleave="sobre = null">
              <g class="grelha">
                <template v-for="l in grelha" :key="l.v">
                  <line v-if="l.v" :x1="G.m.l" :x2="G.w - G.m.r" :y1="l.y" :y2="l.y" />
                  <text :x="G.m.l - 6" :y="l.y + 4" text-anchor="end">{{ l.v }}</text>
                </template>
              </g>
              <g v-for="(b, i) in barras" :key="b.ano">
                <g :class="{ ativa: sobre === i }"><Recorte :pecas="b.pecas" /></g>
                <text v-if="i % 3 === 0 || i === barras.length - 1" :x="b.x + b.larg / 2" :y="G.h - 8" text-anchor="middle" class="eixo">{{ b.ano }}</text>
                <rect :x="b.alvo.x" :y="G.m.t" :width="b.alvo.w" :height="G.h - G.m.t - G.m.b" fill="transparent" class="alvo-barra" @mouseenter="sobre = i" @focus="sobre = i" tabindex="0" :aria-label="`${b.ano}: ${b.v} ocorrências`" />
              </g>
              <rect class="base" :x="G.m.l - 6" :y="G.h - G.m.b - 1" :width="G.w - G.m.l - G.m.r + 10" height="3" />
              <g v-if="sobre !== null" class="dica" :transform="`translate(${Math.min(barras[sobre].x + barras[sobre].larg / 2, G.w - 60)},${barras[sobre].y - 8})`">
                <g class="balao"><path d="M-46 -29L45 -28L46 -3L6 -3L0 3L-6 -3L-45 -2Z" /><text y="-9.5" text-anchor="middle">{{ barras[sobre].ano }}: {{ barras[sobre].v }}</text></g>
              </g>
            </svg>
          </div>
        </figure>

        <figure class="grafico">
          <figcaption>Causas mais frequentes</figcaption>
          <ul class="hbarras">
            <li v-for="[nome, v] in dados.causas" :key="nome">
              <span class="nome">{{ nome }}</span>
              <span class="trilho"><span class="enchimento" :style="{ width: v + '%' }"></span></span>
              <span class="v">{{ v }}%</span>
            </li>
          </ul>
        </figure>
      </div>

      <div class="fatores">
        <h4>Porque é que esta zona tem este risco?</h4>
        <p class="explica">O modelo soma quatro fatores, cada um com o seu peso. Aqui pesa mais: <strong>{{ principal.nome.toLowerCase() }}</strong>.</p>
        <ul class="hbarras fatores-lista">
          <li v-for="f in contribuicoes" :key="f.id">
            <span class="nome">{{ f.nome }} <small>peso {{ Math.round(f.peso * 100) }}%</small></span>
            <span class="trilho" :title="f.texto"><span class="enchimento" :style="{ width: (f.pontos / 35) * 100 + '%' }"></span><span class="teto" :style="{ left: (f.max / 35) * 100 + '%' }"></span></span>
            <span class="v">+{{ f.pontos }}</span>
            <span class="txt">{{ f.texto }}</span>
          </li>
        </ul>
        <p class="soma">Total: <strong>{{ risco }}%</strong>. A marca vertical é o máximo que cada fator pode somar.</p>
      </div>
    </section>

    <section v-if="viuAsDuas" class="pergunta papel" aria-labelledby="pergunta-titulo">
      <h3 id="pergunta-titulo">O parque de merendas tem mais gente. Porque é que o trilho tem mais risco?</h3>
      <p class="nota">Compara os fatores das duas zonas e escolhe os que explicam a diferença.</p>
      <form @submit.prevent="responder">
        <fieldset>
          <legend class="sr">Fatores</legend>
          <label v-for="f in obs.fatores" :key="f.id" class="opcao-fator bilhete">
            <input v-model="escolhidos" type="checkbox" :value="f.id" />
            <span><strong>{{ f.nome }}</strong> <span class="comp">merendas {{ Math.round(obs.zonas.merendas.fatores[f.id] * 100) }}, trilho {{ Math.round(obs.zonas.trilho.fatores[f.id] * 100) }}</span></span>
          </label>
        </fieldset>
        <button type="submit" class="botao primario" :disabled="!escolhidos.length">Responder</button>
      </form>
      <p class="retorno" aria-live="polite">
        <template v-if="resposta === true">Certo. O trilho tem mais mato acumulado, mais declive e menos vigilância. Os visitantes pesam mais nas merendas, mas não chegam para compensar.</template>
        <template v-else-if="resposta === false">Ainda não. Procura os fatores em que o trilho está pior do que as merendas e deixa de fora o que joga a favor do trilho.</template>
      </p>
    </section>

    <section v-if="s.eGuardiao" class="comparar papel">
      <h3>Comparar as cinco zonas</h3>
      <p class="nota">Acesso completo de Guardião. Mais ocorrências não quer dizer mais risco: compara a estrada com a floresta de produção.</p>
      <table>
        <thead><tr><th scope="col">Zona</th><th scope="col">Ocorrências 2015–2024</th><th scope="col">Risco estimado</th></tr></thead>
        <tbody>
          <tr v-for="z in comparacao" :key="z.id">
            <th scope="row">{{ z.nome }}</th>
            <td><NumeroFixo :valor="z.total" /></td>
            <td><span class="ponto" :style="{ background: classeDe(z.risco).cor }"></span><NumeroFixo :valor="`${z.risco}%`" /> · {{ classeDe(z.risco).nome }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
.observador { display: flex; align-items: center; gap: 14px; line-height: 1.35; }
.mini-insignia { width: 70px; }
.aviso { display: flex; gap: 10px; align-items: flex-start; width: fit-content; max-width: 100%; margin-bottom: 24px; }
.aviso svg { flex: none; margin-top: 3px; }
.separadores { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 20px; }
.separador { padding: 4px 17px 5px 16px; border: 0; cursor: pointer; }
.separador:hover:not(:disabled) { --cor-papel: var(--folha-L); }
.separador.ativo { --cor-papel: var(--verde); color: var(--creme); font-weight: 800; }
.separador:disabled { --cor-papel: #D9DEC3; color: var(--tinta-2); font-weight: 600; cursor: not-allowed; }
.vazio { padding: 26px; font-size: 1.125rem; }
.painel { padding: 28px 32px 32px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 26px; }
.topo-painel { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 18px 30px; }
.topo-painel h3, .pergunta h3, .comparar h3 { font-size: 1.875rem; line-height: 1.12; text-wrap: balance; }
.nota { color: var(--tinta-2); margin-top: 6px; max-width: 60ch; }
.risco .rotulo { font-weight: 600; color: var(--tinta-2); }
.risco .numero { font-size: 3.75rem; font-weight: 800; line-height: 1; margin: 2px 0 2px -.04em; }
.risco .numero span { font-size: .55em; }
.risco .classe { display: flex; align-items: center; gap: 9px; font-weight: 800; }
.risco .classe::before, .ponto { content: ""; flex: none; width: 21px; height: 21px; clip-path: var(--corte-c); background: var(--c); }
.resumo { font-size: 1.1875rem; font-weight: 700; line-height: 1.4; }
.graficos { display: grid; grid-template-columns: 1.3fr 1fr; gap: 24px 38px; }
.grafico { margin: 0; min-width: 0; }
figcaption { font-weight: 800; margin-bottom: 10px; }
.muted { font-weight: 500; }
.svg-envolvente svg { display: block; width: 100%; height: auto; overflow: visible; }
.grelha line { stroke: var(--folha-2); stroke-width: 2; }
.grelha text, .eixo { font: 600 15px var(--letra); fill: var(--tinta-2); }
.base { fill: var(--tinta); }
.alvo-barra { outline: none; }
.alvo-barra:focus-visible { stroke: var(--foco); stroke-width: 2.5; }
.ativa :deep(.sol) { fill: var(--giesta); }
.ativa :deep(.sombra) { fill: var(--giesta-S); }
.dica path { fill: var(--tinta); }
.dica text { font: 700 15px var(--letra); fill: var(--creme); }
.hbarras { list-style: none; padding: 0; margin: 0; display: grid; gap: 14px; }
.hbarras li { display: grid; grid-template-columns: minmax(120px, 1fr) 2fr 48px; gap: 4px 12px; align-items: center; line-height: 1.3; }
.hbarras .nome { font-weight: 600; }
.hbarras .nome small { font-size: var(--t-nota); font-weight: 500; color: var(--tinta-2); }
.trilho { position: relative; height: 16px; background: var(--folha-2); }
.enchimento { position: absolute; inset: 0 auto 0 0; background: linear-gradient(var(--agua) 62%, #3E7880 0); transition: width var(--dur-longa) var(--ease-saida); }
/* o que mais pesa, com a mesma cor em que o texto o diz */
.fatores-lista li:first-child .enchimento { background: linear-gradient(var(--giesta) 62%, var(--giesta-S) 0); }
.teto { position: absolute; top: -6px; bottom: -6px; width: 4px; margin-left: -2px; background: var(--tinta); }
.v { font-weight: 800; text-align: right; }
.fatores { padding-top: 24px; box-shadow: inset 0 2px 0 var(--folha-2); }
.fatores h4 { font-size: 1.375rem; }
.explica { margin: 4px 0 18px; }
.fatores-lista { gap: 18px; }
.fatores-lista .txt { grid-column: 1 / -1; font-size: var(--t-nota); color: var(--tinta-2); }
.soma { margin-top: 18px; color: var(--tinta-2); }
.comparar, .pergunta { margin-top: 32px; padding: 28px 32px 30px; }
table { width: 100%; border-collapse: collapse; margin-top: 14px; }
th, td { text-align: left; padding: 11px 6px 12px 0; font-weight: 500; border-bottom: 2px solid var(--folha-2); }
tbody tr:last-child > * { border-bottom: 0; }
tbody th { font-weight: 700; }
thead th { font-weight: 700; color: var(--tinta-2); }
.pergunta h3 { max-width: 34ch; font-size: 1.625rem; }
.pergunta fieldset { border: 0; padding: 0; margin: 18px 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 10px 14px; }
.opcao-fator { display: flex; align-items: center; gap: 13px; min-height: 58px; padding: 9px 16px 10px; line-height: 1.35; cursor: pointer; }
.opcao-fator:hover { --cor-papel: #FFFBF0; }
.opcao-fator:has(:checked) { --cor-papel: #F9DE8B; }
/* o papel está cortado à faca: a marca do teclado vai por dentro */
.opcao-fator:has(:focus-visible) { box-shadow: inset 0 0 0 4px var(--foco); }
.opcao-fator input { width: 24px; height: 24px; accent-color: var(--verde); flex: none; outline: none; }
.opcao-fator .comp { display: block; color: var(--tinta-2); }
.retorno { margin-top: 14px; font-weight: 700; max-width: 62ch; min-height: 1.5em; }
.ponto { display: inline-block; width: 18px; height: 18px; margin-right: 9px; vertical-align: -3px; }
@media (max-width: 820px) {
  .observador { flex-basis: 100%; }
  .graficos { grid-template-columns: minmax(0, 1fr); }
  .hbarras li { grid-template-columns: 1fr 48px; }
  .hbarras .trilho { grid-column: 1 / -1; grid-row: 2; }
}
@media (max-width: 640px) {
  .separadores { display: grid; grid-template-columns: 1fr 1fr; }
  .separador { min-height: 56px; padding: 6px 12px 7px; text-align: left; line-height: 1.2; }
  .painel, .comparar, .pergunta { padding: 20px 18px 24px; }
  .topo-painel h3, .pergunta h3, .comparar h3 { font-size: 1.5rem; }
  /* o gráfico encolhe para metade: as letras compensam */
  .grelha text, .eixo { font-size: 27px; }
  .eixo { transform: translateY(13px); }
  .svg-envolvente { padding: 0 0 16px 12px; }
  .dica .balao { transform: scale(1.75); }
  th, td { padding: 9px 4px 10px 0; }
}
</style>
