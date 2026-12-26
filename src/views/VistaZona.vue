<script setup>
import { computed } from 'vue';
import { ArrowLeft, Search, MessageSquareText, Mountain, CheckCircle2, Zap, Telescope, Lightbulb } from 'lucide-vue-next';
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
    <div class="cabecalho-vista tabuleta">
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
            <RouterLink v-if="d.disponivel" class="botao" :class="d.r ? '' : 'primario seta'" :to="{ name: 'desafio', params: { id, desafio: d.id } }">
              {{ d.r ? 'Repetir' : 'Começar' }}
            </RouterLink>
            <RouterLink v-if="d.r?.semPistas && d.tipo !== 'encosta'" class="botao" :to="{ name: 'desafio', params: { id, desafio: d.id }, query: { modo: 'dificil' } }">
              <Zap aria-hidden="true" /> Modo difícil
            </RouterLink>
          </div>
        </div>
      </li>
    </ol>

    <section v-if="concluida" class="dica papel">
      <p class="etiqueta"><Lightbulb aria-hidden="true" /> O que fazer</p>
      <p class="texto-dica">{{ zona.dica }}</p>
      <RouterLink class="botao" :to="{ name: 'observatorio', params: { id } }"><Telescope aria-hidden="true" /> Ver os dados desta zona no Observatório</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.selo { --cor-papel: var(--giesta); color: var(--tinta); font-weight: 800; }
.selo svg { width: 1.4em; height: 1.4em; }
.desafios { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 30px; }
.desafio { padding: 24px 28px 22px; display: flex; flex-direction: column; gap: 6px; }
.selo-feito { position: absolute; top: 0; right: 26px; padding: 12px 12px 17px; background: var(--certo); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 9px), 0 100%); color: var(--creme); font-weight: 800; font-size: 1rem; line-height: 1.1; }
/* o que ainda não se pode fazer é uma folha sem tinta, da cor da parede */
.desafio.indisponivel { --cor-papel: #D9DEC3; color: var(--tinta-2); }
.passo { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-right: 84px; font-weight: 700; color: var(--tinta-2); }
.desafio h3 { font-size: 1.875rem; line-height: 1.1; margin: 4px 0 2px; text-wrap: balance; }
.texto { font-size: 1.125rem; line-height: 1.45; }
.categoria { font-weight: 600; color: var(--tinta-2); }
.rodape-desafio { margin-top: auto; padding-top: 18px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 16px; }
.pontos strong { font-size: 1.625rem; font-weight: 800; line-height: 1; }
.pontos.muted { color: var(--tinta-2); }
.sem-pistas { display: inline-block; margin-left: 6px; padding: 2px 10px 3px; font-size: var(--t-nota); font-weight: 700; color: var(--certo); background: var(--certo-fundo); }
.sem-pistas.dificil { color: var(--errado); background: var(--errado-fundo); }
.botoes { display: flex; flex-wrap: wrap; gap: 8px 12px; }
.dica { max-width: 880px; margin-top: 34px; padding: 24px 28px 22px; display: grid; gap: 12px; justify-items: start; --cor-papel: #E1E5C2; }
.dica .etiqueta { color: var(--certo); }
.dica .botao { --face: var(--folha); --lado: #B9C196; }
.texto-dica { font-size: 1.1875rem; line-height: 1.5; max-width: 62ch; text-wrap: pretty; }
@media (max-width: 560px) { .desafio { padding: 20px 20px 18px; } .dica { padding: 20px 20px 18px; } }
</style>
