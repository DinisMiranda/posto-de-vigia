<script setup>
/* Cartão "O que fazer": o resumo prático de cada zona concluída, para guardar ou partilhar. */
import { computed, ref } from 'vue';
import { ArrowLeft, Share2, Download, Printer, Phone, Lock } from 'lucide-vue-next';
import { useVigiaStore } from '../stores/vigia.js';
import { ZONAS, INSIGNIAS } from '../logica/regras.js';
import InsigniaArte from '../components/InsigniaArte.vue';
import TelaImpressa from '../desenho/TelaImpressa.vue';
import { pintarPosto } from '../desenho/gravura.js';
import { grao } from '../desenho/texturas.js';

// a gravura numa folha A4: 188 x 62 mm, em píxeis de CSS (ver @media print)
const PAPEL = [710, 234];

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
  const LETRA = '"National Park", "Avenir Next", "Trebuchet MS", sans-serif', letra = (peso, corpo) => { ctx.font = `${peso} ${corpo}px ${LETRA}`; };
  await Promise.all([500, 600, 700, 800].map(p => document.fonts?.load(`${p} 40px ${LETRA}`))).catch(() => {});
  const W = 1080, borda = 40, pad = 88, xTexto = pad + 78, largo = W - 2 * borda, gravura = 560, faixa = 272;
  const c = document.createElement('canvas'), ctx = c.getContext('2d');
  letra(500, 34);
  const blocos = abertas.value.map(l => ({ numero: linhas.value.indexOf(l) + 1, nome: l.nome, linhas: quebrar(ctx, l.dica, W - pad - xTexto) }));
  const lista = borda + gravura + faixa + 96, H = lista + blocos.reduce((a, b) => a + 92 + b.linhas.length * 46, 0) + 156;
  c.width = W; c.height = H;
  const escrever = (t, x, y, peso, corpo, cor) => { letra(peso, corpo); ctx.fillStyle = cor; ctx.fillText(t, x, y); };

  // o papel, a gravura e a faixa do título
  ctx.fillStyle = '#F3E8CB'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(borda, borda, largo, gravura); ctx.clip(); ctx.translate(borda, borda); pintarPosto(ctx, largo, gravura); ctx.restore();
  let y = borda + gravura;
  ctx.fillStyle = '#234E4C'; ctx.fillRect(borda, y, largo, faixa);
  escrever('Posto de Vigia · Parque Natural da Serra da Estrela', pad, y + 62, 600, 29, '#D5DCBB');
  letra(800, 100); const corpo = Math.min(136, 100 * (W - 2 * pad) / ctx.measureText('O QUE FAZER').width);
  escrever('O QUE FAZER', pad - corpo * 0.05, y + 182, 800, corpo, '#F7ECD0');
  escrever('para evitar incêndios florestais', pad, y + 236, 600, 37, '#F2C230');

  y = lista;
  for (const b of blocos) {
    ctx.fillStyle = '#F2C230'; ctx.beginPath(); ctx.arc(pad + 27, y - 13, 28, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center'; escrever(String(b.numero), pad + 27, y - 2, 800, 31, '#122F37'); ctx.textAlign = 'left';
    escrever(b.nome, xTexto, y, 800, 41, '#122F37');
    b.linhas.forEach((l, k) => escrever(l, xTexto, y + 51 + k * 46, 500, 34, '#122F37'));
    y += 92 + b.linhas.length * 46;
  }
  ctx.fillStyle = '#9E3429'; ctx.fillRect(borda, y - 20, largo, 136);
  escrever('Vês fumo? Liga 112 (ou 117)', pad, y + 65, 800, 50, '#F7ECD0');
  const tinta = await grao();
  if (tinta) { ctx.fillStyle = ctx.createPattern(tinta, 'repeat'); ctx.fillRect(0, 0, W, H); }

  const a = document.createElement('a');
  a.download = 'o-que-fazer-posto-de-vigia.png';
  a.href = c.toDataURL('image/png');
  a.click();
  s.registarCartao('guardado');
  estado.value = 'Imagem do cartão guardada.';
}
function imprimir() { s.registarCartao('impresso'); print(); }
</script>

<template>
  <div class="vista-cartao">
    <RouterLink class="voltar" :to="{ name: 'mapa' }"><ArrowLeft aria-hidden="true" /> Voltar ao mapa</RouterLink>
    <div class="cabecalho-vista tabuleta">
      <div>
        <h2>O teu cartão</h2>
        <p class="lead">Tudo o que aprendeste, numa só página. Guarda-o ou partilha-o com quem vai contigo ao parque.</p>
      </div>
    </div>

    <article class="cartao papel" aria-labelledby="cartao-titulo">
      <header>
        <TelaImpressa class="gravura" :pintar="pintarPosto" :papel="PAPEL" />
        <div class="faixa">
          <p class="cartao-marca">Posto de Vigia · Parque Natural da Serra da Estrela</p>
          <h3 id="cartao-titulo">O que fazer</h3>
          <p class="sub">para evitar incêndios florestais</p>
        </div>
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
          <li v-for="i in INSIGNIAS" :key="i.id" :title="i.nome"><InsigniaArte :id="i.id" sobre="papel" :ganha="s.insignias.includes(i.id)" /></li>
        </ul>
      </footer>
    </article>

    <div class="acoes">
      <button type="button" class="botao primario" :disabled="!abertas.length" @click="partilhar"><Share2 aria-hidden="true" /> Partilhar</button>
      <button type="button" class="botao" :disabled="!abertas.length" @click="guardar"><Download aria-hidden="true" /> Guardar imagem</button>
      <button type="button" class="botao" @click="imprimir"><Printer aria-hidden="true" /> Imprimir</button>
    </div>
    <p class="estado" role="status"><span v-if="estado" class="bilhete bem">{{ estado }}</span></p>
  </div>
</template>

<style scoped>
.vista-cartao { max-width: 780px; margin: 0 auto; }
/* um cartaz: a gravura em cima, a faixa com o título e, por baixo, o que há a fazer */
.cartao { --cai: 7px; padding: 16px 16px 26px; }
header { position: relative; }
header::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: var(--grao-tinta, none) 0 0 / 384px; }
.gravura { width: 100%; height: clamp(196px, 46vw, 372px); }
.faixa { padding: 20px 28px 26px; background: var(--verde); color: var(--creme); }
.cartao-marca { font-weight: 600; line-height: 1.35; color: #D5DCBB; }
.cartao h3 { margin: 4px 0 2px -.04em; font-size: clamp(2.6rem, 1.2rem + 6.2vw, 5rem); line-height: 1.05; text-transform: uppercase; }
.sub { font-size: 1.375rem; font-weight: 600; line-height: 1.3; color: var(--giesta); }
ol { list-style: none; padding: 0 28px; margin: 12px 0 0; counter-reset: dica; }
ol li { counter-increment: dica; display: grid; grid-template-columns: 40px 1fr; column-gap: 16px; padding: 18px 0 19px; }
ol li:not(:last-child) { box-shadow: inset 0 -2px 0 var(--folha-2); }
/* o número na bola amarela; sem tinta enquanto a zona está por concluir */
ol li::before { content: counter(dica); grid-row: span 2; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--giesta); font-weight: 800; font-size: 1.25rem; line-height: 1; }
li.fechada::before { background: var(--folha-2); color: var(--tinta-2); }
h4 { font-size: 1.4375rem; line-height: 1.2; padding-top: 5px; }
li.fechada h4 { color: var(--tinta-2); }
ol li p { grid-column: 2; font-size: 1.125rem; line-height: 1.45; margin-top: 3px; text-wrap: pretty; }
.por-descobrir { display: inline-flex; align-items: center; gap: 8px; color: var(--tinta-2); }
.sos { display: flex; align-items: center; gap: 13px; margin: 8px 0 0; padding: 17px 28px 19px; font-size: 1.25rem; font-weight: 600; line-height: 1.4; color: var(--creme); background: var(--grao-tinta, none) 0 0 / 384px, var(--telha-S); }
.sos strong { font-weight: 800; font-size: 1.5rem; line-height: 1; }
.sos svg { flex: none; width: 1.5em; height: 1.5em; }
footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-top: 20px; padding: 0 28px; font-weight: 700; }
.insignias { list-style: none; display: flex; gap: 10px; padding: 0; margin: 0; }
.insignias li { width: 50px; }
.acoes { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-top: 28px; }
.estado { margin-top: 14px; min-height: 3.4rem; }
.estado .bilhete { display: inline-block; font-weight: 700; }
@media (max-width: 560px) {
  .cartao { padding: 10px 10px 20px; }
  .faixa { padding: 15px 16px 19px; }
  .sub { font-size: 1.1875rem; }
  ol, footer { padding-inline: 14px; }
  ol li { column-gap: 13px; }
  .sos { padding: 14px 16px 16px; font-size: 1.125rem; }
}

/* no papel verdadeiro não se imprime papel: fundo branco, sem sombra */
@media print {
  .voltar, .cabecalho-vista, .acoes, .estado { display: none; }
  .vista-cartao { max-width: none; }
  .cartao { padding: 0; }
  .cartao::before, .cartao::after { display: none; }
  /* tudo numa folha A4: em pontos, para não depender do tamanho da letra do ecrã */
  .gravura { height: 6.2cm; }
  .faixa { padding: 10pt 18pt 13pt; }
  .cartao h3 { font-size: 40pt; }
  .sub { font-size: 15pt; }
  ol { margin-top: 4pt; padding: 0 18pt; }
  ol li { padding: 9pt 0 10pt; }
  h4 { font-size: 15pt; }
  ol li p { font-size: 12pt; line-height: 1.4; }
  .sos { margin-top: 4pt; padding: 10pt 18pt 11pt; font-size: 14pt; }
  footer { margin-top: 11pt; padding: 0 18pt; }
  ol li, .sos, footer { break-inside: avoid; }
  .cartao, .cartao * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
</style>

<style>
/* ao imprimir o cartão, só o cartão */
@media print {
  @page { size: A4; margin: 11mm; }
  #historia, .saltar, .indicador-scroll, .janelas, .instrumentos, .rodape { display: none !important; }
  html, body, #posto { background: #fff !important; min-height: 0 !important; }
  #posto { padding: 0 !important; }
  #posto > * { margin-bottom: 0 !important; }
}
</style>
