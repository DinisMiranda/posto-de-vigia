<script setup>
/* Mostra, uma de cada vez, as novidades da store: subida de nível e insígnias ganhas. */
import { computed, nextTick, ref, watch } from 'vue';
import { useVigiaStore } from '../stores/vigia.js';
import { NIVEIS, INSIGNIAS } from '../logica/regras.js';
import InsigniaArte from './InsigniaArte.vue';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { ESTRELA_NIVEL } from '../desenho/medalhas.js';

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
        <svg v-else viewBox="-2 -2 124 136" aria-hidden="true"><DesenhoTinta :pecas="ESTRELA_NIVEL" /></svg>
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
.arte { width: 138px; margin: -64px auto 10px; animation: pregar .42s var(--ease-mola); }
.arte.nivel { width: 150px; }
@keyframes pregar { from { transform: translateY(-18px) rotate(-9deg) scale(1.12); } }
.etiqueta { justify-content: center; }
h2 { font-size: 2.1rem; margin-top: 2px; }
.texto { font-size: 1.125rem; line-height: 1.45; margin: 10px 0 22px; text-wrap: pretty; }
</style>
