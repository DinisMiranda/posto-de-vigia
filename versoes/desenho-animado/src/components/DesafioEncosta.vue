<script setup>
/* Desafio da encosta (Floresta de produção): limpar, plantar ou vender ao longo de quatro estações
   e ver o verão pôr as escolhas à prova. As métricas são as do Tema 2. */
import { computed, onBeforeUnmount, ref } from 'vue';
import { Axe, Sprout, TrendingUp, Coins, Sun, ArrowRight, Flame, ShieldCheck, TriangleAlert, Leaf } from 'lucide-vue-next';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { PLANTAS, CHAO, mapaDaEncosta, vegetacao } from '../desenho/encosta.js';
import { SELOS } from '../desenho/zonas.js';
import { useVigiaStore } from '../stores/vigia.js';
import { classeDe } from '../logica/regras.js';
import {
  ESTACOES, TIPOS, ACOES, VENDA, LARGURA, LIMIAR,
  acoesPossiveis, podeAgir, riscoParcela, metricas, nomeParcela,
} from '../logica/encosta.js';

const emit = defineEmits(['terminar']);
const s = useVigiaStore();
if (s.encosta.resultado) s.reiniciarEncosta();

const e = computed(() => s.encosta);
const estacao = computed(() => ESTACOES[e.value.estacao]);
const eVerao = computed(() => estacao.value.id === 'verao');
const selecionada = ref(null);
const camada = ref('vegetacao');
const ultimaAcao = ref(null);

// durante a animação do verão mostramos a encosta como estava antes do fogo
const fotografia = ref(null);
const aArder = ref(new Set());
const ardidas = ref(new Set());
const fase = ref('gerir'); // gerir → verao → relatorio
let temporizadores = [];

const parcelas = computed(() => fotografia.value || e.value.parcelas);
// depois do fogo, as métricas que contam são as de antes do verão (as parcelas ardidas já não têm risco)
const m = computed(() => (fase.value !== 'gerir' && e.value.resultado ? e.value.resultado.antes : metricas(e.value.parcelas)));
const p = computed(() => (selecionada.value === null ? null : e.value.parcelas[selecionada.value]));
const ICONES = { limpar: Axe, autoctone: Sprout, eucalipto: TrendingUp, vender: Coins };
// num ecrã estreito o papel é mais alto, para as parcelas e os nomes caberem
const estreito = typeof matchMedia !== 'undefined' ? matchMedia('(max-width: 640px)') : null;
const alto = ref(!!estreito?.matches);
const mudar = ev => { alto.value = ev.matches; };
estreito?.addEventListener('change', mudar);
const mapa = computed(() => mapaDaEncosta(alto.value));
const lugar = id => { const [x, y] = mapa.value.parcelas[id].centro; return { left: `clamp(var(--meia), ${(x / LARGURA * 100).toFixed(2)}%, calc(100% - var(--meia)))`, top: `${(y / mapa.value.alto * 100).toFixed(2)}%` }; };
const plantas = q => vegetacao(mapa.value.parcelas[q.id], q, { ardida: ardidas.value.has(q.id), arde: aArder.value.has(q.id), escala: mapa.value.escala });
const euros = v => `${Math.round(v).toLocaleString('pt-PT')} €`;

function corParcela(q) {
  if (ardidas.value.has(q.id)) return CHAO.ardido;
  if (aArder.value.has(q.id)) return CHAO.arde;
  if (camada.value === 'risco') return classeDe(riscoParcela(q, parcelas.value)).cor;
  return CHAO[q.tipo];
}

function agir(acao) {
  const q = p.value;
  const antes = m.value;
  const dinheiro = s.gastar(q.id, acao);
  const depois = metricas(e.value.parcelas);
  ultimaAcao.value = { acao, parcela: q.nome, dinheiro, risco: depois.risco - antes.risco, resiliencia: depois.resiliencia - antes.resiliencia };
}

function avancar() {
  if (!eVerao.value) { s.avancarEstacao(); selecionada.value = null; ultimaAcao.value = null; return; }
  // verão: anima as vagas de fogo e depois mostra o relatório
  fotografia.value = e.value.parcelas.map(q => ({ ...q }));
  const r = s.simularVerao();
  fase.value = 'verao';
  selecionada.value = null;
  const passo = matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : 900;
  r.vagas.forEach((vaga, i) => {
    temporizadores.push(setTimeout(() => { vaga.forEach(id => aArder.value.add(id)); aArder.value = new Set(aArder.value); }, passo * (i + 1)));
    temporizadores.push(setTimeout(() => { vaga.forEach(id => ardidas.value.add(id)); ardidas.value = new Set(ardidas.value); }, passo * (i + 2)));
  });
  temporizadores.push(setTimeout(() => { fase.value = 'relatorio'; aArder.value = new Set(); }, passo * (r.vagas.length + 2.5)));
}
onBeforeUnmount(() => { temporizadores.forEach(clearTimeout); estreito?.removeEventListener('change', mudar); });

const r = computed(() => e.value.resultado);
const criterios = computed(() => {
  if (!r.value) return [];
  const { antes, ardeu } = r.value;
  return [
    { ok: antes.risco < 50, texto: 'Risco médio abaixo de 50% antes do verão', pts: 10 },
    { ok: antes.risco < 42, texto: 'Risco médio abaixo de 42%', pts: 10 },
    { ok: antes.resiliencia >= 40, texto: 'Resiliência ecológica de 40% ou mais', pts: 10 },
    { ok: ardeu.length <= 2, texto: 'No máximo duas parcelas ardidas', pts: 10 },
    { ok: ardeu.length === 0, texto: 'Nenhuma parcela ardeu', pts: 5 },
  ];
});
const porque = computed(() => {
  if (!r.value || !fotografia.value) return [];
  const f = fotografia.value;
  return f.map(q => {
    const risco = Math.round(riscoParcela(q, f));
    const ardeu = r.value.ardeu.includes(q.id);
    const travou = r.value.travou.includes(q.id);
    let texto = '';
    if (q.maquinasNoVerao) texto = 'Limpaste com máquinas em pleno verão: as faíscas começaram aqui um foco.';
    else if (ardeu && q.base) texto = `O fogo veio da estrada e encontrou risco de ${risco}%.`;
    else if (ardeu) texto = `Risco de ${risco}%: o fogo passou de uma parcela vizinha${q.tipo === 'eucalipto' ? ' e o eucaliptal ardeu depressa' : q.comb > 40 ? ' e encontrou mato acumulado' : ''}.`;
    else if (travou) texto = `Risco de ${risco}%, abaixo do limiar de ${LIMIAR}%: o fogo parou aqui${q.tipo === 'autoctone' ? ' (as folhosas retêm humidade)' : q.comb < 20 ? ' (terreno limpo)' : ''}.`;
    else return null;
    return { nome: q.nome, ardeu, texto };
  }).filter(Boolean);
});

function terminar() {
  emit('terminar', { pontos: r.value.pontos, acertos: 0, pistas: 0, perfeito: r.value.ardeu.length === 0 });
}
</script>

<template>
  <div class="encosta">
    <div class="quadro papel">
    <ol class="estacoes" aria-label="Estações">
      <li v-for="(x, i) in ESTACOES" :key="x.id" :class="{ feita: i < e.estacao || fase !== 'gerir', atual: i === e.estacao && fase === 'gerir' }">
        <span class="n bola">{{ i + 1 }}</span> <span class="texto">{{ x.nome }}</span>
      </li>
      <li class="teste" :class="{ atual: fase !== 'gerir' }"><span class="n bola"><Flame aria-hidden="true" /></span> <span class="texto">Teste do verão</span></li>
    </ol>

    <div class="metricas">
      <div class="metrica">
        <p class="rotulo">Risco de incêndio<template v-if="fase !== 'gerir'"> antes do verão</template></p>
        <p class="valor"><output>{{ m.risco }}%</output> <span class="classe" :style="{ '--c': classeDe(m.risco).cor }">{{ classeDe(m.risco).nome }}</span></p>
      </div>
      <div class="metrica">
        <p class="rotulo">Orçamento disponível</p>
        <p class="valor"><output :class="{ apertado: e.orcamento < 300 }">{{ euros(e.orcamento) }}</output></p>
      </div>
      <div class="metrica">
        <p class="rotulo">Resiliência ecológica<template v-if="fase !== 'gerir'"> antes do verão</template></p>
        <div class="barra"><span :style="{ width: m.resiliencia + '%' }"></span><i style="left: 40%" title="Meta: 40%"></i></div>
        <p class="valor pequeno"><output>{{ m.resiliencia }}%</output></p>
      </div>
    </div>
    </div>

    <div class="corpo">
      <div class="papel carta">
        <div class="carta-topo">
          <p class="nome">Encosta da Floresta de produção · <strong>{{ fase === 'gerir' ? estacao.nome : 'Verão' }}</strong></p>
          <div class="vistas" role="group" aria-label="Camada">
            <button type="button" :class="{ ativa: camada === 'vegetacao' }" :aria-pressed="camada === 'vegetacao'" @click="camada = 'vegetacao'">Vegetação</button>
            <button type="button" :class="{ ativa: camada === 'risco' }" :aria-pressed="camada === 'risco'" @click="camada = 'risco'">Risco</button>
          </div>
        </div>
        <div class="terreno" :class="`camada-${camada}`">
          <svg class="mapa-encosta" :viewBox="`0 0 ${LARGURA} ${mapa.alto}`" role="group" aria-label="Parcelas da encosta. Escolhe uma para agir.">
            <defs>
              <g v-for="(d, nome) in PLANTAS" :id="`enc-${nome}`" :key="nome"><DesenhoTinta :pecas="d" /></g>
            </defs>
            <g v-for="q in parcelas" :key="q.id"
               class="parcela" :class="{ selecionada: selecionada === q.id, arde: aArder.has(q.id), ardida: ardidas.has(q.id), agiu: q.agiu }"
               role="button" :tabindex="fase === 'gerir' ? 0 : -1" :aria-label="`${q.nome}: ${TIPOS[q.tipo].nome}, combustível ${Math.round(q.comb)}%, risco ${Math.round(riscoParcela(q, parcelas))}%`"
               @click="fase === 'gerir' && (selecionada = q.id)" @keydown.enter.prevent="fase === 'gerir' && (selecionada = q.id)" @keydown.space.prevent="fase === 'gerir' && (selecionada = q.id)">
              <path class="realce" :d="mapa.parcelas[q.id].fundo" />
              <path class="fundo" :d="mapa.parcelas[q.id].fundo" :fill="corParcela(q)" />
              <DesenhoTinta :key="`s${alto}`" :pecas="mapa.parcelas[q.id].sombra" />
              <DesenhoTinta :key="`c${alto}`" :pecas="mapa.parcelas[q.id].contorno" />
              <path class="foco" :d="mapa.parcelas[q.id].fundo" />
              <g v-if="camada === 'vegetacao' || ardidas.has(q.id) || aArder.has(q.id)" class="plantas">
                <use v-for="(v, i) in plantas(q)" :key="`${v.nome}-${i}`" :href="`#enc-${v.nome}`" :transform="`translate(${v.x},${v.y}) scale(${v.k})`" :class="v.nome" />
              </g>
            </g>
            <DesenhoTinta :key="`e${alto}`" :pecas="mapa.estrada" />
          </svg>
          <!-- os nomes são etiquetas de papel por cima do desenho, para se lerem em qualquer cor e tamanho -->
          <div class="nomes" aria-hidden="true">
            <p class="seta-subida">▲ encosta acima</p>
            <p v-for="q in parcelas" :key="q.id" class="placa" :class="{ selecionada: selecionada === q.id, queimada: ardidas.has(q.id) }" :style="lugar(q.id)">
              <span class="rotulo-parcela">{{ q.nome.replace(/ (?=.* )/g, '\u00A0') }}</span>
              <span class="tipo-parcela">{{ ardidas.has(q.id) ? 'ardeu' : TIPOS[q.tipo].nome }}</span>
              <svg v-if="q.agiu && fase === 'gerir'" class="feito" viewBox="0 0 28 28"><DesenhoTinta :pecas="SELOS.concluida" /></svg>
            </p>
            <p class="estrada-txt" :style="{ height: `${mapa.faixa / mapa.alto * 100}%` }"><span>Estrada do parque</span></p>
          </div>
        </div>
        <ul class="legenda">
          <li v-for="t in ['mato', 'eucalipto', 'pinhal', 'autoctone', 'ardido']" :key="t"><svg class="amostra" viewBox="-36 -76 72 84" :style="{ '--chao': CHAO[t] }" aria-hidden="true"><use :href="`#enc-${t}`" :transform="t === 'mato' ? 'translate(0,-10) scale(1.3)' : ''" /></svg>{{ TIPOS[t].nome }}</li>
          <li><svg class="amostra" viewBox="-36 -76 72 84" :style="{ '--chao': CHAO.mato }" aria-hidden="true"><use href="#enc-seco" transform="translate(-10,-26) scale(1.1)" /><use href="#enc-seco" transform="translate(9,-2) scale(1.1)" /></svg>Muito combustível</li>
        </ul>
      </div>

      <aside class="painel papel" aria-live="polite">
        <!-- gestão -->
        <template v-if="fase === 'gerir'">
          <div class="estacao-txt">
            <p class="etiqueta"><Leaf aria-hidden="true" /> {{ estacao.nome }}</p>
            <p>{{ estacao.texto }}</p>
          </div>

          <div v-if="p" class="ficha">
            <h4>{{ p.nome }}</h4>
            <p class="tipo">{{ TIPOS[p.tipo].nome }}. {{ TIPOS[p.tipo].texto }}</p>
            <dl class="dados">
              <div><dt>Combustível</dt><dd><span class="mini"><span :style="{ width: p.comb + '%' }"></span></span>{{ Math.round(p.comb) }}%</dd></div>
              <div><dt>Risco</dt><dd>{{ Math.round(riscoParcela(p, e.parcelas)) }}%</dd></div>
            </dl>
            <p v-if="eVerao && acoesPossiveis(p).includes('limpar')" class="aviso bilhete mal"><TriangleAlert aria-hidden="true" /> Limpar agora obriga a usar máquinas num dia de perigo máximo.</p>
            <div class="acoes-parcela">
              <button v-for="a in acoesPossiveis(p)" :key="a" type="button" class="opcao acao" :disabled="!podeAgir(e, p, a).ok" :title="podeAgir(e, p, a).porque || ''" @click="agir(a)">
                <span class="letra"><component :is="ICONES[a]" aria-hidden="true" /></span>
                <span class="acao-nome">{{ ACOES[a].nome }}</span>
                <span class="acao-custo">{{ a === 'vender' ? '+' + euros(VENDA[p.tipo]) : '−' + euros(ACOES[a].custo) }}</span>
                <span class="acao-txt">{{ podeAgir(e, p, a).ok ? ACOES[a].texto : podeAgir(e, p, a).porque }}</span>
              </button>
            </div>
          </div>
          <p v-else class="dica">Escolhe uma parcela no mapa. Podes agir uma vez por parcela em cada estação.</p>

          <p v-if="ultimaAcao" class="ultima bilhete">
            {{ ACOES[ultimaAcao.acao].nome }} em {{ ultimaAcao.parcela }}:
            risco <strong :class="ultimaAcao.risco <= 0 ? 'bem' : 'mal'">{{ ultimaAcao.risco > 0 ? '+' : '' }}{{ ultimaAcao.risco }}</strong>,
            resiliência <strong :class="ultimaAcao.resiliencia >= 0 ? 'bem' : 'mal'">{{ ultimaAcao.resiliencia > 0 ? '+' : '' }}{{ ultimaAcao.resiliencia }}</strong>,
            {{ ultimaAcao.dinheiro >= 0 ? '+' : '−' }}{{ euros(Math.abs(ultimaAcao.dinheiro)) }}
          </p>

          <button type="button" class="botao primario avancar" @click="avancar">
            <template v-if="eVerao"><Sun aria-hidden="true" /> Chega o verão: ver o que acontece</template>
            <template v-else>Avançar para {{ ESTACOES[e.estacao + 1].nome.toLowerCase() }} <ArrowRight aria-hidden="true" /></template>
          </button>
          <p v-if="!eVerao" class="nota">O mato cresce de estação para estação, sobretudo na primavera.</p>
        </template>

        <!-- o verão a acontecer -->
        <div v-else-if="fase === 'verao'" class="verao">
          <p class="etiqueta"><Flame aria-hidden="true" /> Onda de calor, perigo máximo</p>
          <p>Um incêndio vindo da estrada chega à base da encosta e começa a subir...</p>
        </div>

        <!-- relatório -->
        <div v-else class="relatorio">
          <p class="etiqueta">{{ r.ardeu.length ? `Arderam ${r.ardeu.length} de 9 parcelas` : 'A encosta aguentou o verão' }}</p>
          <ul class="porque">
            <li v-for="x in porque" :key="x.nome" :class="x.ardeu ? 'ardeu' : 'travou'">
              <component :is="x.ardeu ? Flame : ShieldCheck" aria-hidden="true" />
              <span><strong>{{ x.nome }}.</strong> {{ x.texto }}</span>
            </li>
          </ul>
          <h4>Pontos</h4>
          <ul class="criterios">
            <li v-for="c in criterios" :key="c.texto" class="fio" :class="{ ok: c.ok }"><span>{{ c.texto }}</span><span>{{ c.ok ? '+' + c.pts : '—' }}</span></li>
          </ul>
          <p class="longo-prazo">As folhosas autóctones só mostram todo o seu valor anos depois: daqui a uma década são as parcelas que menos ardem e mais protegem as vizinhas.</p>
          <button type="button" class="botao primario" @click="terminar">Ver resultado ({{ r.pontos }} pontos) <ArrowRight aria-hidden="true" /></button>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.encosta { display: grid; gap: 26px; }

/* ---------- as estações e as três leituras, na mesma folha ---------- */
.quadro { --moldura: var(--moldura-c); padding: 20px 28px 22px; }
.estacoes { list-style: none; display: flex; flex-wrap: wrap; gap: 10px 0; padding: 0; margin: 0; }
.estacoes li { display: inline-flex; align-items: center; gap: 10px; font-size: 1.0625rem; font-weight: 600; color: var(--tinta-2); }
/* o caminho a tracejado de uma estação para a outra */
.estacoes li:not(:last-child)::after { content: ""; width: 46px; height: 8px; margin: 0 12px 0 4px; background: var(--tracejado) 0 0 / 144px 8px; }
.estacoes .n { border-color: var(--lapis); background: none; color: var(--tinta-2); }
.estacoes .n svg { width: 20px; height: 20px; }
.estacoes li.feita .n { border-color: var(--traco); background: var(--certo); color: #FFFBF1; }
.estacoes li.atual { color: var(--tinta); font-weight: 800; }
.estacoes li.atual .n { border-color: var(--traco); background: var(--giesta); color: var(--tinta); }
.estacoes li.teste.atual .n { background: var(--telha-2); color: #FFFBF1; }
.estacoes li.atual .texto { background: linear-gradient(transparent 60%, var(--giesta) 0); }
.metricas { display: grid; grid-template-columns: 1.1fr 1fr 1.3fr; gap: 14px 34px; margin-top: 18px; padding-top: 20px; background: var(--tracejado) left top / 144px 8px repeat-x; }
.rotulo { font-weight: 600; color: var(--tinta-2); }
.valor { display: flex; align-items: center; gap: 4px 14px; flex-wrap: wrap; }
.valor output { font: 400 2.25rem/1.15 var(--titulo); }
.metrica:last-child { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 0 14px; }
.metrica:last-child .rotulo { grid-column: 1 / -1; }
.valor.pequeno output { font-size: 1.625rem; }
.apertado { color: var(--errado); }
.classe { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 1.125rem; }
.classe::before { content: ""; width: 22px; height: 22px; border: 2.7px solid var(--traco); border-radius: 52% 48% 45% 55%; background: var(--c); }
.barra { position: relative; height: 20px; border-radius: 7px 6px 8px 6px; background: var(--folha-2); box-shadow: inset 0 0 0 2.6px var(--traco); }
.barra span { position: absolute; inset: 0 auto 0 0; border: 2.6px solid var(--traco); border-radius: 7px 4px 5px 6px; background: linear-gradient(transparent 60%, var(--verde-2) 0), var(--verde); transition: width var(--dur-longa) var(--ease-saida); }
/* a meta */
.barra i { position: absolute; top: -7px; bottom: -7px; width: 4px; margin-left: -2px; border-radius: 2px; background: var(--traco); }

/* ---------- o mapa ---------- */
.corpo { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 372px); gap: 26px; align-items: start; }
.carta { padding: 18px 20px 18px; --moldura: var(--moldura-b); }
.carta-topo { display: flex; justify-content: space-between; align-items: center; gap: 10px 20px; flex-wrap: wrap; margin-bottom: 14px; }
.carta-topo .nome { font-size: 1.125rem; font-weight: 600; }
.carta-topo .nome strong { font-weight: 800; }
.terreno { --tira: 42px; --meia: 60px; position: relative; isolation: isolate; padding-top: var(--tira); border-radius: 6px; background: #F1DEB0; user-select: none; }
.terreno::after { content: ""; position: absolute; inset: -5px; z-index: 3; pointer-events: none; border: 1px solid transparent; border-image: var(--moldura-solta) 44 / 44px / 14px stretch; }
/* as copas podem sair por cima; a estrada não pode sair da moldura */
.mapa-encosta { display: block; width: 100%; height: auto; overflow: visible; clip-path: inset(-40px 0 0 0); }
.parcela { cursor: pointer; outline: none; }
.parcela .fundo { transition: fill var(--dur-media); }
.realce, .foco { fill: none; stroke-linejoin: round; opacity: 0; }
.realce { stroke: var(--folha); stroke-width: 15; }
.foco { stroke: var(--foco); stroke-width: 7; }
.parcela:hover .realce { opacity: 1; }
.parcela.selecionada .realce { opacity: 1; stroke: var(--giesta); stroke-width: 19; }
.parcela:focus-visible .foco { opacity: 1; }
.plantas { pointer-events: none; }
.chama { animation: atear .3s var(--ease-saida); transform-box: fill-box; }
@keyframes atear { from { opacity: 0; } }

.nomes { position: absolute; inset: var(--tira) 0 0; pointer-events: none; }
.placa {
  --cor-placa: var(--folha);
  position: absolute; isolation: isolate; transform: translate(-50%, -50%);
  padding: 4px 13px 6px; border-radius: 8px; text-align: center; white-space: nowrap; line-height: 1.18;
  box-shadow: 2px 3px 0 rgba(35, 28, 24, .22);
}
.placa::after { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid transparent; border-radius: 8px; background: var(--cor-placa); border-image: var(--moldura-etiqueta) 24 / 24px / 6px stretch; }
.placa.selecionada { --cor-placa: var(--giesta); }
.placa.queimada { --cor-placa: var(--errado-fundo); }
.rotulo-parcela { display: block; font-weight: 800; font-size: 1.0625rem; }
.tipo-parcela { display: block; font-size: var(--t-nota); font-weight: 500; color: var(--tinta-2); }
.placa.selecionada .tipo-parcela { color: var(--tinta); }
.placa.queimada .tipo-parcela { color: var(--errado); font-weight: 700; }
.feito { position: absolute; right: -13px; top: -13px; width: 27px; height: 27px; overflow: visible; animation: selar .26s var(--ease-mola); }
@keyframes selar { from { transform: scale(1.5) rotate(-14deg); opacity: 0; } }
.seta-subida { position: absolute; left: 14px; bottom: 100%; margin-bottom: 13px; font-size: var(--t-nota); font-weight: 700; }
.estrada-txt { position: absolute; right: 16px; bottom: 0; display: flex; align-items: center; font-weight: 700; font-size: 1rem; color: var(--folha); }
.legenda { list-style: none; display: flex; flex-wrap: wrap; gap: 8px 20px; padding: 0; margin: 16px 2px 0; }
.legenda li { display: inline-flex; align-items: center; gap: 9px; font-size: var(--t-rotulo); font-weight: 600; }
.amostra { width: 32px; height: 37px; flex: none; border: 2.4px solid var(--traco); border-radius: 8px 7px 9px 6px; background: var(--chao); }

/* ---------- a ficha ao lado ---------- */
.painel { display: grid; gap: 18px; padding: 22px 24px 24px; }
.painel > *, .ficha, .relatorio { min-width: 0; }
.estacao-txt p:last-child, .verao p:last-child { margin-top: 4px; font-size: 1.125rem; line-height: 1.45; }
.ficha { padding-top: 20px; background: var(--tracejado) left top / 144px 8px repeat-x; }
.ficha h4 { font: 400 1.625rem/1.1 var(--titulo); }
.ficha .tipo { margin-top: 5px; line-height: 1.42; color: var(--tinta-2); }
.dados { display: grid; grid-template-columns: 1.5fr 1fr; gap: 10px; margin: 14px 0 0; }
.dados dt { font-weight: 600; font-size: var(--t-rotulo); color: var(--tinta-2); }
.dados dd { margin: 0; display: flex; align-items: center; gap: 9px; font: 400 1.25rem/1.3 var(--titulo); }
.mini { position: relative; width: 74px; height: 14px; border-radius: 6px; background: var(--folha-2); box-shadow: inset 0 0 0 2.4px var(--traco); overflow: hidden; display: inline-block; }
.mini span { display: block; height: 100%; border: 2.4px solid var(--traco); border-radius: 6px 3px 4px 5px; background: #E3B95C; transition: width var(--dur-longa) var(--ease-saida); }
.aviso { display: flex; gap: 9px; margin-top: 16px; padding: 10px 14px 13px; font-weight: 700; line-height: 1.35; }
.aviso svg { flex: none; margin-top: 2px; color: var(--perigo); }
.acoes-parcela { display: grid; gap: 14px; margin-top: 18px; }
.acao { grid-template-columns: 36px 1fr auto; gap: 1px 11px; padding: 9px 15px 12px 11px; font-size: 1.0625rem; }
.acao .letra { grid-row: 1 / 3; align-self: start; margin-top: 2px; }
.acao .letra svg { width: 20px; height: 20px; stroke-width: 2.6; }
.acao-nome { font-weight: 800; line-height: 1.25; }
.acao-custo { font-weight: 800; white-space: nowrap; }
.acao-txt { grid-column: 2 / -1; font-size: var(--t-nota); line-height: 1.35; color: var(--tinta-2); }
.dica { font-size: 1.125rem; }
.nota { font-size: var(--t-nota); color: var(--tinta-2); }
.ultima { padding: 10px 15px 13px; }
.ultima .bem { color: var(--certo); }
.ultima .mal { color: var(--errado); }
.avancar { width: 100%; }
.relatorio { display: grid; gap: 14px; }
.relatorio .etiqueta { font: 400 1.375rem/1.15 var(--titulo); color: var(--tinta); }
.relatorio h4 { font-size: 1.1875rem; margin-top: 4px; }
.porque { list-style: none; padding: 0; margin: 0; display: grid; gap: 11px; }
.porque li { display: grid; grid-template-columns: 22px 1fr; gap: 10px; line-height: 1.42; }
.porque li svg { margin-top: 2px; }
.porque li.ardeu svg { color: var(--errado); }
.porque li.travou svg { color: var(--certo); }
.criterios { list-style: none; padding: 0; margin: 0; }
.criterios li { display: flex; justify-content: space-between; gap: 14px; padding: 6px 0 14px; line-height: 1.38; color: var(--tinta-2); }
.criterios li span:last-child { font-weight: 800; }
.criterios li.ok { color: var(--tinta); }
.criterios li.ok span:last-child { color: var(--certo); }
.longo-prazo { padding: 3px 0 5px 16px; border-left: 7px solid var(--verde); border-radius: 3px 0 0 4px; }

/* a ler o relatório do verão, o mapa fica à vista */
@media (min-width: 1061px) { .carta { position: sticky; top: 18px; } }
@media (max-width: 1060px) {
  .corpo { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 640px) {
  .encosta { gap: 20px; }
  .quadro { padding: 15px 16px 18px; }
  .estacoes { gap: 9px 14px; }
  .estacoes li:not(:last-child)::after { display: none; }
  .estacoes li { gap: 7px; font-size: 1rem; }
  .metricas { grid-template-columns: 1fr 1fr; gap: 10px 14px; margin-top: 14px; padding-top: 16px; }
  .metricas .metrica:last-child { grid-column: 1 / -1; }
  .valor output { font-size: 1.75rem; }
  .carta { padding: 14px 14px 16px; }
  .carta-topo .vistas { width: 100%; }
  .carta-topo .vistas button { flex: 1; }
  .terreno { --meia: 43px; }
  .legenda { display: grid; grid-template-columns: 1fr 1fr; gap: 9px 12px; }
  .legenda li { line-height: 1.15; }
  .placa { padding: 3px 8px 5px; white-space: normal; width: min-content; line-height: 1.1; }
  .rotulo-parcela { font-size: var(--t-nota); }
  .tipo-parcela { display: none; }
  .feito { right: -11px; top: -14px; width: 24px; height: 24px; }
  .estrada-txt { right: 10px; font-size: var(--t-nota); }
  .parcela .foco { stroke-width: 13; }
  .parcela .realce, .parcela.selecionada .realce { stroke-width: 30; }
  .painel { padding: 18px 18px 22px; }
}
</style>
