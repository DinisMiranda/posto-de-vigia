/* A gravura do cartão "O que fazer": a paisagem da abertura, de manhã e parada, com o vigia à
   varanda. Serve no ecrã e na imagem que se guarda. Medidas do mundo da abertura (cena/serra.js). */
import { gravar, imprimir } from './recorte.js';
import { DIA } from './tintas.js';
import { CEUS, FAIXAS, sol } from '../cena/ceu.js';
import { serra, montes, vale, arvoredo, colina, cantoEsq, cantoDir, alturaColina } from '../cena/serra.js';
import { torreTras, torreFrente, sombra, LUGAR_VIGIA, LUGAR_CAO } from '../cena/torre.js';
import { vigia } from '../cena/vigia.js';
import { CAO } from '../cena/cao.js';
import { rebanho, ave } from '../cena/vida.js';

const TOPO = 112, ALTURA = 640, CENTRO = 905, HORIZONTE = 352;
let D = null;
const gravados = () => (D ??= {
  paisagem: [[serra, 11], [montes, 12], [vale, 13], [arvoredo, 14], [colina, 15]].map(([r, s]) => gravar(r, s)),
  sol: gravar(sol), rebanho: gravar(rebanho), ave: gravar(e => ave(e, 0.3)), sombra: gravar(e => sombra(e, -47, 1.28, alturaColina)),
  tras: gravar(torreTras), vigia: gravar(e => vigia(e, 'binoculos')), frente: gravar(torreFrente), cao: gravar(e => CAO.senta(e, 0)),
  esq: gravar(cantoEsq, 17), dir: gravar(cantoDir, 18),
});

export function pintarPosto(ctx, w, h) {
  const d = gravados(), s = Math.max(h / ALTURA, w / 2000), x0 = CENTRO - w / s / 2, y0 = TOPO, fim = y0 + h / s;
  const por = (desenho, x = 0, y = 0, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); imprimir(ctx, desenho, DIA); ctx.restore(); };
  ctx.save(); ctx.scale(s, s); ctx.translate(-x0, -y0);
  ctx.fillStyle = CEUS[0][0]; ctx.fillRect(x0 - 2, y0 - 2, w / s + 4, h / s + 4);
  [0.5, 0.24, 0].forEach((f, i) => {
    ctx.save(); ctx.translate(0, HORIZONTE - f * 240); ctx.fillStyle = CEUS[0][i + 1]; ctx.beginPath();
    for (const forma of FAIXAS[i]) { forma.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
    ctx.fill(); ctx.restore();
  });
  por(d.sol, Math.max(x0 + 130, 420), 232, 0.8);
  for (const [x, y, k] of [[790, 210, 0.9], [846, 184, 0.62]]) por(d.ave, x, y, k);
  const [longe, meio, perto, mata, chao] = d.paisagem;
  for (const p of [longe, meio, perto]) por(p);
  por(d.rebanho, 494, 665); por(mata); por(chao); por(d.sombra);
  por(d.tras); por(d.vigia, LUGAR_VIGIA.x, LUGAR_VIGIA.y, LUGAR_VIGIA.escala); por(d.frente); por(d.cao, LUGAR_CAO.x, LUGAR_CAO.y, LUGAR_CAO.escala);
  // as giestas fecham os cantos de baixo, seja qual for a largura
  por(d.esq, x0 - 6, fim - 880 * 0.62, 0.62); por(d.dir, x0 + w / s - 1210 * 0.62, fim - 890 * 0.62, 0.62);
  ctx.restore();
}
