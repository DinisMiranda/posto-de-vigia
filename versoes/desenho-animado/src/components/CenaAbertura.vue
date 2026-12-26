<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { ChevronDown } from 'lucide-vue-next';
import DesenhoTinta from '../desenho/DesenhoTinta.vue';
import { iniciarCena } from '../cena/cena.js';
import { titulo as desenharTitulo } from '../cena/titulo.js';
import { RELOGIO, GOTA } from '../cena/hud.js';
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

const letras = desenharTitulo();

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
  <a class="saltar botao" href="#/" @click.prevent="saltar">Saltar<span class="resto">&nbsp;para o mapa</span></a>

  <button ref="indicador" type="button" class="indicador-scroll" aria-label="Descer na história" @click="descer">
    <svg class="anel" viewBox="0 0 40 40" aria-hidden="true">
      <circle class="tinta" cx="20" cy="20" r="18" />
      <circle class="trilho" cx="20" cy="20" r="18" />
      <circle class="enchido" cx="20" cy="20" r="18" pathLength="1" />
    </svg>
    <span class="seta" aria-hidden="true"><ChevronDown class="contorno" /><ChevronDown /></span>
  </button>

  <section id="historia" ref="historia" aria-label="Introdução: um dia no posto de vigia">
    <div class="palco">
      <h1 class="sr">Posto de Vigia</h1>
      <canvas id="cena" ref="canvas" aria-hidden="true"></canvas>

      <div class="hud-intro" ref="hud">
        <dl class="leituras">
          <div class="leitura">
            <svg class="peca" viewBox="0 0 60 64" aria-hidden="true">
              <DesenhoTinta :pecas="RELOGIO.corpo" />
              <g class="ponteiro horas"><DesenhoTinta :pecas="RELOGIO.horas" /></g>
              <g class="ponteiro minutos"><DesenhoTinta :pecas="RELOGIO.minutos" /></g>
              <DesenhoTinta :pecas="RELOGIO.eixo" />
            </svg>
            <dt>Hora</dt><dd ref="relogio">07:00</dd>
          </div>
          <div class="leitura">
            <svg class="peca" viewBox="0 0 44 64" aria-hidden="true">
              <clipPath id="gota-dentro"><path :d="GOTA.forma" /></clipPath>
              <path :d="GOTA.forma" fill="var(--folha)" />
              <g clip-path="url(#gota-dentro)"><path class="nivel" :d="GOTA.agua" /></g>
              <DesenhoTinta :pecas="GOTA.traco" />
            </svg>
            <dt>Humidade</dt><dd ref="humidade">54%</dd>
          </div>
        </dl>
      </div>

      <!-- o título encolhe para o canto quando se começa a descer, e fica lá a fazer de marca -->
      <div ref="titulo" class="titulo" aria-hidden="true">
        <svg :viewBox="`-14 -6 ${letras.largura + 14} ${letras.altura + 6}`">
          <path v-for="(c, i) in letras.camadas" :key="i" :d="c.d" :style="{ fill: c.cor }" />
        </svg>
      </div>

      <ol class="diario" ref="diario" aria-label="Diário do vigia">
        <li v-for="e in entradas" :key="e.de" :data-de="e.de" :data-ate="e.ate"><p>{{ e.texto }}</p></li>
      </ol>
    </div>
  </section>
</template>
