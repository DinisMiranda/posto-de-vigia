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
import { montarPapelaria } from './desenho/papelaria.js';

montarPapelaria();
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
      <div class="papel">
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
      <button type="button" class="botao secundario no-papel" @click="confirmar.close()">Cancelar</button>
      <button type="button" class="botao primario" @click="recomecar">Recomeçar</button>
    </div>
  </dialog>
</template>

<style>
/* A parede da cabine: tábuas claras. Começa lisa e exatamente na cor em que a abertura acaba. */
#posto {
  display: flex; flex-direction: column;
  min-height: 100vh;
  padding: 0 var(--gutter);
  outline: none;
  background:
    linear-gradient(var(--parede), transparent) top / 100% 90px no-repeat,
    var(--grao-papel, none) 0 0 / 384px,
    linear-gradient(var(--parede), var(--parede)) top / 100% 176px no-repeat,
    var(--tabuas, none) 50% 176px / var(--tabuas-tamanho, auto),
    var(--parede);
}
/* a vista: ocupa a coluna toda (as que têm largura máxima ficam ao centro) e deixa folga ao rodapé */
#posto > :not(.janelas, .painel, .rodape) { width: 100%; margin-bottom: 60px; }
/* papel que se pousa: entra de cima, assenta e fica quieto */
.vista-enter-active { transition: opacity .16s linear, transform var(--dur-media) var(--ease-saida); }
.vista-leave-active { transition: opacity .1s linear; }
.vista-enter-from { opacity: 0; transform: translateY(-10px) rotate(-.25deg); }
.vista-leave-to { opacity: 0; }

/* o rodapé da parede, em madeira pintada, com a folha dos avisos colada */
.rodape {
  position: relative;
  margin: auto calc(-1 * var(--gutter)) 0; padding: 40px var(--gutter) 34px;
  background:
    var(--risco-largo, none) top / 100% 12px no-repeat,
    radial-gradient(circle, var(--ceu-2) 2.1px, transparent 2.6px) 0 0 / 10px 10px,
    radial-gradient(circle, var(--ceu-2) 2.1px, transparent 2.6px) 5px 5px / 10px 10px,
    var(--ceu);
}
.rodape .papel { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px 32px; padding: 18px 22px; --moldura: var(--moldura-solta); }
.rodape p { max-width: 82ch; font-size: 1rem; line-height: 1.5; }

.confirmar, .novidade {
  --cor-papel: var(--folha);
  overflow: visible; isolation: isolate;
  border: 0; padding: 28px 28px 24px;
  width: min(440px, calc(100% - 48px));
  background: none; color: var(--tinta);
}
.confirmar::after, .novidade::after { content: ""; position: absolute; inset: 0; z-index: -2; border-radius: 6px; background: var(--grao-papel, none) 0 0 / 384px, var(--cor-papel); }
.confirmar::before, .novidade::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border: 1px solid transparent; border-image: var(--moldura-dialogo, var(--moldura-c)) 44 / 44px / 14px stretch; }
/* por trás do aviso, a cabine escurece com trama de pontos */
.confirmar::backdrop, .novidade::backdrop { background: radial-gradient(circle, #231C18 1.9px, transparent 2.3px) 0 0 / 8px 8px, rgba(35, 28, 24, .5); }
.confirmar[open], .novidade[open] { animation: assentar .28s var(--ease-mola); }
@keyframes assentar { from { opacity: 0; transform: translateY(-16px) rotate(-1.4deg) scale(1.03); } }
.confirmar h2 { font-size: 1.75rem; line-height: 1.12; }
.confirmar p { margin: 12px 0 22px; }
.confirmar .acoes { display: flex; justify-content: flex-end; gap: 12px; flex-wrap: wrap; }
</style>
