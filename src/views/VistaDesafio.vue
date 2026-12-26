<script setup>
import { computed, defineAsyncComponent, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, RotateCcw, Zap, Map, Sparkles, Flag } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import { zonaPorId, DESAFIOS, pontuar, pontosMaximos, PONTOS } from '../logica/regras.js';
import ZonaArte from '../components/ZonaArte.vue';
import DesafioCena from '../components/DesafioCena.vue';
import DesafioEscolha from '../components/DesafioEscolha.vue';

const DesafioEncosta = defineAsyncComponent(() => import('../components/DesafioEncosta.vue'));

const props = defineProps({ id: { type: String, required: true }, desafio: { type: String, required: true } });
const s = useVigiaStore();
const route = useRoute();

const d = computed(() => DESAFIOS[props.desafio]);
const zona = computed(() => zonaPorId(props.id));
const dificil = computed(() => route.query.modo === 'dificil' && !!s.resultados[props.desafio]?.semPistas);
// Nível 1: o parque de merendas é guiado, com pistas visíveis
const guiado = computed(() => props.id === 'merendas' && !dificil.value);
const tentativa = ref(0);
const resultado = ref(null);

function terminar(r) {
  const pontos = r.pontos ?? pontuar({ acertos: r.acertos, pistas: r.pistas, dificil: dificil.value, perfeito: r.perfeito });
  const anterior = s.resultados[props.desafio]?.pontos || 0;
  const { ganhos, zonaFechada } = s.concluirDesafio(props.desafio, { acertos: r.acertos, pistas: r.pistas, pontos, dificil: dificil.value && r.perfeito });
  resultado.value = { ...r, pontos, ganhos, anterior, zonaFechada };
}
function repetir() { resultado.value = null; tentativa.value += 1; }

const indice = computed(() => zona.value.desafios.indexOf(props.desafio));
const proximo = computed(() => zona.value.desafios[indice.value + 1] || null);
const proximaZona = computed(() => s.sugestao && s.sugestao.id !== props.id ? s.sugestao : null);
const max = computed(() => pontosMaximos(props.desafio) + (d.value.tipo !== 'encosta' ? PONTOS.dificil : 0));
</script>

<template>
  <div class="vista-desafio">
    <RouterLink class="voltar" :to="{ name: 'zona', params: { id } }"><ArrowLeft aria-hidden="true" /> {{ zona.nome }}</RouterLink>
    <div class="cabecalho-vista tabuleta">
      <div>
        <p class="etiqueta">
          <template v-if="dificil"><Zap aria-hidden="true" /> Modo difícil · </template>
          Desafio {{ indice + 1 }} de {{ zona.desafios.length }}
        </p>
        <h2>{{ d.titulo }}</h2>
        <p v-if="d.tipo !== 'cena'" class="lead">{{ d.instrucao }}</p>
      </div>
      <ZonaArte v-if="d.tipo === 'escolha'" :id="id" />
    </div>

    <template v-if="!resultado">
      <DesafioCena v-if="d.tipo === 'cena'" :key="'c' + tentativa" :desafio="d" :guiado="guiado" :dificil="dificil" @terminar="terminar" />
      <DesafioEscolha v-else-if="d.tipo === 'escolha'" :key="'e' + tentativa" :desafio="d" :dificil="dificil" @terminar="terminar" />
      <DesafioEncosta v-else :key="'n' + tentativa" @terminar="terminar" />
    </template>

    <section v-else class="caderno-campo resultado" aria-live="polite">
      <div class="carimbo" aria-hidden="true"><span>Posto de Vigia</span><strong>+{{ resultado.ganhos }}</strong><span>pontos</span></div>
      <p class="etiqueta-r">Resultado</p>
      <p class="total"><strong>{{ resultado.pontos }}</strong> / {{ max }} pontos</p>
      <ul class="contas">
        <li v-if="d.tipo !== 'encosta'" class="fio"><span>{{ resultado.acertos }} × 10 ({{ d.tipo === 'cena' ? 'riscos encontrados' : 'certas à primeira' }})</span><span>+{{ resultado.acertos * 10 }}</span></li>
        <li v-if="d.tipo !== 'encosta'" class="fio" :class="{ falhou: resultado.pistas > 0 }"><span>Bónus sem pistas</span><span>{{ resultado.pistas > 0 ? 'usaste uma pista' : '+5' }}</span></li>
        <li v-if="dificil" class="fio"><span>Bónus do modo difícil, sem erros</span><span>{{ resultado.perfeito ? '+5' : 'houve erros' }}</span></li>
        <li v-if="d.tipo === 'encosta'" class="fio"><span>Pontos da encosta (ver o relatório do verão)</span><span>+{{ resultado.pontos }}</span></li>
      </ul>
      <p class="ganhos">
        <template v-if="resultado.ganhos > 0"><Sparkles aria-hidden="true" /> Ganhaste {{ resultado.ganhos }} pontos de Vigilância.</template>
        <template v-else-if="resultado.anterior">A tua melhor tentativa continua a ser {{ resultado.anterior }} pontos. Conta só a melhor.</template>
      </p>
      <p v-if="resultado.zonaFechada" class="zona-fechada">Concluíste {{ zona.comArtigo }}. Os dados desta zona já estão no Observatório.</p>

      <div class="acoes">
        <RouterLink v-if="proximo" class="botao primario seta" :to="{ name: 'desafio', params: { id, desafio: proximo } }">Próximo desafio</RouterLink>
        <RouterLink v-else-if="proximaZona" class="botao primario seta" :to="{ name: 'zona', params: { id: proximaZona.id } }">Ir para {{ proximaZona.comArtigo }}</RouterLink>
        <RouterLink v-else-if="s.eGuardiao && s.desafioFinal === null" class="botao primario" :to="{ name: 'desafio-final' }"><Flag aria-hidden="true" /> Ir para o desafio final</RouterLink>
        <RouterLink v-else class="botao primario" :to="{ name: 'mapa' }"><Map aria-hidden="true" /> Voltar ao mapa</RouterLink>
        <button type="button" class="botao" @click="repetir"><RotateCcw aria-hidden="true" /> Repetir</button>
        <RouterLink v-if="!dificil && s.resultados[desafio]?.semPistas && d.tipo !== 'encosta'" class="botao" :to="{ name: 'desafio', params: { id, desafio }, query: { modo: 'dificil' } }">
          <Zap aria-hidden="true" /> Tentar o modo difícil
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cabecalho-vista { margin-bottom: 24px; padding-block: 18px 22px; }
.cabecalho-vista h2 { margin-block: 4px 5px; font-size: clamp(1.75rem, 1.3rem + 1.7vw, 2.6rem); }
.resultado { max-width: 680px; animation: pousar .3s var(--ease-saida); }
@keyframes pousar { from { opacity: 0; transform: translateY(-14px); } }
.etiqueta-r { font-weight: 700; color: var(--tinta-2); }
.total { font-size: 1.375rem; margin-top: 2px; }
.total strong { font-size: 4rem; font-weight: 800; line-height: 1; }
.contas { list-style: none; padding: 0; margin: 18px 0 0; box-shadow: inset 0 2px 0 var(--folha-2); }
.contas li { display: flex; justify-content: space-between; gap: 14px; padding: 11px 0 12px; line-height: 1.4; }
.contas li span:last-child { font-weight: 800; white-space: nowrap; }
.contas li.falhou span:last-child { color: var(--errado); }
.ganhos { display: flex; align-items: center; gap: 8px; margin-top: 16px; font-weight: 700; color: var(--certo); min-height: 1.5em; }
.zona-fechada { margin-top: 8px; font-size: 1.125rem; }
.acoes { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-top: 22px; }
@media (max-width: 560px) { .contas li { gap: 8px 12px; } }
</style>
