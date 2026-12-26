/* A abertura: um dia inteiro no posto de vigia, desenhado à mão e folheado pelo scroll.
   O cenário são planos já pintados (planos.js) que a câmara desloca e funde entre três luzes; por
   cima mexem-se os bonecos. O traço ferve com o scroll, como num folioscópio: parado o scroll, o
   desenho assenta. Fumo, chamas, manga e cauda andam a 8 imagens por segundo e param também,
   passados uns segundos. Medidas do mundo: 1440 x 900. */
import { elipse, curva, aleatorio } from '../desenho/tinta.js';
import { azulejoCera, largarCera } from '../desenho/pincel.js';
import { imprimir, aquecer, VERSOES } from './caderno.js';
import { PALETAS, paletaEm } from './paleta.js';
import { plano, boneco, gaveta } from './planos.js';
import { enquadrar, limitar, entre, suave, TORRE_X, CHAO } from './camara.js';
import { longe, vale, valeFrente, colina, pinheiroGrande, frente, naEstrada, CLAREIRA, FOGUEIRA, COPAS_DO_FOGO } from './serra.js';
import { NOMES_CEU, pintarCeu, nuvem, sol, lua, estrela } from './ceu.js';
import { TORRE, torre, torreTras, torreFrente, torreCima } from './torre.js';
import { POSES } from './vigia.js';
import { colunaDeFumo, fioDeFumo, chamas, fogueira, claraoAtras, claraoCopas } from './fogo.js';
import { manga, risco, folha } from './vento.js';
import { carro, gente, rebanho } from './vida.js';
import { caixa, copa } from './formas.js';
import { CAO } from './cao.js';

const IMAGEM = 125;             // cada imagem do desenho animado dura 125 ms
const ASSENTA = 5000;           // ao fim deste tempo sem scroll, tudo pára
const [ESQ, DIR] = [-700, 2150];// até onde vai o cenário
const PAREDE = '#EBD0A0';       // a cor em que a abertura acaba e a parede do posto começa
const degraus = (v, n) => Math.round(v * n) / n;

/* ---------- o guião: o que muda com o progresso (0 a 1) ---------- */
const luzEm = p => suave(0.29, 0.42, p) + suave(0.505, 0.61, p);                              // 0 dia, 1 tarde, 2 noite
const ceuEm = p => suave(0.29, 0.42, p) + suave(0.5, 0.57, p) + suave(0.585, 0.665, p);       // dia, tarde, poente, noite
const guiao = (lista, p) => lista.findLast(([de]) => p >= de)[1];
const poseVigia = p => guiao([[0, 'cafe'], [0.115, 'binoculos'], [0.365, 'calor'], [0.578, 'alerta'], [0.66, 'radio'], [0.832, 'convite']], p);
const poseCao = p => guiao([[0, 'dorme'], [0.365, 'arfa'], [0.578, 'alerta']], p);
// de manhã varre o horizonte, três vezes para lá e para cá
const viraVigia = p => (poseVigia(p) === 'binoculos' ? degraus(-Math.cos((p - 0.115) / 0.25 * Math.PI * 3), 3) + 0 : 0);
const ventoEm = p => degraus(0.12 + 0.88 * suave(0.26, 0.42, p), 8);
// o sol: [progresso, x no ecrã, altura acima do horizonte]; nasce à esquerda e põe-se à direita
const SOL = {
  deitado: [[0, 0.2, 0.14], [0.06, 0.23, 0.36], [0.15, 0.33, 0.72], [0.25, 0.455, 0.93], [0.35, 0.74, 0.9], [0.42, 0.885, 0.62], [0.47, 0.915, 0.38], [0.53, 0.93, 0.08], [0.58, 0.94, -0.3]],
  aoAlto: [[0, 0.1, 0.4], [0.1, 0.17, 0.44], [0.25, 0.2, 0.48], [0.34, 0.5, 1.12], [0.4, 0.93, 0.72], [0.46, 0.935, 0.5], [0.52, 0.94, 0.16], [0.58, 0.95, -0.4]],
};
const ZOOM = [1.6, 2.3, 3.3, 4.7, 6.7];
const sorte = aleatorio(17);
const ESTRELAS = Array.from({ length: 34 }, (_, i) => ({ x: sorte(), y: sorte() ** 1.2 * 0.5, grande: i < 9, r: Math.round(i < 9 ? 11 + sorte() * 9 : 16 + sorte() * 16), de: 0.35 + sorte() * 0.6 }));
const FOLHAS = Array.from({ length: 8 }, (_, i) => ({ f: i * 0.13, y: 0.2 + ((i * 37) % 60) / 100, v: 26 + (i * 7) % 13, cor: ['giesta2', 'tronco', 'pinho', 'manga2'][i % 4], g: i * 47 }));

/* ---------- os desenhos, gravados uma vez cada ---------- */
const guardar = gaveta();
const naJanela = (e, pose, parte, o) => {
  const f = () => e.em(0, TORRE.peitoril, { escala: 0.64 }, () => POSES[pose][parte](e, o));
  if (parte === 'tras') e.recortar(caixa(TORRE.vao[0], TORRE.vao[1], TORRE.vao[2], TORRE.peitoril + 4, 0), f); else f();
};
const D = {
  vigia: (pose, vira, parte) => guardar(`${pose}${vira}${parte}`, e => naJanela(e, pose, parte, { vira })),
  cao: (pose, passo) => guardar(`cao ${pose}${passo}`, e => CAO[pose](e, { passo })),
  manga: (forca, passo) => guardar(`manga${forca}/${passo}`, e => manga(e, forca, passo)),
  fogueira: (f, v) => guardar(`fogueira${f}/${v}`, e => fogueira(e, f, v)),
  chamas: (f, v) => guardar(`chamas${f}/${v}`, e => chamas(e, f, v)),
  fio: v => guardar(`fio${v}`, e => fioDeFumo(e, 78, v)),
  risco: (i, z) => guardar(`risco${i}`, e => risco(e, z)),
  folha: cor => guardar(`folha ${cor}`, e => folha(e, cor)),
  estrela: r => guardar(`estrela${r}`, e => estrela(e, r)),
  // de perto a torre volta a ser desenhada em vetor, com o traço do tamanho certo
  perto: i => guardar(`perto${i}`, e => torre(e, { meio: () => naJanela(e, 'convite', 'tras'), frente: () => naJanela(e, 'convite', 'frente') }, ZOOM[i] > 2.8), { semente: 15, escala: ZOOM[i] }),
  halo: () => guardar('halo', e => { e.cera(elipse(0, 0, 330, 236), 'luaHalo', 0.34, { angulo: 26 }); e.cera(elipse(0, 10, 230, 160), 'luaHalo', 0.5, { angulo: 26 }); }),
  claraoAtras: () => guardar('claraoAtras', e => e.em(FOGUEIRA.x, FOGUEIRA.y, {}, () => claraoAtras(e))),
  claraoCopas: () => guardar('claraoCopas', e => claraoCopas(e, COPAS_DO_FOGO.map(([x, y, especie, v, h, z]) => copa(x, y, { especie, v, h, z })))),
};
for (const [nome, f] of Object.entries({ sol, lua, carro, gente, rebanho })) D[nome] = () => guardar(nome, e => f(e));

export function iniciarCena({ canvas, historia, relogio, humidade, titulo, hud, entradas, aoEntrar, aoProgredir }) {
  const ctx = canvas.getContext('2d', { alpha: false }), palco = canvas.parentElement;
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches, versoes = reduzir ? 1 : VERSOES;
  const letreiro = { largura: 1, topo: 0, marca: 120 };
  let W = 0, H = 0, d = 1, dpr = 0, cam = null, ceus = {}, fila = [], pronto = false;

  /* ---------- o cenário ---------- */
  const T = [TORRE_X, CHAO], naTorre = f => e => e.em(...T, {}, () => f(e));
  const planos = {
    // a serra continua por trás do vale, que na aproximação desce mais depressa do que ela
    longe: plano({ k: 0.2, semente: 11, caixa: [ESQ, 300, DIR, 760], desenhar: longe }),
    vale: plano({ k: 0.55, solto: true, semente: 12, caixa: [ESQ, 440, DIR, 830], desenhar: vale }),
    valeFrente: plano({ k: 0.6, solto: true, semente: 13, caixa: [ESQ, 520, 900, 700], desenhar: valeFrente }),
    colina: plano({ k: 1, semente: 14, caixa: [ESQ, 660, DIR, 1560], desenhar: e => colina(e, { torre: TORRE_X }) }),
    tras: plano({ k: 1, semente: 15, caixa: [TORRE_X - 184, CHAO - 715, TORRE_X + 184, CHAO + 14], desenhar: naTorre(torreTras) }),
    meio: plano({ k: 1, semente: 16, caixa: [TORRE_X - 146, CHAO - 512, TORRE_X + 146, CHAO - 328], desenhar: naTorre(torreFrente) }),
    cima: plano({ k: 1, semente: 17, caixa: [TORRE_X - 238, CHAO - 652, TORRE_X + 238, CHAO - 250], desenhar: naTorre(torreCima) }),
    pinheiro: plano({ k: 1.06, semente: 18, caixa: [1260, 410, 1610, 832], desenhar: e => pinheiroGrande(e, 1432, 814) }),
    canto: plano({ k: 1.25, semente: 19, caixa: [-150, 720, 320, 950], desenhar: e => frente(e, { canto: 'esq' }) }),
    cantoDir: plano({ k: 1.25, semente: 20, caixa: [1290, 810, 1560, 950], desenhar: e => frente(e, { canto: 'dir' }) }),
  };
  const nuvens = [0.74, 1, 0.8].map((z, v) => plano({ k: 0.1, semente: 21 + v, caixa: [-130, -90, 130, 36], desenhar: e => nuvem(e, v, z) }));
  const bonecos = {
    vigia: boneco([-150, -560, 150, -300]), bracos: boneco([-150, -480, 150, -300]), cao: boneco([-190, -215, 190, 30]), manga: boneco([-12, -30, 150, 100]),
    sol: boneco([-150, -150, 150, 150]), lua: boneco([-90, -90, 90, 90]), halo: boneco([-380, -260, 380, 260]), fumo: boneco([-140, -860, 640, 60]),
  };

  function redimensionar() {
    const w = canvas.clientWidth, h = canvas.clientHeight, r = window.devicePixelRatio || 1;
    if (!w || !h || (w === W && h === H && r === dpr)) return;
    W = w; H = h; dpr = r;
    letreiro.largura = titulo.offsetWidth || 1; letreiro.topo = titulo.offsetTop; letreiro.marca = parseFloat(getComputedStyle(titulo).getPropertyValue('--marca')) || 120;
    cam = enquadrar(W, H, { reduzir });
    // no máximo 4,2 milhões de píxeis no ecrã: com isto, o cenário todo cabe em cerca de 150 MB
    d = Math.min(dpr, 2, Math.sqrt(4.2e6 / (W * H)));
    const cor = Math.min(d, W < 700 ? 1.6 : 1), ferve = Math.min(d, W < 700 ? 1.6 : 1);
    for (const [nome, pl] of Object.entries(planos)) pl.medir(cam.s0, { cor, ferve, tinta: d < 1.4 && nome.startsWith('vale') ? d * 1.15 : d }, cam.vista(pl.k, pl.solto));
    for (const n of nuvens) n.medir(cam.s0, { cor, ferve, tinta: d }, [-999, -999, 999, 999]);
    for (const b of Object.values(bonecos)) b.largar();
    ceus = {};
    preparar();
  }

  /* ---------- preparar aos bocados ----------
     Primeiro o que se vê já, depois as outras luzes, por fim o traço a ferver. */
  let turno = 0;
  function preparar() {
    clearTimeout(turno);
    fila = []; pronto = false;
    const todos = [...Object.values(planos), ...nuvens], por = (luz, f, grava) => fila.push({ luz, f: () => { f(); return true; }, grava });
    const grava = (luz, f) => { for (let v = 0; v < versoes; v++) por(luz, () => aquecer(f(), v), true); };
    const pose = (luz, nome, vira = 0) => { grava(luz, () => D.vigia(nome, vira, 'tras')); grava(luz, () => D.vigia(nome, vira, 'frente')); };
    [['dia'], ['tarde', 'poente'], ['noite']].forEach((nomes, luz) => {
      for (const nome of nomes) { let g = null; fila.push({ luz, f: () => { const r = (g ??= pintarCeu(nome, W, H)).next(); if (r.done) ceus[nome] = r.value; return r.done; } }); }
      for (const pl of todos) por(luz, () => { pl.prepararTinta(0); pl.prepararCor(luz); });
      if (luz === 0) { for (const i of [0, 1]) grava(0, () => D.cao('dorme', i)); pose(0, 'cafe'); for (const v of [-3, -2, -1, 0, 1, 2, 3]) pose(0, 'binoculos', v / 3); }
      if (luz === 1) { pose(1, 'calor'); for (const i of [0, 1, 2, 3]) { grava(1, () => D.cao('arfa', i)); grava(1, () => D.manga(1, i)); } }
      if (luz === 2) {
        for (const nome of ['alerta', 'radio', 'convite']) pose(2, nome);
        for (const i of [0, 1, 2, 3]) grava(2, () => D.cao('alerta', i));
        por(2, () => colunaDeFumo(null, { g: 0 }), true);
        for (let v = 0; v < 3; v++) { for (let i = 1; i <= 4; i++) por(2, () => aquecer(D.fogueira(i / 4, v), v), true); for (let i = 1; i <= 10; i++) por(2, () => aquecer(D.chamas(i / 10, v), v), true); }
        ZOOM.forEach((_, i) => grava(2, () => D.perto(i)));
      }
    });
    if (!reduzir) for (const v of [1, 2]) for (const pl of todos) por(9, () => pl.prepararTinta(v), true);
    turno = setTimeout(trabalhar);
  }
  function trabalhar() {
    const t0 = performance.now(), l = luzEm(atual), querem = [Math.floor(l), Math.ceil(l)];
    const vez = () => { let i = fila.findIndex(x => !x.grava && querem.includes(x.luz)); if (i < 0) i = fila.findIndex(x => querem.includes(x.luz)); return i < 0 ? 0 : i; };
    do { const i = vez(); if (fila[i].f()) fila.splice(i, 1); } while (fila.length && performance.now() - t0 < (pronto ? 6 : 14));
    if (!pronto && !fila.some(x => !x.grava && querem.includes(x.luz))) {
      pronto = true;
      canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); canvas.classList.add('pronta');
      sujo = true; acordar();
    }
    if (fila.length) turno = setTimeout(trabalhar, pronto ? 22 : 0); else { largarCera(); if (atual !== 0) { sujo = true; acordar(); } }
  }

  /* ---------- céu ---------- */
  function desenharCeu(p) {
    const q = ceuEm(p), i = Math.min(2, Math.floor(q)), t = q - i, a = ceus[NOMES_CEU[i]] ?? Object.values(ceus)[0], b = ceus[NOMES_CEU[i + 1]];
    if (a) ctx.drawImage(a, 0, 0, W, H); else { ctx.fillStyle = '#8CC6DE'; ctx.fillRect(0, 0, W, H); }
    if (b && t > 0.001) { ctx.globalAlpha = t; ctx.drawImage(b, 0, 0, W, H); ctx.globalAlpha = 1; }
  }
  const arcos = Object.fromEntries(Object.entries(SOL).map(([k, l]) => [k, { l, c: curva(l.map(([, x, y]) => [x, y]), { por: 8 }) }]));
  function ondeSol(p) {
    const { l, c } = arcos[cam.retrato ? 'aoAlto' : 'deitado'], i = Math.max(1, l.findIndex(([q]) => q > p));
    const u = (i - 1 + limitar((p - l[i - 1][0]) / (l[i][0] - l[i - 1][0]), 0, 1)) * 8, k = Math.min(c.length - 2, Math.floor(u)), f = u - k;
    return [entre(c[k][0], c[k + 1][0], f), entre(c[k][1], c[k + 1][1], f)];
  }
  // imprime um desenho num sítio do ecrã; `s` pode levar o x virado
  function carimbar(e, x, y, s, paleta, v = 0, virar = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * virar, s); imprimir(ctx, e, { paleta, versao: v, grao: s }); ctx.restore();
  }
  function astros(p, c, v) {
    const [, ty, s] = cam.transformar(c, 0.2), horizonte = ty + 500 * s, noite = suave(0.56, 0.68, p), u = cam.s0;
    if (noite > 0.3) for (const e of ESTRELAS) {
      const x = e.x * W, y = 20 + e.y * horizonte * 1.5;
      if (noite < e.de || y > horizonte || (x < letreiro.marca + 60 && y < 90)) continue; // atrás da marca não há estrelas
      if (e.grande) carimbar(D.estrela(e.r), x, y, Math.min(1, (noite - e.de) / 0.05 + 0.5) * u, PALETAS.noite, v);
      else { ctx.fillStyle = PALETAS.noite.estrela; ctx.beginPath(); ctx.arc(x, y, e.r * 0.1 * u, 0, 7); ctx.fill(); }
    }
    if (p < 0.58) {
      const [x, y] = ondeSol(p), fase = p < 0.325 ? 0 : p < 0.375 ? 0.5 : 1;
      bonecos.sol.pintar(`${fase} ${v}`, u, d, g => imprimir(g, D.sol(), { paleta: paletaEm(fase), versao: v, grao: u }));
      bonecos.sol.por(ctx, [x * W, horizonte - y * (horizonte - 64 * u), u]);
    }
    const l = suave(0.6, 0.72, p);
    if (l > 0) {
      bonecos.lua.pintar(`${v}`, u, d, g => imprimir(g, D.lua(), { paleta: PALETAS.noite, versao: v, grao: u }));
      bonecos.lua.por(ctx, [W * (cam.retrato ? 0.14 : 0.135), entre(horizonte + 60, H * (cam.retrato ? 0.17 : 0.235), l), u]);
    }
  }
  // [x, y, quanto o vento as leva até ao fim]
  const ONDE_NUVENS = { deitado: [[566, 298, 56], [1306, 186, 90], [1190, 344, 70]], aoAlto: [[690, 55, 120], [1172, 92, 30], [1290, 330, 40]] };
  function desenharNuvens(p, c, luz, v) {
    nuvens.forEach((n, i) => {
      const [x, y, dx] = ONDE_NUVENS[cam.retrato ? 'aoAlto' : 'deitado'][i], [tx, ty, s] = cam.transformar(c, n.k), onde = [tx + (x + dx * p) * s, ty + y * s, s];
      n.cor(ctx, luz, onde); n.tinta(ctx, v, onde);
    });
  }

  /* ---------- fogo, fumo e vento ---------- */
  function desenharFogo(p, [tx, ty, s], passo, luz) {
    const g = degraus(suave(0.572, 0.8, p) ** 0.8, 50), f = degraus(suave(0.6, 0.79, p), 10), a = degraus(suave(0.566, 0.6, p), 4), L = degraus(luz, 12), v = passo % 3;
    bonecos.fumo.pintar(`${g} ${f} ${a} ${passo} ${L}`, cam.s0, Math.min(d, 1.5), x => {
      const paleta = paletaEm(L);
      if (g > 0.03) colunaDeFumo(x, { g, passo, fogo: f, paleta, base: cam.s0, pe: 112 * suave(0, 0.7, f) });
      else imprimir(x, D.fio(passo % 4), { paleta });
      if (a > 0) imprimir(x, f < 0.1 ? D.fogueira(a, v) : D.chamas(f, v), { paleta, versao: v, grao: cam.s0 });
    });
    bonecos.fumo.por(ctx, [tx + FOGUEIRA.x * s, ty + (FOGUEIRA.y - 4) * s, s]);
  }
  function riscosDoVento(passo, luz) {
    const u = cam.s0, L = W + 600 * u;
    [[0.28, 0.3, 1], [0.82, 0.18, 0.8], [0.02, 0.56, 0.7]].forEach(([f, y, z], i) => carimbar(D.risco(i, z), (f * L + passo * 30 * u) % L - 400 * u, y * H, u, paletaEm(luz)));
  }
  function folhasNoAr(passo, luz) {
    const u = cam.s0, L = W + 120 * u;
    for (const q of FOLHAS) {
      ctx.save(); ctx.translate((q.f * L + passo * q.v * u) % L - 60 * u, q.y * H + Math.sin(passo * 0.5 + q.g) * 18 * u); ctx.rotate((passo * 38 + q.g) * Math.PI / 180); ctx.scale(u, u);
      imprimir(ctx, D.folha(q.cor), { paleta: paletaEm(luz) }); ctx.restore();
    }
  }

  /* ---------- a torre ---------- */
  // à noite a cabine acesa clareia o céu atrás dela, a lápis de cera
  function desenharHalo(c, [x, y, s], luz) {
    const forca = limitar((luz - 1.5) * 4, 0, 1) * (1 - suave(1.2, 1.9, c.z));
    if (forca <= 0) return;
    bonecos.halo.pintar('1', cam.s0, d * 0.6, g => imprimir(g, D.halo(), { paleta: PALETAS.noite, grao: cam.s0 }));
    ctx.globalAlpha = forca; bonecos.halo.por(ctx, [x, y - 420 * s, s]); ctx.globalAlpha = 1;
  }
  function porVigia(p, onde, luz, v, parte) {
    const pose = poseVigia(p), vira = viraVigia(p), L = degraus(luz, 24), b = parte === 'tras' ? bonecos.vigia : bonecos.bracos;
    b.pintar(`${pose} ${vira} ${L} ${v}`, cam.s0, d, x => imprimir(x, D.vigia(pose, vira, parte), { paleta: paletaEm(L), versao: v }));
    b.por(ctx, onde);
  }
  function desenharTorre(p, c, onde, por, luz, v, passo) {
    if (c.z >= 1.35) {
      const z = onde[2] / cam.s0; let i = 0;
      while (i < ZOOM.length - 1 && z > Math.sqrt(ZOOM[i] * ZOOM[i + 1])) i++;
      carimbar(D.perto(i), onde[0], onde[1], onde[2] / ZOOM[i], PALETAS.noite, v);
      return;
    }
    por('tras'); porVigia(p, onde, luz, v, 'tras');
    por('meio'); porVigia(p, onde, luz, v, 'frente');
    por('cima');
    const forca = ventoEm(p), L = degraus(luz, 12), n = forca > 0.5 ? passo % 4 : 0;
    bonecos.manga.pintar(`${forca} ${n} ${L} ${v}`, cam.s0, d, x => imprimir(x, D.manga(forca, n), { paleta: paletaEm(L), versao: v }));
    bonecos.manga.por(ctx, [onde[0] + TORRE.pega[0] * onde[2], onde[1] + TORRE.pega[1] * onde[2], onde[2]]);
  }
  function desenharCao(p, [x, y, s], luz, v, passo) {
    const pose = poseCao(p), n = pose === 'dorme' ? Math.floor(passo / 8) % 2 : passo % 4, L = degraus(luz, 12), [dx, dy] = cam.retrato ? [-170, 58] : [-268, 38];
    bonecos.cao.pintar(`${pose} ${n} ${L} ${v}`, cam.s0, d, g => imprimir(g, D.cao(pose, n), { paleta: paletaEm(L), versao: v }));
    bonecos.cao.por(ctx, [x + dx * s, y + dy * s, s * 0.86]);
  }

  /* ---------- a imagem ---------- */
  // à escala certa, as folhas assentam em píxeis inteiros e o traço fica nítido
  const arredondar = ([x, y, s]) => (Math.abs(s - cam.s0) < 1e-6 ? [Math.round(x * d) / d, Math.round(y * d) / d, s] : [x, y, s]);
  function desenhar(p, v, passo) {
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (p > 0.993) { ctx.fillStyle = PAREDE; ctx.fillRect(0, 0, W, H); if (!fila.length) largarCera(); return; }
    const c = cam.camara(p), luz = luzEm(p), venta = p > 0.36 && p < 0.57 && !reduzir;
    const em = nome => arredondar(cam.transformar(c, planos[nome].k, planos[nome].solto));
    const por = (nome, entreFolhas) => { const t = em(nome); planos[nome].cor(ctx, luz, t); entreFolhas?.(t); planos[nome].tinta(ctx, v, t); return t; };
    // o clarão entra por baixo da tinta, como se fosse mais uma cor
    const aceso = suave(0.61, 0.76, p), clarao = e => ([x, y, s]) => { if (aceso < 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = aceso; imprimir(ctx, e, { paleta: PALETAS.noite, modo: 'cor', grao: s }); ctx.restore(); };
    const chao = em('colina'), onde = [chao[0] + TORRE_X * chao[2], chao[1] + CHAO * chao[2], chao[2]];

    // quando a cabine já tapa tudo, o que está atrás não se desenha
    const aberto = c.z < 4.6 || cam.retrato;
    if (aberto) {
      desenharCeu(p);
      astros(p, c, v);
      desenharNuvens(p, c, luz, v);
      desenharHalo(c, onde, luz);
      por('longe');
      const paleta = paletaEm(luz), [, topo, z] = em('vale');
      // se a folha do vale acabar antes do ecrã, a cor continua por aí abaixo
      if (topo + 820 * z < H) { ctx.fillStyle = paleta.monte; ctx.fillRect(0, topo + 820 * z, W, H); }
      const [x, y, s] = por('vale', clarao(D.claraoAtras()));
      if (p < 0.56) { const q = naEstrada(limitar(0.2 + p * 1.5, 0, 0.999)); carimbar(D.carro(), x + q.x * s, y + q.y * s, q.z * s, paleta, v, q.para); }
      if (p < 0.375) carimbar(D.rebanho(), x + (cam.retrato ? 424 : 592) * s, y + (cam.retrato ? 678 : 694) * s, s, paleta, v);
      else if (p < 0.548) carimbar(D.gente(), x + CLAREIRA.x * s, y + CLAREIRA.y * s, s, paleta, v);
      if (p > 0.45) desenharFogo(p, [x, y, s], passo, luz);
      por('valeFrente', clarao(D.claraoCopas()));
      if (venta) riscosDoVento(passo, luz);
      por('colina');
    }
    desenharTorre(p, c, onde, por, luz, v, passo);
    if (aberto) {
      desenharCao(p, onde, luz, v, passo); // o cão da serra: para o tirar, basta apagar esta linha
      if (c.z < 3) { por('pinheiro'); por('canto'); por('cantoDir'); }
      if (venta) folhasNoAr(passo, luz);
    }
    if (p > 0.95) entrar(p);
  }

  /* Entrar na cabine: a luz do candeeiro cobre o desenho a lápis de cera, primeiro só no cimo do
     grão do papel e depois toda, e clareia até à cor da parede do posto. */
  const ANEIS = [0.3, 0.45, 0.6, 0.75, 0.9, 1.05];
  function entrar(p) {
    const x = W * (cam.retrato ? 0.72 : 0.68), y = H * 0.36, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    for (const [cor, de, ate] of [['#FFE79A', 0.955, 0.977], [PAREDE, 0.968, 0.99]]) {
      const t = limitar((p - de) / (ate - de), 0, 1);
      if (t >= 1) { ctx.fillStyle = cor; ctx.fillRect(0, 0, W, H); }
      if (t <= 0 || t >= 1) continue;
      ANEIS.forEach((r, i) => {
        const pressao = degraus(limitar(t * 1.75 - i * 0.125, 0, 1.1), 7);
        if (pressao <= 0) return;
        ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, R * r, R * r * 0.9, 0, 0, 7); if (i) ctx.ellipse(x, y, R * ANEIS[i - 1], R * ANEIS[i - 1] * 0.9, 0, 0, 7); ctx.clip('evenodd');
        const q = ctx.createPattern(azulejoCera(cor, pressao), 'repeat'); q.setTransform(new DOMMatrix().rotate(-24).scale(1.5));
        ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); ctx.restore();
      });
    }
  }

  /* ---------- textos ---------- */
  function atualizarTextos(p) {
    const horas = [[0, 7], [0.3, 12.5], [0.55, 20.75], [0.72, 22.75], [1, 23.9]];
    let h = 7;
    for (let i = 1; i < horas.length; i++) if (p <= horas[i][0]) { h = entre(horas[i - 1][1], horas[i][1], (p - horas[i - 1][0]) / (horas[i][0] - horas[i - 1][0])); break; }
    const minutos = Math.round(h * 60 / 5) * 5, hora = `${String(Math.floor(minutos / 60) % 24).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
    if (relogio.textContent !== hora) relogio.textContent = hora;
    const nivel = Math.round(entre(54, 18, suave(0.05, 0.5, p)) + 6 * suave(0.75, 1, p)), hr = `${nivel}%`;
    if (humidade.textContent !== hr) humidade.textContent = hr;
    // o relógio e a gota do painel são desenhos: os ponteiros andam e a gota esvazia
    hud.style.setProperty('--minutos', minutos); hud.style.setProperty('--nivel', nivel / 60);
    // ao chegar perto da cabine, as peças do painel recolhem para cima
    const recolhe = reduzir ? +(p > 0.93) : suave(0.905, 0.945, p);
    hud.style.transform = recolhe ? `translateY(${-110 * recolhe}px)` : '';
    // o título encolhe para o canto e fica lá a fazer de marca
    const sai = reduzir ? +(p > 0.07) : suave(0.03, 0.1, p), z = Math.exp(Math.log(letreiro.marca / letreiro.largura) * sai);
    titulo.style.transform = sai ? `translateY(${(14 - letreiro.topo) * sai - 110 * recolhe}px) scale(${z})` : '';
    titulo.style.visibility = hud.style.visibility = recolhe > 0.99 ? 'hidden' : 'visible';
    for (const li of entradas) {
      const de = +li.dataset.de, ate = +li.dataset.ate;
      let falta = 1 - suave(de, de + 0.03, p), saiu = suave(ate - 0.024, ate, p);
      if (reduzir) { falta = +(falta > 0.5); saiu = +(saiu > 0.5); }
      li.style.setProperty('--falta', falta.toFixed(4)); li.style.setProperty('--saiu', saiu.toFixed(4));
      li.style.visibility = falta < 0.99 && saiu < 0.99 ? 'visible' : 'hidden';
    }
    // no escuro o relevo do papel nota-se mais, por isso pesa menos; na parede da cabine não há
    palco.style.setProperty('--grao-cena', ((1 - 0.42 * suave(0.54, 0.64, p) * (1 - suave(0.9, 0.95, p))) * (1 - suave(0.965, 0.99, p))).toFixed(3));
  }

  /* ---------- ciclo ---------- */
  let alvo = 0, atual = 0, ultimo = performance.now(), visivel = true, pedido = 0, espera = 0, dentro = false, ultimoProgresso = -1;
  let sujo = true, gesto = performance.now(), versao = 0, pFerve = 0, tFerve = 0, passo = 0;
  function progresso() {
    const r = historia.getBoundingClientRect();
    return limitar(-r.top / (r.height - innerHeight), 0, 1);
  }
  function quadro(t) {
    pedido = 0;
    const dt = limitar((t - ultimo) / 16.67, 0, 4); ultimo = t;
    alvo = progresso();
    if ((alvo > 0.96) !== dentro) { dentro = alvo > 0.96; aoEntrar?.(dentro); }
    if (alvo !== ultimoProgresso) { ultimoProgresso = alvo; aoProgredir?.(alvo); }
    const antes = atual;
    atual = reduzir ? alvo : entre(atual, alvo, 1 - Math.pow(0.86, dt));
    if (Math.abs(atual - alvo) < 0.0004) atual = alvo;
    const parado = atual === alvo;
    // o traço muda de versão a cada bocado de scroll, nunca mais de dez vezes por segundo
    if (!reduzir && !parado && Math.abs(atual - pFerve) > 0.018 && t - tFerve > 95) { versao = (versao + 1) % VERSOES; pFerve = atual; tFerve = t; }
    if (parado && versao && t - gesto > 180) { versao = 0; sujo = true; }
    // de manhã só o cão respira; a partir do vento da tarde mexem-se as outras coisas
    const vive = !reduzir && atual < 0.94 && t - gesto < ASSENTA, n = Math.floor(t / IMAGEM);
    const anda = vive && n !== passo && (atual > 0.27 || n % 8 === 0);
    if (anda) passo = n;
    if (visivel && pronto && (sujo || anda || atual !== antes)) { sujo = false; desenhar(atual, versao, passo); atualizarTextos(atual); }
    if (!visivel) return;
    if (!parado) acordar();
    else if (vive || versao) { clearTimeout(espera); espera = setTimeout(acordar, IMAGEM - t % IMAGEM + 1); }
  }
  function acordar() { if (!pedido) pedido = requestAnimationFrame(quadro); }
  const aoRolar = () => { gesto = performance.now(); acordar(); };
  // ao rodar o telemóvel a história muda de altura: fica-se na mesma hora do dia, e não à mesma distância do topo
  let redesenho = 0, largura = innerWidth, hora = null;
  const aoMedir = () => {
    if (innerWidth !== largura) { largura = innerWidth; hora ??= alvo; }
    clearTimeout(redesenho);
    redesenho = setTimeout(() => {
      if (hora > 0 && hora < 1) scrollTo({ top: scrollY + historia.getBoundingClientRect().top + hora * (historia.offsetHeight - innerHeight), behavior: 'instant' });
      hora = null;
      redimensionar(); sujo = true; acordar();
    }, 140);
  };

  const observador = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) { ultimo = gesto = performance.now(); sujo = true; acordar(); } });
  observador.observe(historia);
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', aoMedir);
  atual = alvo = pFerve = progresso();
  redimensionar();
  atualizarTextos(atual);
  acordar();

  return () => {
    cancelAnimationFrame(pedido);
    clearTimeout(espera); clearTimeout(turno); clearTimeout(redesenho);
    observador.disconnect();
    removeEventListener('scroll', aoRolar);
    removeEventListener('resize', aoMedir);
  };
}
