<script setup>
/* Uma folha impressa: um canvas do tamanho que o CSS lhe der, que se volta a imprimir quando muda
   de tamanho ou quando muda `chave`. `pintar` recebe o contexto, a largura e a altura em píxeis.
   `papel` é a medida com que sai na impressora, se lá for outra: redesenha-se em vez de esticar. */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({ pintar: { type: Function, required: true }, chave: { type: [String, Number, Boolean], default: '' }, papel: { type: Array, default: null } });
const tela = ref(null);
let observador = null, feito = '';

function imprimir() {
  const c = tela.value, w = c?.clientWidth, h = c?.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
  if (!w || !h) return;
  const agora = `${w}/${h}/${d}/${props.chave}`;
  if (agora === feito) return;
  c.width = Math.round(w * d); c.height = Math.round(h * d);
  if (pintarA(w, h)) feito = agora;
}
function pintarA(w, h) {
  const c = tela.value, x = c?.getContext?.('2d');
  if (!x) return false;
  x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
  props.pintar(x, w, h);
  return true;
}
// a folha tem outra altura: pinta-se já encolhida nesse sentido, e o papel volta a esticá-la. Não se
// mexe no tamanho do canvas, porque o Chrome, ao imprimir, deixaria uma margem branca à volta
function noPapel() { if (props.papel) { pintarA(...props.papel); feito = ''; } }
onMounted(() => {
  imprimir();
  addEventListener('beforeprint', noPapel); addEventListener('afterprint', imprimir);
  if (typeof ResizeObserver !== 'undefined') { observador = new ResizeObserver(imprimir); observador.observe(tela.value); }
});
onBeforeUnmount(() => { observador?.disconnect(); removeEventListener('beforeprint', noPapel); removeEventListener('afterprint', imprimir); });
watch(() => props.chave, imprimir, { flush: 'post' });
</script>

<template><canvas ref="tela" class="tela" aria-hidden="true"></canvas></template>

<style scoped>
.tela { display: block; }
</style>
