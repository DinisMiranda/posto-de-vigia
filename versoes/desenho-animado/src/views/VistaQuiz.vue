<script setup>
/* Quiz inicial (ponto de partida do KPI) e desafio final "Qual foi a causa?". */
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, ArrowRight, Search, ClipboardCheck } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import { zonaPorId } from '../logica/regras.js';
import quiz from '../dados/quiz.json';
import ListaOpcoes from '../components/ListaOpcoes.vue';
import MarcasProgresso from '../components/MarcasProgresso.vue';

const props = defineProps({ tipo: { type: String, required: true } });
const s = useVigiaStore();
const route = useRoute();
const router = useRouter();

const dados = quiz[props.tipo];
const final = props.tipo === 'final';
const indice = ref(0);
const respostas = ref([]);
const escolhida = ref(null);
const respondida = ref(false);
const terminado = ref(false);

const pergunta = computed(() => dados.perguntas[indice.value]);
const acertos = computed(() => respostas.value.filter((r, i) => r === dados.perguntas[i].certa).length);
const ultima = computed(() => indice.value === dados.perguntas.length - 1);
const jaFeito = computed(() => !final && s.quizInicial !== null);

function escolher(id) {
  if (respondida.value) return;
  escolhida.value = id;
  if (final) confirmar();
}
function confirmar() {
  if (!escolhida.value) return;
  respostas.value[indice.value] = escolhida.value;
  respondida.value = true;
  if (!final) seguinte();
}
function seguinte() {
  if (ultima.value) { terminar(); return; }
  indice.value += 1;
  escolhida.value = null;
  respondida.value = false;
  focarDepois = true;
}
// a pergunta nova só existe depois de a página acabar de virar
let focarDepois = false;
function focarPergunta() {
  if (focarDepois) document.getElementById('quiz-pergunta')?.focus();
  focarDepois = false;
}
function terminar() {
  terminado.value = true;
  if (final) s.registarDesafioFinal(acertos.value);
  else s.registarQuizInicial(acertos.value);
}
function continuar() {
  const zona = route.query.seguir || 'merendas';
  router.push({ name: 'zona', params: { id: zona } });
}
function repetir() {
  indice.value = 0; respostas.value = []; escolhida.value = null; respondida.value = false; terminado.value = false;
}
const objetivo = computed(() => (s.desafioFinal ?? 0) >= 4);
</script>

<template>
  <div class="vista-quiz">
    <RouterLink class="voltar" :to="{ name: 'mapa' }"><ArrowLeft aria-hidden="true" /> Voltar ao mapa</RouterLink>

    <div class="cabecalho-vista">
      <div>
        <p class="etiqueta"><component :is="final ? Search : ClipboardCheck" aria-hidden="true" /> {{ final ? 'Nível 3 · Desafio final' : 'Nível 1 · Antes de começar' }}</p>
        <h2>{{ dados.titulo }}</h2>
        <p class="lead">{{ dados.instrucao }}</p>
      </div>
    </div>

    <!-- quiz inicial já feito -->
    <section v-if="jaFeito && !terminado" class="caderno-campo cartao">
      <h3>Já fizeste o quiz inicial</h3>
      <p>Acertaste {{ s.quizInicial }} de 5. Esse é o teu ponto de partida: vais compará-lo com o desafio final.</p>
      <button type="button" class="botao primario" @click="continuar">Continuar <ArrowRight aria-hidden="true" /></button>
    </section>

    <!-- perguntas -->
    <section v-else-if="!terminado" class="caderno-campo cartao" aria-live="polite">
      <div class="topo-caderno">
        <MarcasProgresso :total="dados.perguntas.length" :feitas="indice + (respondida ? 1 : 0)" />
        <p class="numero">{{ final ? 'Caso' : 'Pergunta' }} {{ indice + 1 }} de {{ dados.perguntas.length }}</p>
      </div>

      <Transition name="pagina" mode="out-in" @after-enter="focarPergunta">
        <div :key="indice" class="pagina">
          <h3 id="quiz-pergunta" tabindex="-1" class="enunciado">{{ pergunta.enunciado }}</h3>

          <ListaOpcoes
            :opcoes="pergunta.opcoes" :escolhida="escolhida" :legenda="pergunta.enunciado"
            :certa="final && respondida ? pergunta.certa : null" :bloqueada="respondida" @escolher="escolher"
          />

          <Transition name="nota">
            <div v-if="final && respondida" class="explicacao bilhete" :class="escolhida === pergunta.certa ? 'bem' : 'mal'">
              <p class="veredicto">{{ escolhida === pergunta.certa ? 'Certo.' : 'Não foi isso.' }}</p>
              <p>{{ pergunta.explicacao }}</p>
              <p class="zona-ligada">Aprendeste isto em: {{ zonaPorId(pergunta.zona).nome }}</p>
            </div>
          </Transition>
        </div>
      </Transition>

      <div class="acoes">
        <button v-if="!final" type="button" class="botao primario" :class="{ vivo: !!escolhida }" :disabled="!escolhida" @click="confirmar">
          {{ ultima ? 'Terminar' : 'Seguinte' }} <ArrowRight aria-hidden="true" />
        </button>
        <button v-else-if="respondida" type="button" class="botao primario vivo" @click="seguinte">
          {{ ultima ? 'Ver resultado' : 'Próximo caso' }} <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </section>

    <!-- fim do quiz inicial -->
    <section v-else-if="!final" class="caderno-campo cartao fim">
      <p class="grande letreiro">{{ acertos }}<span>/5</span></p>
      <h3>Ponto de partida registado</h3>
      <p>Não mostramos as respostas agora: vais descobri-las nas zonas do parque. No fim, o desafio “Qual foi a causa?” mostra quanto aprendeste.</p>
      <button type="button" class="botao primario" @click="continuar">Ir para o parque de merendas <ArrowRight aria-hidden="true" /></button>
    </section>

    <!-- fim do desafio final: comparação com o quiz inicial (KPI do objetivo 1) -->
    <section v-else class="caderno-campo cartao fim">
      <h3>Resultado</h3>
      <div class="comparacao" role="img" :aria-label="`Quiz inicial: ${s.quizInicial ?? 0} de 5. Desafio final: ${acertos} de 5.`">
        <div class="coluna">
          <div class="barra-v"><span :style="{ height: ((s.quizInicial ?? 0) / 5) * 100 + '%' }" class="antes"></span></div>
          <p><strong>{{ s.quizInicial ?? 0 }}/5</strong><br>Quiz inicial</p>
        </div>
        <div class="coluna">
          <div class="barra-v"><span :style="{ height: (acertos / 5) * 100 + '%' }" class="depois"></span></div>
          <p><strong>{{ acertos }}/5</strong><br>Desafio final</p>
        </div>
      </div>
      <p v-if="acertos >= 4" class="objetivo bem">Reconheceste a causa em {{ acertos }} de 5 incêndios. Sabes ler os sinais que um vigia procura.</p>
      <p v-else class="objetivo">Acertaste {{ acertos }} de 5. Volta às zonas onde falhaste e tenta outra vez: conta a melhor tentativa.</p>
      <div class="acoes">
        <RouterLink class="botao primario" :to="{ name: 'cartao' }">Ver o cartão “O que fazer” <ArrowRight aria-hidden="true" /></RouterLink>
        <button v-if="!objetivo" type="button" class="botao no-papel" @click="repetir">Tentar outra vez</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.vista-quiz { max-width: 800px; margin: 0 auto; }
.cartao { min-height: 200px; }
.topo-caderno { display: flex; align-items: center; gap: 16px; margin: 0 0 10px; min-height: 40px; }
.nota-enter-active { transition: opacity .16s linear, transform .26s var(--ease-mola); }
.nota-enter-from { opacity: 0; transform: translateY(-8px) rotate(-.8deg); }
.cartao h3 { font-size: 1.5rem; }
.cartao > p { font-size: 1.125rem; margin: 10px 0 18px; }
.cartao > .numero, .numero { font-size: 1.125rem; font-weight: 700; margin: 0; color: var(--tinta-2); }
.enunciado { font-size: clamp(1.25rem, 1.1rem + .7vw, 1.5rem); font-weight: 700; line-height: 1.32; margin: 8px 0 20px; outline: none; text-wrap: pretty; }
.explicacao { margin-top: 20px; }
.veredicto { font: 400 1.25rem/1.25 var(--titulo); margin-bottom: 4px; }
.zona-ligada { margin-top: 8px; color: var(--tinta-2); font-weight: 600; }
.acoes { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-top: 24px; }
.fim { text-align: center; }
.fim .acoes { justify-content: center; }
.cartao > p.grande { font-size: 5rem; line-height: 1; margin: 6px 0 14px; }
.cartao > p.grande span { font-size: .5em; }
/* antes e depois, em dois tubos que enchem */
.comparacao { display: flex; justify-content: center; gap: 56px; margin: 22px 0 10px; }
.coluna { display: grid; justify-items: center; gap: 8px; }
.coluna strong { font: 400 1.5rem/1.2 var(--titulo); }
.barra-v { position: relative; width: 70px; height: 170px; background: var(--folha-2); border-radius: 12px 10px 13px 11px; display: flex; align-items: flex-end; overflow: hidden; }
.barra-v::after { content: ""; position: absolute; inset: 0; border: 3.4px solid var(--traco); border-radius: 12px 10px 13px 11px; }
.barra-v span { width: 100%; border-top: 3px solid var(--traco); transition: height .7s var(--ease-saida); }
.antes { background: linear-gradient(90deg, transparent 72%, var(--ceu-2) 0), var(--ceu); }
.depois { background: linear-gradient(90deg, transparent 72%, var(--giesta-2) 0), var(--giesta); }
.objetivo { font-size: 1.1875rem; max-width: 46ch; margin: 14px auto 0; }
.objetivo.bem { color: var(--certo); font-weight: 700; }
</style>
