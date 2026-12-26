<script setup>
/* Cartão "O que fazer": o resumo prático de cada zona concluída, para guardar ou partilhar. */
import { computed, ref } from 'vue';
import { ArrowLeft, Share2, Download, Printer, Phone, Lock } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import { ZONAS, INSIGNIAS } from '../logica/regras.js';
import InsigniaArte from '../components/InsigniaArte.vue';
import { estojo } from '../desenho/pincel.js';
import { elipse, retangulo } from '../desenho/tinta.js';

const s = useVigiaStore();
const estado = ref('');
const linhas = computed(() => ZONAS.map(z => ({ ...z, aberta: s.estados[z.id] === 'concluida' })));
const abertas = computed(() => linhas.value.filter(l => l.aberta));

const texto = computed(() => [
  'O que fazer para evitar incêndios florestais (Posto de Vigia)',
  '',
  ...abertas.value.map(l => `• ${l.nome}: ${l.dica}`),
  '',
  'Se vires fumo: liga 112 (ou 117) e diz exatamente onde estás.',
  location.href.split('#')[0],
].join('\n'));

async function partilhar() {
  try {
    if (navigator.share) {
      await navigator.share({ title: 'O que fazer · Posto de Vigia', text: texto.value });
      estado.value = 'Cartão partilhado.';
    } else {
      await navigator.clipboard.writeText(texto.value);
      estado.value = 'Texto do cartão copiado. Já o podes colar numa mensagem.';
    }
    s.registarCartao('partilhado');
  } catch (e) {
    if (e?.name !== 'AbortError') estado.value = 'Não foi possível partilhar. Usa “Guardar imagem”.';
  }
}

// desenha o cartão num canvas e descarrega-o como PNG
function quebrar(ctx, t, largura) {
  const palavras = t.split(' '); const out = []; let l = '';
  for (const p of palavras) {
    const tenta = l ? l + ' ' + p : p;
    if (ctx.measureText(tenta).width > largura && l) { out.push(l); l = p; } else l = tenta;
  }
  if (l) out.push(l);
  return out;
}
async function guardar() {
  const LETRA = '"Playpen Sans", "Trebuchet MS", sans-serif', TITULO = '"Titan One", "Arial Rounded MT Bold", sans-serif';
  await Promise.all([`400 40px ${TITULO}`, `500 34px ${LETRA}`, `700 34px ${LETRA}`].map(f => document.fonts?.load(f))).catch(() => {});
  const W = 1080, pad = 84, texto = pad + 74, c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = `500 34px ${LETRA}`;
  const blocos = abertas.value.map(l => ({ nome: l.nome, linhas: quebrar(ctx, l.dica, W - pad - texto) }));
  const H = 387 + blocos.reduce((a, b) => a + 104 + b.linhas.length * 46, 0) + 226;
  c.width = W; c.height = H;
  const e = estojo(ctx, { semente: 61, desvio: 2 });

  // a folha, com o contorno feito pela caneta e o papel à volta
  ctx.fillStyle = '#EBD0A0'; ctx.fillRect(0, 0, W, H);
  const folha = retangulo(30, 28, W - 34, H - 36, 14, 14);
  e.cor(folha, '#D9AE72', { suave: false, desvio: 12, angulo: Math.PI / 4 });
  e.forma(folha, '#F9F2E3', { largura: 8, suave: false });

  ctx.fillStyle = '#5C4A3D'; ctx.font = `600 29px ${LETRA}`;
  ctx.fillText('Posto de Vigia · Parque Natural da Serra da Estrela', pad, 118);
  letreiro(ctx, 'O que fazer', pad, 222, `400 96px ${TITULO}`);
  ctx.fillStyle = '#231C18'; ctx.font = `600 36px ${LETRA}`;
  ctx.fillText('para evitar incêndios florestais', pad, 299);
  let y = 387;
  blocos.forEach((b, i) => {
    e.forma(elipse(pad + 24, y - 10, 26, 25), '#F8CD48', { sombras: [['#DDA526', 5, 5]], largura: 5 });
    ctx.fillStyle = '#231C18'; ctx.textAlign = 'center'; ctx.font = `400 28px ${TITULO}`;
    ctx.fillText(String(linhas.value.findIndex(l => l.nome === b.nome) + 1), pad + 24, y);
    ctx.textAlign = 'left'; ctx.font = `400 40px ${TITULO}`;
    ctx.fillText(b.nome, texto, y + 3);
    ctx.font = `500 34px ${LETRA}`;
    b.linhas.forEach((l, k) => ctx.fillText(l, texto, y + 56 + k * 46));
    y += 104 + b.linhas.length * 46;
    if (i < blocos.length - 1) for (let x = texto; x < W - pad - 20; x += 34) e.linha([[x, y - 58], [x + 19, y - 58.6]], 3.2, { entrada: 3, saida: 6, tremor: 0.3 });
  });
  e.forma(retangulo(pad, y - 34, W - pad, y + 88, 14, 10), '#B3342A', { sombras: [['#8A2620', 0, 10]], largura: 7, suave: false });
  ctx.fillStyle = '#FFFBF1'; ctx.font = `800 45px ${LETRA}`;
  ctx.fillText('Vês fumo? Liga 112 (ou 117)', pad + 38, y + 42);
  const a = document.createElement('a');
  a.download = 'o-que-fazer-posto-de-vigia.png';
  a.href = c.toDataURL('image/png');
  a.click();
  s.registarCartao('guardado');
  estado.value = 'Imagem do cartão guardada.';
}
// o título dos cartazes: amarelo, contorno grosso a tinta e sombra dura verde-água
function letreiro(ctx, t, x, y, letra) {
  ctx.font = letra; ctx.lineJoin = 'round'; ctx.lineWidth = 17;
  ctx.strokeStyle = ctx.fillStyle = '#3F877F'; ctx.strokeText(t, x + 8, y + 11); ctx.fillText(t, x + 8, y + 11);
  ctx.strokeStyle = '#231C18'; ctx.strokeText(t, x, y);
  ctx.fillStyle = '#F8CD48'; ctx.fillText(t, x, y);
}
function imprimir() { s.registarCartao('impresso'); print(); }
</script>

<template>
  <div class="vista-cartao">
    <RouterLink class="voltar" :to="{ name: 'mapa' }"><ArrowLeft aria-hidden="true" /> Voltar ao mapa</RouterLink>
    <div class="cabecalho-vista">
      <div>
        <h2>O teu cartão</h2>
        <p class="lead">Tudo o que aprendeste, numa só página. Guarda-o ou partilha-o com quem vai contigo ao parque.</p>
      </div>
    </div>

    <article class="cartao papel" aria-labelledby="cartao-titulo">
      <header>
        <p class="cartao-marca">Posto de Vigia · Parque Natural da Serra da Estrela</p>
        <h3 id="cartao-titulo" class="letreiro">O que fazer</h3>
        <p class="sub">para evitar incêndios florestais</p>
      </header>
      <ol>
        <li v-for="l in linhas" :key="l.id" :class="{ fechada: !l.aberta }">
          <h4>{{ l.nome }}</h4>
          <p v-if="l.aberta">{{ l.dica }}</p>
          <p v-else class="por-descobrir"><Lock aria-hidden="true" /> Conclui esta zona para desbloquear o conselho.</p>
        </li>
      </ol>
      <p class="sos"><Phone aria-hidden="true" /> <span>Vês fumo? Liga <strong>112</strong> (ou 117) e diz exatamente onde estás.</span></p>
      <footer>
        <p>{{ s.nivelAtual.nome }} · {{ s.pontosVigilancia }} pontos de Vigilância</p>
        <ul class="insignias">
          <li v-for="i in INSIGNIAS" :key="i.id" :title="i.nome"><InsigniaArte :id="i.id" :ganha="s.insignias.includes(i.id)" /></li>
        </ul>
      </footer>
    </article>

    <div class="acoes">
      <button type="button" class="botao primario" :disabled="!abertas.length" @click="partilhar"><Share2 aria-hidden="true" /> Partilhar</button>
      <button type="button" class="botao secundario" :disabled="!abertas.length" @click="guardar"><Download aria-hidden="true" /> Guardar imagem</button>
      <button type="button" class="botao secundario" @click="imprimir"><Printer aria-hidden="true" /> Imprimir</button>
    </div>
    <p class="estado" role="status"><span v-if="estado" class="bilhete bem">{{ estado }}</span></p>
  </div>
</template>

<style scoped>
.vista-cartao { max-width: 760px; margin: 0 auto; }
.cartao { --moldura: var(--moldura-c); padding: 28px 34px 26px; }
.cartao-marca { font-weight: 600; color: var(--tinta-2); }
.cartao h3 { font-size: clamp(2.5rem, 1.6rem + 4vw, 3.75rem); line-height: 1.05; margin: 8px 0 8px; padding-left: .06em; }
.sub { font-size: 1.3125rem; font-weight: 600; }
ol { list-style: none; padding: 0; margin: 16px 0 0; counter-reset: dica; }
li { counter-increment: dica; }
ol li { display: grid; grid-template-columns: 38px 1fr; column-gap: 15px; padding: 20px 0 12px; background: var(--tracejado) left top / 144px 8px repeat-x; }
/* o número na bola amarela; a lápis enquanto a zona está por concluir */
ol li::before { content: counter(dica); grid-row: span 2; width: 36px; height: 36px; border: 2.7px solid var(--traco); border-radius: 52% 48% 46% 54% / 49% 54% 46% 51%; display: grid; place-items: center; background: var(--giesta); font: 400 1.125rem/1 var(--titulo); }
li.fechada::before { border-color: var(--lapis); background: none; color: var(--tinta-2); }
h4 { font: 400 1.4375rem/1.2 var(--titulo); padding-top: 3px; }
li.fechada h4 { color: var(--tinta-2); }
ol li p { grid-column: 2; font-size: 1.125rem; line-height: 1.45; margin-top: 2px; }
.por-descobrir { display: inline-flex; align-items: center; gap: 8px; color: var(--tinta-2); }
.sos { position: relative; isolation: isolate; display: flex; align-items: center; gap: 12px; margin: 14px 0 0; padding: 14px 20px 17px; font-size: 1.1875rem; font-weight: 600; line-height: 1.4; color: #FFFBF1; }
.sos::after { content: ""; position: absolute; inset: 0; z-index: -1; border: 1px solid transparent; border-radius: 9px; background: var(--telha-2); border-image: var(--moldura-etiqueta) 24 / 24px / 6px stretch; }
.sos strong { font: 400 1.4375rem/1 var(--titulo); }
.sos svg { flex: none; width: 1.5em; height: 1.5em; }
footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-top: 20px; font-weight: 700; }
.insignias { list-style: none; display: flex; gap: 10px; padding: 0; margin: 0; }
.insignias li { width: 48px; }
.acoes { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-top: 26px; }
.estado { margin-top: 14px; min-height: 3.4rem; }
.estado .bilhete { display: inline-block; font-weight: 700; }
@media (max-width: 560px) {
  .cartao { padding: 22px 18px 22px; }
  ol li { column-gap: 12px; }
  .sos { padding: 12px 16px 15px; }
}

/* no papel verdadeiro não se imprime papel: fundo branco, sem grão nem sombra */
@media print {
  .voltar, .cabecalho-vista, .acoes, .estado { display: none; }
  .vista-cartao { max-width: none; }
  .cartao { padding: 0; }
  .cartao::before, .cartao::after { display: none; }
  ol li, .sos, footer { break-inside: avoid; }
  .cartao, .cartao * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
</style>

<style>
/* ao imprimir o cartão, só o cartão */
@media print {
  #historia, .saltar, .indicador-scroll, .janelas, .instrumentos, .rodape { display: none !important; }
  html, body, #posto { background: #fff !important; min-height: 0 !important; }
  #posto { padding: 0 !important; }
  #posto > * { margin-bottom: 0 !important; }
}
</style>
