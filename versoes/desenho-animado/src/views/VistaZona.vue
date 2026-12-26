<script setup>
import { computed } from 'vue';
import { ArrowLeft, ArrowRight, Search, MessageSquareText, Mountain, CheckCircle2, Zap, Telescope, Lightbulb } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import ZonaArte from '../components/ZonaArte.vue';
import { zonaPorId, DESAFIOS, pontosMaximos } from '../logica/regras.js';

const props = defineProps({ id: { type: String, required: true } });
const s = useVigiaStore();
s.abrirZona(props.id);

const zona = computed(() => zonaPorId(props.id));
const concluida = computed(() => s.estados[props.id] === 'concluida');
const TIPOS = {
  cena: { nome: 'Encontrar o risco', icone: Search, texto: 'Toca nas situações que podem começar um incêndio.' },
  escolha: { nome: 'Decidir', icone: MessageSquareText, texto: 'Escolhe o que fazer e percebe porquê.' },
  encosta: { nome: 'Gerir a encosta', icone: Mountain, texto: 'Quatro estações, um orçamento e um verão no fim.' },
};
const desafios = computed(() => zona.value.desafios.map((id, i) => {
  const d = DESAFIOS[id];
  const r = s.resultados[id];
  const anteriorFeito = i === 0 || !!s.resultados[zona.value.desafios[i - 1]];
  return { id, ...d, r, max: pontosMaximos(id), tipoInfo: TIPOS[d.tipo], disponivel: anteriorFeito || concluida.value };
}));
</script>

<template>
  <div class="vista-zona">
    <RouterLink class="voltar" :to="{ name: 'mapa' }"><ArrowLeft aria-hidden="true" /> Voltar ao mapa</RouterLink>
    <div class="cabecalho-vista">
      <div>
        <p class="etiqueta">{{ zona.causa }}</p>
        <h2>{{ zona.nome }}</h2>
        <p class="lead">{{ zona.resumo }}</p>
      </div>
      <ZonaArte :id="id" />
      <p v-if="concluida" class="selo papelinho"><CheckCircle2 aria-hidden="true" /> Zona concluída</p>
    </div>

    <ol class="desafios">
      <li v-for="(d, i) in desafios" :key="d.id" class="papel desafio" :class="{ feito: d.r, indisponivel: !d.disponivel }">
        <span v-if="d.r" class="selo-feito" aria-hidden="true">Feito</span>
        <p class="passo">Desafio {{ i + 1 }} · <component :is="d.tipoInfo.icone" aria-hidden="true" /> {{ d.tipoInfo.nome }}</p>
        <h3>{{ d.titulo }}</h3>
        <p class="texto">{{ d.tipoInfo.texto }}</p>
        <p class="categoria">{{ d.categoria === 'prevencao' ? 'Prevenção' : 'Causas' }}</p>
        <div class="rodape-desafio">
          <p v-if="d.r" class="pontos">
            <strong>{{ d.r.pontos }}</strong> / {{ d.max }} pontos
            <span v-if="d.r.semPistas" class="sem-pistas">sem pistas</span>
            <span v-if="d.r.dificil" class="sem-pistas dificil">modo difícil</span>
          </p>
          <p v-else-if="!d.disponivel" class="pontos muted">Faz primeiro o desafio {{ i }}</p>
          <p v-else class="pontos muted">Até {{ d.max }} pontos</p>
          <div class="botoes">
            <RouterLink v-if="d.disponivel" class="botao" :class="d.r ? 'no-papel' : 'primario'" :to="{ name: 'desafio', params: { id, desafio: d.id } }">
              {{ d.r ? 'Repetir' : 'Começar' }} <ArrowRight aria-hidden="true" />
            </RouterLink>
            <RouterLink v-if="d.r?.semPistas && d.tipo !== 'encosta'" class="botao no-papel" :to="{ name: 'desafio', params: { id, desafio: d.id }, query: { modo: 'dificil' } }">
              <Zap aria-hidden="true" /> Modo difícil
            </RouterLink>
          </div>
        </div>
      </li>
    </ol>

    <section v-if="concluida" class="dica papel">
      <p class="etiqueta"><Lightbulb aria-hidden="true" /> O que fazer</p>
      <p class="texto-dica">{{ zona.dica }}</p>
      <RouterLink class="botao secundario" :to="{ name: 'observatorio', params: { id } }"><Telescope aria-hidden="true" /> Ver os dados desta zona no Observatório</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.selo { --cor-papel: var(--certo-fundo); color: var(--certo); font-weight: 800; }
.selo svg { width: 1.4em; height: 1.4em; }
.desafios { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 30px 26px; }
.desafio { padding: 24px 26px 22px; display: flex; flex-direction: column; gap: 6px; }
.desafio:nth-child(even) { --moldura: var(--moldura-c); }
.selo-feito { position: absolute; top: 18px; right: 22px; padding: 3px 12px 4px; border: 1px solid transparent; border-image: var(--moldura-carimbo) 24 / 24px / 6px stretch; color: var(--noite); font: 400 1.125rem/1.2 var(--titulo); transform: rotate(6deg); }
/* o que ainda não se pode fazer está só a lápis, sem perder contraste */
.desafio.indisponivel { --moldura: var(--moldura-lapis); color: var(--tinta-2); }
.passo { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-right: 84px; font-weight: 700; color: var(--tinta-2); }
.desafio h3 { font: 400 1.75rem/1.1 var(--titulo); margin: 4px 0 2px; text-wrap: balance; }
.texto { font-size: 1.125rem; line-height: 1.45; }
.categoria { font-weight: 600; color: var(--tinta-2); }
.rodape-desafio { margin-top: auto; padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 16px; background: var(--tracejado) left 6px / 144px 8px repeat-x; }
.pontos strong { font: 400 1.5rem/1 var(--titulo); }
.pontos.muted { color: var(--tinta-2); }
.sem-pistas { display: inline-block; margin-left: 6px; padding: 1px 9px 2px; border-radius: 7px 9px 8px 6px; font-size: var(--t-nota); font-weight: 700; color: var(--certo); background: var(--certo-fundo); }
.sem-pistas.dificil { color: var(--errado); background: var(--errado-fundo); }
.botoes { display: flex; flex-wrap: wrap; gap: 8px 12px; }
.dica { max-width: 880px; margin-top: 34px; padding: 22px 26px 22px; display: grid; gap: 12px; justify-items: start; --cor-papel: #EDF4D8; --moldura: var(--moldura-b); }
.dica .etiqueta { color: var(--certo); }
.texto-dica { font-size: 1.1875rem; line-height: 1.5; max-width: 62ch; text-wrap: pretty; }
</style>
