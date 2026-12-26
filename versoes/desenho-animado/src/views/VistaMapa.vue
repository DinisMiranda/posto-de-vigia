<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Siren, ArrowRight, Telescope, Flag, IdCard, BookOpen } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import { useEpocaStore } from '../stores/epoca.js';
import { ZONAS, zonaPorId, DESAFIOS, pontosMaximos } from '../logica/regras.js';
import MapaParque from '../components/MapaParque.vue';
import NumeroFixo from '../components/NumeroFixo.vue';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { SELOS, AMOSTRA_ESTRADA, AMOSTRA_TRILHO } from '../desenho/zonas.js';
import { PREGO } from '../desenho/instrumentos.js';

const s = useVigiaStore();
const epoca = useEpocaStore();
const router = useRouter();
const camada = ref('estado');
const escolhida = ref(null);

const selecionada = computed(() => escolhida.value || s.sugestao?.id || 'merendas');
const zona = computed(() => zonaPorId(selecionada.value));
const estado = computed(() => s.estados[selecionada.value]);
const desafios = computed(() => zona.value.desafios.map(id => ({ id, ...DESAFIOS[id], resultado: s.resultados[id], max: pontosMaximos(id) })));

const porqueBloqueada = computed(() => {
  if (estado.value !== 'bloqueada') return '';
  if (zona.value.id === 'floresta') {
    if (s.nivel === 'visitante') return 'Desbloqueia-se no nível Vigilante, depois do parque de campismo, do trilho e da estrada.';
    return 'Desbloqueia-se quando concluíres o parque de campismo, o trilho pedestre e a estrada do parque.';
  }
  return 'Desbloqueia-se quando chegares a Vigilante: conclui o parque de merendas.';
});

function entrar() {
  if (estado.value === 'bloqueada') return;
  router.push({ name: 'zona', params: { id: zona.value.id } });
}
</script>

<template>
  <div class="vista-mapa">
    <section class="mesa" aria-label="Carta do parque">
      <div class="carta papel">
        <span class="fita esq" aria-hidden="true"></span><span class="fita dir" aria-hidden="true"></span>
        <div class="carta-topo">
          <p class="carta-nome">Parque Natural da Serra da Estrela · folha 17</p>
          <div class="vistas" role="group" aria-label="Camada do mapa">
            <button type="button" class="vista" :class="{ ativa: camada === 'estado' }" :aria-pressed="camada === 'estado'" @click="camada = 'estado'">Zonas</button>
            <button type="button" class="vista" :class="{ ativa: camada === 'risco' }" :aria-pressed="camada === 'risco'" @click="camada = 'risco'">Risco</button>
          </div>
        </div>
        <MapaParque
          :estados="s.estados" :riscos="s.riscoPorZona" :selecionada="selecionada"
          :sugerida="s.sugestao?.id" :camada="camada" :mosaico="epoca.estado.marcas.mosaico" @escolher="id => (escolhida = id)"
        />
        <div class="chips" role="group" aria-label="Zonas do parque">
          <button
            v-for="z in ZONAS" :key="z.id" type="button" class="chip" :class="[s.estados[z.id], { ativa: selecionada === z.id }]"
            :aria-pressed="selecionada === z.id" @click="escolhida = z.id"
          >{{ z.nome }}</button>
        </div>
        <ul class="legenda">
          <li><svg viewBox="0 0 28 28" aria-hidden="true"><DesenhoTinta :pecas="SELOS.concluida" /></svg>Concluída</li>
          <li><svg viewBox="0 0 28 28" aria-hidden="true"><DesenhoTinta :pecas="SELOS['por-explorar']" /></svg>Por explorar</li>
          <li><svg viewBox="0 0 28 28" aria-hidden="true"><DesenhoTinta :pecas="SELOS.bloqueada" /></svg>Bloqueada</li>
          <li><svg class="largo" viewBox="0 0 46 22" aria-hidden="true"><DesenhoTinta :pecas="AMOSTRA_ESTRADA" /></svg>Estrada do parque</li>
          <li><svg class="largo" viewBox="0 0 46 22" aria-hidden="true"><DesenhoTinta :pecas="AMOSTRA_TRILHO" /></svg>Trilho pedestre</li>
        </ul>
      </div>
    </section>

    <aside class="caderno" aria-live="polite">
      <div v-if="s.sugestao" class="alerta papel">
        <p class="etiqueta"><Siren aria-hidden="true" /> Alerta do posto</p>
        <p class="alerta-texto">{{ s.sugestao.alerta }}</p>
        <button v-if="s.sugestao.id !== selecionada" type="button" class="ligacao" @click="escolhida = s.sugestao.id">
          Ver {{ s.sugestao.comArtigo }} <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <div v-else-if="s.eGuardiao" class="alerta papel concluido">
        <p class="etiqueta"><Flag aria-hidden="true" /> Todas as zonas concluídas</p>
        <p class="alerta-texto">Chegou o desafio final: descobrir a causa de cinco incêndios.</p>
      </div>

      <article class="ficha papel">
        <svg class="prego" viewBox="-14 -26 30 32" aria-hidden="true"><DesenhoTinta :pecas="PREGO" /></svg>
        <p class="estado" :class="estado">
          <svg viewBox="0 0 28 28" aria-hidden="true"><DesenhoTinta :key="estado" :pecas="SELOS[estado]" /></svg>
          {{ estado === 'concluida' ? 'Concluída' : estado === 'bloqueada' ? 'Bloqueada' : 'Por explorar' }}
        </p>
        <h3>{{ zona.nome }}</h3>
        <p class="causa">{{ zona.causa }}</p>
        <p class="resumo">{{ zona.resumo }}</p>

        <ul class="lista-desafios">
          <li v-for="d in desafios" :key="d.id" class="fio">
            <span>{{ d.titulo }}</span>
            <NumeroFixo v-if="d.resultado" class="pts" :valor="`${d.resultado.pontos}/${d.max}`" />
            <span v-else class="pts muted">por fazer</span>
          </li>
        </ul>

        <p v-if="estado === 'bloqueada'" class="aviso-bloqueio">{{ porqueBloqueada }}</p>
        <div class="acoes">
          <button type="button" class="botao primario" :disabled="estado === 'bloqueada'" @click="entrar">
            {{ estado === 'concluida' ? 'Repetir a zona' : s.quizInicial === null ? 'Começar o turno' : 'Entrar na zona' }}
            <ArrowRight aria-hidden="true" />
          </button>
          <RouterLink v-if="estado === 'concluida' || s.eGuardiao" class="botao no-papel" :to="{ name: 'observatorio', params: { id: zona.id } }">
            <Telescope aria-hidden="true" /> Observatório
          </RouterLink>
        </div>
      </article>

      <nav class="atalhos" aria-label="Outras áreas do posto">
        <RouterLink class="botao secundario" :to="{ name: 'observatorio' }"><Telescope aria-hidden="true" /> Observatório</RouterLink>
        <RouterLink class="botao secundario" :to="{ name: 'diario' }"><BookOpen aria-hidden="true" /> Diário da Época</RouterLink>
        <RouterLink v-if="s.eGuardiao" class="botao primario" :to="{ name: 'desafio-final' }"><Flag aria-hidden="true" /> Desafio final</RouterLink>
        <RouterLink v-if="s.zonasConcluidas > 0" class="botao secundario" :to="{ name: 'cartao' }"><IdCard aria-hidden="true" /> Cartão “O que fazer”</RouterLink>
      </nav>
    </aside>
  </div>
</template>

<style scoped>
.vista-mapa { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 372px); gap: 30px; align-items: start; }

/* o cartaz do mapa, colado à parede com fita */
.carta { --moldura: var(--moldura-grande); padding: 18px 22px 18px; }
.carta::before { border-image-slice: 48; border-image-width: 48px; border-image-outset: 16px; }
.carta-topo { display: flex; justify-content: space-between; align-items: center; gap: 10px 20px; margin-bottom: 14px; flex-wrap: wrap; }
.carta-nome { font: 400 1.4rem/1.15 var(--titulo); text-wrap: balance; }
.legenda { list-style: none; display: flex; flex-wrap: wrap; gap: 6px 22px; padding: 0; margin: 16px 2px 0; font-size: var(--t-rotulo); }
.legenda li { display: inline-flex; align-items: center; gap: 8px; }
.legenda svg { width: 24px; height: 24px; flex: none; overflow: visible; }
.legenda svg.largo { width: 44px; height: 21px; }

.chips { display: none; }

.caderno { display: grid; gap: 22px; position: sticky; top: 16px; }
/* o alerta: um papel solto com a etiqueta vermelha do posto */
.alerta { --moldura: var(--moldura-b); padding: 14px 20px 18px; }
.alerta .etiqueta { margin: -26px 0 0 -8px; padding: 5px 14px 6px 11px; border: 1px solid transparent; border-image: var(--moldura-etiqueta) 24 / 24px / 6px stretch; border-radius: 8px; background: var(--telha-2); color: #FFFBF1; transform: rotate(-1.6deg); }
.alerta.concluido .etiqueta { background: var(--certo); }
.alerta-texto { font-size: 1.1875rem; font-weight: 700; line-height: 1.34; margin-top: 10px; text-wrap: pretty; }
.ligacao { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; margin: 2px 0 -10px; padding: 0; background: none; border: 0; color: var(--noite); font-weight: 700; cursor: pointer; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.ligacao svg { transition: transform var(--dur-media) var(--ease-mola); }
.ligacao:hover svg { transform: translateX(3px); }

/* a ficha da zona, presa com um alfinete */
.ficha { padding: 22px 24px 20px; }
.prego { position: absolute; top: -13px; left: 50%; width: 34px; overflow: visible; }
.ficha h3 { font: 400 1.75rem/1.08 var(--titulo); margin-top: 7px; text-wrap: balance; }
.estado { display: inline-flex; align-items: center; gap: 7px; font-weight: 700; font-size: var(--t-rotulo); }
.estado svg { width: 25px; height: 25px; overflow: visible; }
.estado.concluida { color: var(--certo); }
.estado.bloqueada { color: #3F5E8A; }
.causa { font-weight: 600; margin-top: 7px; line-height: 1.4; color: var(--tinta-2); }
.resumo { font-size: 1.125rem; line-height: 1.46; margin-top: 12px; text-wrap: pretty; }
.lista-desafios { list-style: none; padding: 5px 0 0; margin: 12px 0 0; background: var(--tracejado) left top / 144px 8px repeat-x; }
.lista-desafios li { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0 13px; line-height: 1.35; }
.pts { font-weight: 700; white-space: nowrap; }
.pts.muted { font-weight: 500; color: var(--tinta-2); }
.aviso-bloqueio { margin-top: 12px; line-height: 1.42; color: var(--tinta-2); }
.acoes { display: flex; flex-wrap: wrap; gap: 8px 12px; margin-top: 18px; }
.atalhos { display: grid; grid-template-columns: repeat(auto-fit, minmax(168px, 1fr)); gap: 8px 12px; }
.atalhos .botao { padding: 6px 8px; font-size: 1rem; }
.atalhos .botao:last-child:nth-child(odd) { grid-column: 1 / -1; }

@media (max-width: 1100px) {
  .vista-mapa { grid-template-columns: 1fr; gap: 36px; }
  .caderno { position: static; grid-template-columns: 1fr 1.25fr; gap: 26px 28px; align-items: start; }
  .caderno .ficha { grid-column: 2; grid-row: 1 / 3; }
  .atalhos { grid-template-columns: 1fr; align-self: start; }
}
@media (max-width: 720px) {
  .caderno { grid-template-columns: 1fr; gap: 24px; }
  .caderno .ficha { grid-column: auto; grid-row: auto; }
}
@media (max-width: 640px) {
  .vista-mapa { gap: 34px; }
  .carta { margin: 0 -6px; padding: 16px 12px 16px; }
  .carta-topo { margin-bottom: 12px; }
  .carta-nome { font-size: 1.2rem; }
  .vistas { width: 100%; }
  .vistas button { flex: 1; }
  .legenda { gap: 6px 16px; margin-top: 12px; }
  .chips { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 14px; }
  .chip { position: relative; isolation: isolate; min-height: 44px; padding: 3px 8px 4px; border: 0; background: none; font-weight: 700; font-size: var(--t-nota); line-height: 1.12; text-wrap: balance; cursor: pointer; }
  .chip:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .chip::after { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid transparent; border-radius: 8px; background: #FFFBF1; border-image: var(--moldura-etiqueta) 24 / 24px / 6px stretch; }
  .chip.concluida::after { background: var(--certo-fundo); }
  .chip.bloqueada { color: var(--tinta-2); font-weight: 600; }
  .chip.bloqueada::after { background: none; border-image-source: var(--moldura-etiqueta-lapis); }
  .chip.ativa { color: var(--tinta); font-weight: 800; }
  .chip.ativa::after { background: var(--giesta); border-image-source: var(--moldura-etiqueta); }
  .ficha { padding: 20px 18px 18px; }
}
</style>
