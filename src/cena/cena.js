/* A abertura: um dia inteiro no posto de vigia, num cartaz a que o scroll muda as tintas.
   A paisagem são planos já impressos em três luzes (planos.js), que a câmara desloca e funde; a
   torre e o que mexe imprimem-se na hora. A sombra da torre roda com o sol, como a de um relógio.
   Fumo, chamas e manga andam a 8 imagens por segundo e param uns segundos depois do último
   scroll. Medidas do mundo: 1440 x 900. */
import { limitar, entre, suave, percurso, aleatorio, gravar, imprimir } from '../desenho/recorte.js';
import { NOITE, paletaEm } from '../desenho/tintas.js';
import { plano, gaveta } from './planos.js';
import { enquadrar } from './camara.js';
import { ESQ, DIR, FUNDO, FOGUEIRA, CLAREIRA, alturaColina, serra, montes, vale, arvoredo, colina, cantoEsq, cantoDir, pinheiro, naEstrada } from './serra.js';
import { MASTRO, ENTRADA, LUGAR_VIGIA, LUGAR_CAO, torreTras, torreFrente, sombra, manga } from './torre.js';
import { ceuEm, FAIXAS, sol, lua, estrela, nuvem, farpa, folha } from './ceu.js';
import { vigia } from './vigia.js';
import { CAO } from './cao.js';
import { gente, rebanho, carro, ave } from './vida.js';
import { fogueira, chamas, fumo, fio } from './fogo.js';
import { interior } from './interior.js';

const IMAGEM = 125;             // cada imagem da animação dura 125 ms
const ASSENTA = 5000;           // ao fim deste tempo sem scroll, tudo pára
const degraus = (v, n) => Math.round(v * n) / n;

/* ---------- o guião: o que muda com o progresso (0 a 1) ---------- */
const luzEm = p => suave(0.305, 0.405, p) + suave(0.505, 0.61, p);                              // 0 manhã, 1 tarde, 2 noite
const momentoCeu = p => suave(0.3, 0.41, p) + suave(0.49, 0.56, p) + suave(0.575, 0.665, p); // manhã, tarde, poente, noite
const guiao = (lista, p) => lista.findLast(([de]) => p >= de)[1];
const poseVigia = p => guiao([[0, 'cafe'], [0.115, 'binoculos'], [0.365, 'calor'], [0.45, 'binoculos'], [0.578, 'alerta'], [0.66, 'radio']], p);
const poseCao = p => guiao([[0, 'senta'], [0.33, 'deita'], [0.578, 'alerta']], p);
const ventoEm = p => degraus(0.12 + 0.88 * suave(0.26, 0.42, p), 8);
// a sombra da torre: de manhã para a direita, ao meio-dia curta, à tarde comprida para a esquerda
const sombraEm = p => { const t = limitar(p / 0.54, 0, 1); return { rumo: entre(-14, -166, t), longa: 0.42 + 2.3 * Math.abs(t * 2 - 1) ** 1.7 }; };
// o sol: [progresso, x no ecrã, altura acima do horizonte]; nasce à esquerda e põe-se à direita
const SOL = {
  deitado: [[0, 0.356, 0.035], [0.06, 0.375, 0.26], [0.14, 0.44, 0.6], [0.24, 0.56, 0.8], [0.33, 0.76, 0.78], [0.41, 0.835, 0.5], [0.47, 0.846, 0.27], [0.53, 0.852, 0.04], [0.58, 0.856, -0.26]],
  aoAlto: [[0, 0.14, 0.03], [0.08, 0.16, 0.22], [0.2, 0.2, 0.46], [0.3, 0.42, 0.62], [0.39, 0.84, 0.5], [0.46, 0.89, 0.28], [0.53, 0.9, 0.05], [0.58, 0.91, -0.24]],
};
const sorte = aleatorio(17);
const ESTRELAS = Array.from({ length: 96 }, () => ({ x: sorte(), y: sorte() ** 1.2, t: 0.9 + sorte() ** 3 * 2.6, de: 0.3 + sorte() * 0.62 }));
const FOLHAS = Array.from({ length: 9 }, (_, i) => ({ f: i * 0.13, y: 0.22 + ((i * 37) % 60) / 100, v: 26 + (i * 7) % 13, tinta: ['telhaS', 'colinaS', 'flor'][i % 3], g: i * 47 }));

/* ---------- os desenhos, gravados uma vez cada ---------- */
const guardar = gaveta();
const D = {
  tras: () => guardar('tras', torreTras), frente: () => guardar('frente', torreFrente),
  vigia: pose => guardar(`vigia ${pose}`, e => vigia(e, pose)), cao: (pose, i) => guardar(`cao ${pose}${i}`, e => CAO[pose](e, i)),
  manga: (forca, i) => guardar(`manga ${forca}/${i}`, e => manga(e, forca, i)), sombra: q => guardar(`sombra ${q}`, e => { const { rumo, longa } = sombraEm(q / 160); sombra(e, rumo, longa, alturaColina); }),
  fogueira: (f, v) => guardar(`fogueira ${f}/${v}`, e => fogueira(e, f, v)), chamas: (f, v) => guardar(`chamas ${f}/${v}`, e => chamas(e, f, v)), fio: i => guardar(`fio ${i}`, e => fio(e, i)),
  estrela: t => guardar(`estrela ${t}`, e => estrela(e, t)), farpa: l => guardar(`farpa ${l}`, e => farpa(e, l)), folha: t => guardar(`folha ${t}`, e => folha(e, t)), ave: a => guardar(`ave ${a}`, e => ave(e, a)),
  sol: () => guardar('sol', sol), lua: () => guardar('lua', lua), gente: () => guardar('gente', gente), rebanho: () => guardar('rebanho', rebanho), carro: () => guardar('carro', carro),
};
let ceuFeito = null;
const faixas = () => (ceuFeito ??= FAIXAS.map(formas => { const p = new Path2D(); for (const f of formas) { f.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); } return p; }));

export function iniciarCena({ canvas, historia, relogio, humidade, titulo, hud, entradas, aoEntrar, aoProgredir }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const letreiro = { corpo: 1, topo: 0, marca: 26, linha: 0 };
  let W = 0, H = 0, d = 1, dpr = 0, cam = null, fila = [], pronto = false, sala = null;

  /* ---------- o cenário, do fundo para a frente ---------- */
  const planos = {
    serra: plano({ k: 0.16, semente: 11, caixa: [ESQ, 250, DIR, 590], desenhar: serra }),
    montes: plano({ k: 0.32, semente: 12, caixa: [ESQ, 420, DIR, 680], desenhar: montes }),
    vale: plano({ k: 0.55, solto: true, semente: 13, caixa: [ESQ, 480, DIR, 1000], desenhar: vale }),
    arvoredo: plano({ k: 0.62, solto: true, semente: 14, caixa: [ESQ, 570, DIR, 720], desenhar: arvoredo }),
    colina: plano({ k: 1, semente: 15, caixa: [ESQ, 670, DIR, FUNDO], desenhar: colina }),
    pinheiro: plano({ k: 1.12, semente: 16, ancora: 'longe', caixa: [1150, -110, 1640, 980], desenhar: pinheiro }),
    cantoEsq: plano({ k: 1.25, semente: 17, ancora: 'esq', caixa: [-170, 740, 380, 980], desenhar: cantoEsq }),
    cantoDir: plano({ k: 1.25, semente: 18, ancora: 'dir', caixa: [980, 780, 1300, 990], desenhar: cantoDir }),
  };
  // [plano, x, y, quanto o vento a leva até ao fim]
  const nuvens = [[0.72, 9, 790, 168, 60], [1.15, 5, 1262, 232, 96], [0.9, 7, 1700, 120, 40]].map(([z, s, x, y, dx]) => ({ pl: plano({ k: 0.08, semente: s, caixa: [-150, -80, 150, 24], desenhar: e => nuvem(e, s, z) }), x, y, dx }));

  function redimensionar() {
    const w = canvas.clientWidth, h = canvas.clientHeight, r = window.devicePixelRatio || 1;
    if (!w || !h || (w === W && h === H && r === dpr)) return;
    W = w; H = h; dpr = r;
    const [l1] = titulo.children;
    letreiro.corpo = parseFloat(getComputedStyle(titulo).fontSize) || 1; letreiro.topo = titulo.offsetTop; letreiro.marca = W < 520 ? 21 : 26;
    titulo.style.setProperty('--linha', `${l1.offsetWidth + letreiro.corpo * 0.27}px`);
    cam = enquadrar(W, H, { reduzir });
    // no máximo 4,2 milhões de píxeis no ecrã, para o cenário todo caber em memória
    d = Math.min(dpr, 2, Math.sqrt(4.2e6 / (W * H)));
    for (const pl of Object.values(planos)) {
      pl.desvio = pl.ancora ? cam.bordas[pl.ancora] : 0;
      pl.medir(cam.s0, d, cam.vista(pl.k, pl.solto, pl.desvio));
    }
    for (const { pl } of nuvens) pl.medir(cam.s0, d, [-999, -999, 999, 999]);
    sala = null;
    preparar();
  }

  /* ---------- preparar aos bocados: primeiro o que se vê já, depois as outras luzes ---------- */
  let turno = 0;
  function preparar() {
    clearTimeout(turno);
    fila = []; pronto = false;
    for (const luz of [0, 1, 2]) for (const pl of [...Object.values(planos), ...nuvens.map(n => n.pl)]) if (!(cam.retrato && pl === planos.pinheiro)) fila.push({ luz, f: () => pl.preparar(luz) });
    turno = setTimeout(trabalhar);
  }
  function trabalhar() {
    const t0 = performance.now(), l = luzEm(atual), querem = [Math.floor(l), Math.ceil(l)];
    const vez = () => Math.max(0, fila.findIndex(x => querem.includes(x.luz)));
    do { const [x] = fila.splice(vez(), 1); x.f(); } while (fila.length && performance.now() - t0 < (pronto ? 6 : 14));
    if (!pronto && !fila.some(x => querem.includes(x.luz))) {
      pronto = true;
      canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); canvas.classList.add('pronta');
      sujo = true; acordar();
    }
    if (fila.length) turno = setTimeout(trabalhar, pronto ? 22 : 0);
  }

  // imprime um desenho num sítio do ecrã; `s` é o tamanho e `virar` -1 vira-o ao espelho
  function por(desenho, x, y, s, paleta, virar = 1, alfa = 1) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s * virar, s); imprimir(ctx, desenho, paleta); ctx.restore();
  }

  /* ---------- céu ---------- */
  const arcos = { deitado: percurso(SOL.deitado), aoAlto: percurso(SOL.aoAlto) }, ondeSol = p => arcos[cam.retrato ? 'aoAlto' : 'deitado'](p);
  function desenharCeu(p, c, luz) {
    const cores = ceuEm(momentoCeu(p)), [tx, ty, s] = cam.transformar(c, 0.05), horizonte = cam.transformar(c, 0.16)[1] + 352 * s, alto = Math.max(horizonte, 200 * s), paleta = paletaEm(luz);
    ctx.fillStyle = cores[0]; ctx.fillRect(0, 0, W, H);
    [0.574, 0.256, 0].forEach((f, i) => { ctx.save(); ctx.translate(tx, horizonte - f * alto); ctx.scale(s, s); ctx.fillStyle = cores[i + 1]; ctx.fill(faixas()[i]); ctx.restore(); });
    const noite = suave(0.57, 0.69, p);
    if (noite > 0.3) for (const e of ESTRELAS) { const x = e.x * W, y = e.y * horizonte * 1.02; if (noite > e.de && !(x < W * 0.24 && y < 74)) por(D.estrela(degraus(e.t, 4)), x, y, s, NOITE); }
    // nasce num ponto certo da serra; depois anda pelo ecrã
    if (p < 0.6) { const [x, y] = ondeSol(p), daSerra = cam.transformar(cam.camara(0), 1)[0] + x * 1440 * cam.s0; por(D.sol(), cam.retrato ? x * W : entre(daSerra, x * W, suave(0.08, 0.3, p)), horizonte - y * alto, s * entre(1, 1.42, suave(0.36, 0.52, p)), paleta); }
    const l = suave(0.6, 0.72, p);
    // num telemóvel deitado, à esquerda está a legenda: a lua nasce entre o fumo e a torre
    if (l > 0) por(D.lua(), W * (cam.retrato ? 0.17 : cam.baixo ? 0.65 : 0.15), entre(horizonte + 60 * s, cam.retrato ? 150 * s : cam.baixo ? 112 * s : 160 * s, l), s, NOITE);
    // ao alto, a primeira nuvem ficava por cima do título
    for (const n of cam.retrato ? nuvens.slice(1) : nuvens) n.pl.por(ctx, luz, [tx + (n.x + n.dx * p) * s, horizonte - (352 - n.y) / 352 * alto, s]);
    // de manhã, duas aves de rapina a planar por cima da serra
    if (p < 0.36) for (const [x, y, z, v] of [[0.5, 0.37, 0.9, 0.34], [0.545, 0.44, 0.62, 0.28]]) por(D.ave(degraus(0.5 + 0.5 * Math.sin(p * 90 + z * 9), 4)), (x + p * v) * W, horizonte - (y + p * 0.4) * alto, z * s, paleta);
  }

  /* ---------- fogo e vento ---------- */
  let coluna = {};
  function desenharFogo(p, [tx, ty, s], passo, luz) {
    const g = degraus(suave(0.572, 0.79, p) ** 0.85, 60), f = degraus(suave(0.602, 0.78, p), 12), a = degraus(suave(0.566, 0.6, p), 4), paleta = paletaEm(luz), x = tx + FOGUEIRA[0] * s, y = ty + FOGUEIRA[1] * s;
    if (g > 0.03) { if (coluna.chave !== `${g}/${passo}`) coluna = { chave: `${g}/${passo}`, desenho: gravar(e => fumo(e, g, passo), 5) }; por(coluna.desenho, x, y - 6 * s, s, paleta); } else if (a > 0) por(D.fio(passo % 8), x, y - 4 * s, s, paleta);
    if (f > 0.04) por(D.chamas(f, passo % 4), x, y, s, paleta); else if (a > 0) por(D.fogueira(a, passo % 4), x, y, s, paleta);
  }
  function desenharVento(passo, paleta) {
    const u = cam.s0, L = W + 700 * u;
    [[0.28, 0.27, 120], [0.8, 0.17, 84], [0.02, 0.5, 100], [0.55, 0.62, 64]].forEach(([f, y, l]) => por(D.farpa(l), (f * L + passo * 34 * u) % L - 350 * u, y * H, u, paleta, 1, 0.8));
    for (const q of FOLHAS) { ctx.save(); ctx.translate((q.f * L + passo * q.v * u) % L - 80 * u, q.y * H + Math.sin(passo * 0.5 + q.g) * 18 * u); ctx.rotate((passo * 38 + q.g) * Math.PI / 180); ctx.scale(u, u); imprimir(ctx, D.folha(q.tinta), paleta); ctx.restore(); }
  }

  /* ---------- a torre ---------- */
  function desenharTorre(p, [tx, ty, s], paleta, passo) {
    const pose = poseVigia(p), forca = ventoEm(p), v = LUGAR_VIGIA, em = ([x, y]) => [tx + x * s, ty + y * s];
    // com os binóculos varre o horizonte: para um lado, para o outro, e outra vez
    const vira = pose === 'binoculos' && p < 0.36 && Math.floor((p - 0.115) / 0.062) % 2 === 1 ? -1 : 1;
    por(D.tras(), tx, ty, s, paleta);
    por(D.vigia(pose), ...em([v.x, v.y]), s * v.escala, paleta, vira);
    por(D.frente(), tx, ty, s, paleta);
    por(D.manga(forca, forca > 0.5 ? passo % 4 : 0), ...em([MASTRO[0], MASTRO[1] + 10]), s, paleta);
  }

  /* ---------- a imagem ---------- */
  const arredondar = ([x, y, s]) => (Math.abs(s - cam.s0) < 1e-6 ? [Math.round(x * d) / d, Math.round(y * d) / d, s] : [x, y, s]);
  function desenhar(p, passo) {
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const passou = suave(0.944, 0.982, p);
    if (passou >= 1) { ctx.drawImage(salaPintada(), 0, 0, W, H); return; }
    const c = cam.camara(p), luz = luzEm(p), paleta = paletaEm(luz), venta = p > 0.36 && p < 0.56 && !reduzir;
    const onde = nome => { const pl = planos[nome]; return arredondar(cam.transformar(c, pl.k, pl.solto, pl.desvio)); };
    const pousar = nome => { const t = onde(nome); planos[nome].por(ctx, luz, t); return t; };
    desenharCeu(p, c, luz);
    pousar('serra');
    const m = pousar('montes');
    if (p < 0.56) { const q = naEstrada(limitar(0.04 + p * 1.7, 0, 0.999)); por(D.carro(), m[0] + q.x * m[2], m[1] + q.y * m[2], m[2] * q.z, paleta, q.para); }
    const v = pousar('vale'), noVale = ([x, y]) => [v[0] + x * v[2], v[1] + y * v[2], v[2]];
    if (p < 0.375) por(D.rebanho(), ...noVale([cam.retrato ? 462 : 494, 665]), paleta);
    else if (p < 0.552) { por(D.fio(passo % 8), ...noVale([FOGUEIRA[0], FOGUEIRA[1] - 4]), paleta); por(D.gente(), ...noVale(CLAREIRA), paleta); }
    if (p > 0.552) desenharFogo(p, v, passo, luz);
    pousar('arvoredo');
    const chao = pousar('colina'), forca = 1 - suave(0.5, 0.57, p);
    // a sombra da torre, que o sol faz rodar
    if (forca > 0) por(D.sombra(Math.round(p * 160)), ...chao, paleta, 1, forca);
    desenharTorre(p, chao, paleta, passo);
    const pose = poseCao(p), n = Math.floor(passo / (pose === 'senta' ? 8 : 3)) % 2;
    por(D.cao(pose, n), chao[0] + LUGAR_CAO.x * chao[2], chao[1] + LUGAR_CAO.y * chao[2], chao[2] * LUGAR_CAO.escala, paleta);
    if (c.z < 3.4) { if (!cam.retrato) pousar('pinheiro'); pousar('cantoDir'); pousar('cantoEsq'); }
    if (venta) desenharVento(passo, paleta);
    if (passou > 0) entrar(passou, chao);
  }
  // o interior só se pinta uma vez por tamanho de ecrã
  function salaPintada() {
    if (!sala) { sala = document.createElement('canvas'); sala.width = Math.round(W * d); sala.height = Math.round(H * d); const x = sala.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); interior(x, W, H); }
    return sala;
  }
  // entrar pela janela: o vão cresce até ser o ecrã inteiro, com o caixilho à volta
  function entrar(t, [tx, ty, s]) {
    const m = 30, fim = [[-m, -m], [W + m, -m], [W + m, H + m], [-m, H + m]], q = ENTRADA.map(([x, y], i) => [entre(tx + x * s, fim[i][0], t ** 1.5), entre(ty + y * s, fim[i][1], t ** 1.5)]);
    const g = 0.02 + 0.17 * t, [cx, cy] = q.reduce(([a, b], [x, y]) => [a + x / 4, b + y / 4], [0, 0]), caminho = (...ks) => { const p = new Path2D(); for (const k of ks) { q.forEach(([x, y], i) => { const a = cx + (x - cx) * k, b = cy + (y - cy) * k; if (i) p.lineTo(a, b); else p.moveTo(a, b); }); p.closePath(); } return p; };
    ctx.save(); ctx.clip(caminho(1)); ctx.globalAlpha = limitar(t * 9, 0, 1); ctx.drawImage(salaPintada(), 0, 0, W, H); ctx.restore();
    ctx.fillStyle = NOITE.madeira; ctx.fill(caminho(1 + g, 1), 'evenodd'); ctx.fillStyle = NOITE.paredeR; ctx.fill(caminho(1 + g * 0.45, 1), 'evenodd');
  }

  /* ---------- textos ---------- */
  function atualizarTextos(p) {
    const horas = [[0, 7], [0.3, 12.5], [0.55, 20.75], [0.72, 22.75], [1, 23.9]];
    let h = 7;
    for (let i = 1; i < horas.length; i++) if (p <= horas[i][0]) { h = entre(horas[i - 1][1], horas[i][1], (p - horas[i - 1][0]) / (horas[i][0] - horas[i - 1][0])); break; }
    const minutos = Math.round(h * 60 / 5) * 5, hora = `${String(Math.floor(minutos / 60) % 24).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
    if (relogio.textContent !== hora) relogio.textContent = hora;
    const hr = `${Math.round(entre(54, 18, suave(0.05, 0.5, p)) + 6 * suave(0.75, 1, p))}%`;
    if (humidade.textContent !== hr) humidade.textContent = hr;
    // ao chegar perto da cabine, as peças do painel recolhem para cima
    const recolhe = reduzir ? +(p > 0.93) : suave(0.905, 0.945, p);
    hud.style.transform = recolhe ? `translateY(${-110 * recolhe}px)` : '';
    // o título encolhe para o canto, as duas linhas juntam-se numa e ele fica lá a fazer de marca
    const sai = reduzir ? +(p > 0.07) : suave(0.03, 0.1, p), z = Math.exp(Math.log(letreiro.marca / letreiro.corpo) * sai);
    titulo.style.transform = sai ? `translateY(${(22 - letreiro.topo) * sai - 110 * recolhe}px) scale(${z})` : '';
    titulo.style.setProperty('--ao-lado', suave(0, 0.62, sai).toFixed(4)); titulo.style.setProperty('--acima', suave(0.45, 1, sai).toFixed(4));
    titulo.style.visibility = hud.style.visibility = recolhe > 0.99 ? 'hidden' : 'visible';
    for (const li of entradas) {
      const de = +li.dataset.de, ate = +li.dataset.ate;
      let falta = 1 - suave(de, de + 0.03, p), saiu = suave(ate - 0.024, ate, p);
      if (reduzir) { falta = +(falta > 0.5); saiu = +(saiu > 0.5); }
      li.style.setProperty('--falta', falta.toFixed(4)); li.style.setProperty('--saiu', saiu.toFixed(4));
      li.style.visibility = falta < 0.99 && saiu < 0.99 ? 'visible' : 'hidden';
    }
  }

  /* ---------- ciclo ---------- */
  let alvo = 0, atual = 0, ultimo = performance.now(), visivel = true, pedido = 0, espera = 0, dentro = false, ultimoProgresso = -1;
  let sujo = true, gesto = performance.now(), passo = 0;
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
    // de manhã só o cão respira; a partir do vento da tarde mexem-se as outras coisas
    const vive = !reduzir && atual < 0.94 && t - gesto < ASSENTA, n = Math.floor(t / IMAGEM);
    const anda = vive && n !== passo && (atual > 0.27 || n % 8 === 0);
    if (anda) passo = n;
    if (visivel && pronto && (sujo || anda || atual !== antes)) { sujo = false; desenhar(atual, passo); atualizarTextos(atual); }
    if (!visivel) return;
    if (!parado) acordar();
    else if (vive) { clearTimeout(espera); espera = setTimeout(acordar, IMAGEM - t % IMAGEM + 1); }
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
  atual = alvo = progresso();
  redimensionar();
  atualizarTextos(atual);
  acordar();
  // o título muda de largura quando chega a letra do cartaz
  document.fonts?.ready.then(() => { const [l1] = titulo.children; titulo.style.setProperty('--linha', `${l1.offsetWidth + letreiro.corpo * 0.27}px`); });

  return () => {
    cancelAnimationFrame(pedido);
    clearTimeout(espera); clearTimeout(turno); clearTimeout(redesenho);
    observador.disconnect();
    removeEventListener('scroll', aoRolar);
    removeEventListener('resize', aoMedir);
  };
}
