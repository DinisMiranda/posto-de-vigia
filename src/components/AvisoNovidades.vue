<script setup>
/* Mostra, uma de cada vez, as novidades da store: subida de nível e insígnias ganhas. */
import { computed, nextTick, ref, watch } from 'vue';
import { useVigiaStore } from '../stores/vigia.js';
import { NIVEIS, INSIGNIAS } from '../logica/regras.js';
import InsigniaArte from './InsigniaArte.vue';
import Recorte from '../desenho/Recorte.vue';
import { NIVEL_NOVO } from '../desenho/insignias.js';

const s = useVigiaStore();
const dialogo = ref(null);
const botao = ref(null);
const atual = computed(() => s.novidades[0] || null);

const conteudo = computed(() => {
  const n = atual.value;
  if (!n) return null;
  if (n.tipo === 'insignia') {
    const i = INSIGNIAS.find(x => x.id === n.id);
    return { etiqueta: 'Insígnia ganha', titulo: i.nome, texto: i.criterio, insignia: i.id };
  }
  const nv = NIVEIS.find(x => x.id === n.id);
  const textos = {
    vigilante: 'Abriram-se o parque de campismo, o trilho pedestre e a estrada do parque. Os casos são menos óbvios.',
    guardiao: 'Tens acesso completo ao Observatório e ao desafio final: “Qual foi a causa?”.',
  };
  return { etiqueta: 'Subiste de nível', titulo: nv.nome, texto: textos[nv.id] };
});

watch(atual, async n => {
  await nextTick();
  if (n && !dialogo.value?.open) { dialogo.value?.showModal(); botao.value?.focus(); }
  if (!n && dialogo.value?.open) dialogo.value.close();
}, { immediate: true });

function seguinte() { s.novidades.shift(); }
</script>

<template>
  <dialog ref="dialogo" class="novidade" aria-labelledby="novidade-titulo" @cancel.prevent="seguinte">
    <template v-if="conteudo">
      <div class="arte" :class="{ nivel: !conteudo.insignia }">
        <InsigniaArte v-if="conteudo.insignia" :id="conteudo.insignia" />
        <svg v-else viewBox="4 4 112 116" aria-hidden="true"><Recorte :pecas="NIVEL_NOVO" /></svg>
      </div>
      <p class="etiqueta">{{ conteudo.etiqueta }}</p>
      <h2 id="novidade-titulo">{{ conteudo.titulo }}</h2>
      <p class="texto">{{ conteudo.texto }}</p>
      <button ref="botao" type="button" class="botao primario" @click="seguinte">Continuar</button>
    </template>
  </dialog>
</template>

<style scoped>
/* a folha, o fundo e a entrada vêm de App.vue */
.novidade { text-align: center; }
.arte { width: 148px; margin: -78px auto 12px; animation: pregar .4s var(--ease-saida); }
.arte svg { display: block; width: 100%; height: auto; }
@keyframes pregar { from { transform: translateY(-20px) scale(1.1); } }
.etiqueta { justify-content: center; }
h2 { font-size: 2.125rem; margin-top: 2px; text-wrap: balance; }
.texto { font-size: 1.125rem; line-height: 1.45; margin: 10px 0 22px; text-wrap: pretty; }
/* em ecrãs baixos o desenho não sai da folha; se houver largura, fica ao lado do texto */
@media (max-height: 480px) { .arte { width: 112px; margin-top: 0; } }
@media (max-height: 480px) and (min-width: 480px) {
  .novidade[open] { display: grid; grid-template-columns: 124px minmax(0, 1fr); column-gap: 28px; align-content: center; width: min(560px, calc(100% - 40px)); text-align: left; }
  .arte { grid-row: 1 / 5; align-self: center; width: auto; margin: 0; }
  .etiqueta { justify-content: flex-start; }
  h2 { font-size: 1.875rem; }
  .novidade .botao { justify-self: start; }
}
</style>
