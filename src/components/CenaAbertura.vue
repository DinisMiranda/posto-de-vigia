<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { ChevronDown } from 'lucide-vue-next';
import { iniciarCena } from '../cena/cena.js';
import '../cena/intro.css';

const historia = ref(null);
const canvas = ref(null);
const relogio = ref(null);
const humidade = ref(null);
const titulo = ref(null);
const hud = ref(null);
const diario = ref(null);
const indicador = ref(null);
let parar = null;

const entradas = [
  { de: 0.15, ate: 0.34, texto: 'Turno da manhã no Parque Natural da Serra da Estrela. Visibilidade a 40 km. Daqui vê-se o parque de merendas, o parque de campismo, os trilhos e a estrada que sobe a serra.' },
  { de: 0.38, ate: 0.55, texto: 'Fim de tarde. Humidade a 18% e vento de leste. Há três semanas que não chove, e o parque de merendas ainda está cheio.' },
  { de: 0.66, ate: 0.81, texto: 'Coluna de fumo a noroeste, junto ao parque de merendas. Uma fogueira mal apagada. Alerta dado ao 112.' },
  { de: 0.84, ate: 0.955, texto: 'Quase todos os incêndios começam assim, com um gesto humano. Daqui de cima, vais aprender a reconhecê-los antes que aconteçam.' },
];

onMounted(() => {
  parar = iniciarCena({
    canvas: canvas.value,
    historia: historia.value,
    relogio: relogio.value,
    humidade: humidade.value,
    titulo: titulo.value,
    hud: hud.value,
    entradas: [...diario.value.children],
    aoEntrar: dentro => document.body.classList.toggle('na-cabine', dentro),
    // o anel à volta da seta enche-se com o scroll
    aoProgredir: p => indicador.value?.style.setProperty('--progresso', p.toFixed(4)),
  });
});
onBeforeUnmount(() => parar?.());

// um toque na seta desce mais um bocado da história
function descer() {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollBy({ top: innerHeight * 0.9, behavior: reduzir ? 'auto' : 'smooth' });
}

// o router usa o hash para as rotas, por isso o salto para o posto é feito à mão
function saltar() {
  const posto = document.getElementById('posto');
  posto.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  posto.focus({ preventScroll: true });
}
</script>

<template>
  <a class="saltar" href="#/" @click.prevent="saltar">Saltar<span class="resto">&nbsp;para o mapa</span></a>

  <button ref="indicador" type="button" class="indicador-scroll" aria-label="Descer na história" @click="descer">
    <svg class="anel" viewBox="0 0 40 40" aria-hidden="true">
      <circle class="trilho" cx="20" cy="20" r="18.5" />
      <circle class="enchido" cx="20" cy="20" r="18.5" pathLength="1" />
    </svg>
    <ChevronDown class="seta" aria-hidden="true" />
  </button>

  <section id="historia" ref="historia" aria-label="Introdução: um dia no posto de vigia">
    <div class="palco">
      <canvas id="cena" ref="canvas" aria-hidden="true"></canvas>

      <div class="hud-intro" ref="hud">
        <p class="marca">Posto de Vigia</p>
        <dl class="leituras">
          <div><dt>Hora</dt><dd ref="relogio">07:00</dd></div>
          <div><dt>Humidade</dt><dd ref="humidade">54%</dd></div>
        </dl>
      </div>

      <div class="titulo" ref="titulo">
        <h1>Posto de Vigia</h1>
      </div>

      <ol class="diario" ref="diario" aria-label="Diário do vigia">
        <li v-for="e in entradas" :key="e.de" :data-de="e.de" :data-ate="e.ate">{{ e.texto }}</li>
      </ol>
    </div>
  </section>
</template>
