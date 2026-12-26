<script setup>
import { ref } from 'vue';
import { RotateCcw } from 'lucide-vue-next';
import CenaAbertura from './components/CenaAbertura.vue';
import PainelVigia from './components/PainelVigia.vue';
import AvisoNovidades from './components/AvisoNovidades.vue';
import JanelasCabine from './components/JanelasCabine.vue';
import { useVigiaStore } from './stores/vigia.js';
import { useEpocaStore } from './stores/epoca.js';
import { useRouter } from 'vue-router';
import TelaImpressa from './desenho/TelaImpressa.vue';
import { pintarMata } from './desenho/cabine.js';

const s = useVigiaStore();
const epoca = useEpocaStore();
const router = useRouter();
const confirmar = ref(null);

function recomecar() {
  s.reiniciar();
  epoca.reiniciar();
  confirmar.value.close();
  router.push({ name: 'mapa' });
}
</script>

<template>
  <CenaAbertura />

  <main id="posto" tabindex="-1">
    <JanelasCabine />
    <PainelVigia />
    <RouterView v-slot="{ Component, route }">
      <Transition name="vista" mode="out-in">
        <component :is="Component" :key="route.fullPath" />
      </Transition>
    </RouterView>

    <footer class="rodape">
      <TelaImpressa class="mata" :pintar="pintarMata" />
      <div class="avisos">
        <p>
          Posto de Vigia · Gamificação e Narrativas Interativas, Licenciatura em Tecnologias e Desenvolvimento Web.
          Conteúdo pedagógico: confirma sempre as regras em vigor no
          <a href="https://www.icnf.pt" rel="noopener" target="_blank">ICNF</a> e o perigo de incêndio no
          <a href="https://www.ipma.pt" rel="noopener" target="_blank">IPMA</a>. Emergência: 112. Incêndios florestais: 117.
        </p>
        <button type="button" class="botao secundario pequeno" @click="confirmar.showModal()">
          <RotateCcw aria-hidden="true" /> Recomeçar
        </button>
      </div>
    </footer>
  </main>

  <AvisoNovidades />

  <dialog ref="confirmar" class="confirmar" aria-labelledby="confirmar-titulo">
    <h2 id="confirmar-titulo">Recomeçar do início?</h2>
    <p>Perdes os pontos, o nível, as insígnias e o Diário da Época guardados neste navegador.</p>
    <div class="acoes">
      <button type="button" class="botao" @click="confirmar.close()">Cancelar</button>
      <button type="button" class="botao primario" @click="recomecar">Recomeçar</button>
    </div>
  </dialog>
</template>

<style>
/* A parede da cabine: tábuas ao alto, contadas da borda esquerda, tal como a abertura as deixa. */
#posto {
  display: flex; flex-direction: column;
  min-height: 100vh;
  padding: 0 var(--gutter);
  outline: none;
  background:
    var(--grao-tinta, none) 0 0 / 384px,
    linear-gradient(90deg, var(--parede-junta) 2px, transparent 0) 0 0 / var(--tabua) 100%,
    linear-gradient(90deg, var(--parede) 50%, var(--parede-2) 0) 0 0 / calc(var(--tabua) * 2) 100%;
}
/* a vista: ocupa a coluna toda (as que têm largura máxima ficam ao centro) e deixa folga ao rodapé */
#posto > :not(.janelas, .painel, .rodape) { width: 100%; margin-bottom: 56px; }
/* papel que se pousa: entra de cima, assenta e fica quieto */
.vista-enter-active { transition: opacity .16s linear, transform var(--dur-media) var(--ease-saida); }
.vista-leave-active { transition: opacity .1s linear; }
.vista-enter-from { opacity: 0; transform: translateY(-10px); }
.vista-leave-to { opacity: 0; }

/* em baixo, a mata: três filas de tinta, a última já é o rodapé */
.rodape { --foco: var(--folha); margin: auto calc(-1 * var(--gutter)) 0; }
.rodape .mata { width: 100%; height: 104px; }
.rodape .avisos {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 18px 40px;
  padding: 14px var(--gutter) 34px; background: var(--grao-tinta, none) 0 0 / 384px, var(--tinta); color: var(--folha);
}
.rodape p { max-width: 82ch; font-size: 1rem; line-height: 1.5; }

.confirmar, .novidade {
  overflow: visible; isolation: isolate;
  border: 0; padding: 30px 32px 28px;
  width: min(450px, calc(100% - 48px));
  background: none; color: var(--tinta);
}
.confirmar::before, .confirmar::after, .novidade::before, .novidade::after { content: ""; position: absolute; inset: 0; pointer-events: none; clip-path: var(--corte-a); }
.confirmar::after, .novidade::after { z-index: -1; background: var(--grao-tinta, none) 0 0 / 384px, var(--folha); }
.confirmar::before, .novidade::before { z-index: -2; background: #0A1F27; transform: translate(7px, 8px); }
.confirmar::backdrop, .novidade::backdrop { background: rgba(18, 47, 55, .78); }
.confirmar[open], .novidade[open] { animation: assentar .28s var(--ease-saida); }
@keyframes assentar { from { opacity: 0; transform: translateY(-16px); } }
/* ecrã baixo (telemóvel deitado, página muito ampliada): a folha rola, por isso é ela própria que leva o papel */
@media (max-height: 480px) {
  .confirmar, .novidade { overflow: auto; background: var(--grao-tinta, none) 0 0 / 384px, var(--folha); clip-path: var(--corte-a); }
  .confirmar::before, .confirmar::after, .novidade::before, .novidade::after { display: none; }
}
.confirmar h2 { font-size: 1.75rem; line-height: 1.12; }
.confirmar p { margin: 12px 0 22px; }
.confirmar .acoes { display: flex; justify-content: flex-end; gap: 12px; flex-wrap: wrap; }
.confirmar .botao:not(.primario) { --face: var(--folha-2); }
</style>
