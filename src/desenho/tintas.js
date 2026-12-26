/* As tintas do cartaz, em três luzes. De manhã a luz vem da esquerda; ao fim da tarde vem da
   direita, e por isso as tintas trocam de lado: a face que estava ao sol fica à sombra. À noite é
   o luar, outra vez da esquerda. Nos nomes, L é a face que apanha a luz da manhã, S a outra e F
   a dobra mais funda. */
const T = {
  //            manhã      tarde      noite
  nuvem:     ['#F3E8CB', '#C98A62', '#2B4A5F'],
  nuvemS:    ['#CFD5B8', '#F4C080', '#1E3A50'],
  sol:       ['#F6E9BE', '#DE5A2C', '#DE5A2C'],
  lua:       ['#F0E2B6', '#F0E2B6', '#F0E2B6'],
  estrela:   ['#F2E7C4', '#F2E7C4', '#F2E7C4'],
  // a serra ao longe e os montes
  serraL:    ['#E3C99A', '#8C6468', '#4E7485'],
  serraS:    ['#6F8F96', '#E8A263', '#2A4B60'],
  serraF:    ['#587A85', '#F6C684', '#234257'],
  cupula:    ['#F3E8CB', '#B58377', '#8FA6AE'],
  cupulaS:   ['#CFD5B8', '#F8D79C', '#4E7485'],
  monteL:    ['#8FA978', '#675A50', '#355D66'],
  monteS:    ['#3F6E6E', '#C08B45', '#1D3D4B'],
  monteF:    ['#335E62', '#D7A552', '#183542'],
  // o vale
  mataL:     ['#4F8262', '#33392F', '#234C4F'],
  mata:      ['#234E4C', '#5E5B38', '#102C37'],
  mataF:     ['#1B4245', '#3A3B30', '#0C242F'],
  vale:      ['#C6B765', '#DBA24A', '#2F5552'],
  valeS:     ['#9BA05B', '#B57E3C', '#234648'],
  clareira:  ['#EAD6A0', '#F3CB8A', '#4C6A5A'],
  estrada:   ['#F0DDAE', '#F6D49A', '#4F6E6E'],
  // a colina do posto
  colina:    ['#DDAE4B', '#D98534', '#27494A'],
  colinaS:   ['#B98A38', '#A85F2C', '#1C393F'],
  colinaL:   ['#EBC873', '#EDAE56', '#3B6259'],
  caminho:   ['#F0DDAE', '#F6CD90', '#56736A'],
  // primeiro plano
  frente:    ['#122F37', '#2B2330', '#081A24'],
  frenteL:   ['#2C5A55', '#7A4232', '#17363C'],
  rocha:     ['#CFC7AE', '#7C6263', '#5B7680'],
  rochaS:    ['#6E8285', '#E09E68', '#22404D'],
  flor:      ['#F2C230', '#F2B02C', '#8E8238'],
  // a torre
  madeiraL:  ['#E9CC97', '#8A5440', '#7E8C88'],
  madeira:   ['#7A4A33', '#EBA65E', '#3B4A50'],
  madeiraS:  ['#3A2B2B', '#3F2A2E', '#15262F'],
  telhaL:    ['#D04A2F', '#9E3429', '#A23C2C'],
  telhaS:    ['#8E2D27', '#E8652F', '#5E2428'],
  telhaF:    ['#6B2222', '#B5482A', '#421C22'],
  parede:    ['#F2E2BB', '#A97A5C', '#E9B95A'],
  paredeS:   ['#B79C74', '#F7CF92', '#A87B3C'],
  paredeR:   ['#DCC596', '#96684D', '#D0A048'],
  paredeSR:  ['#A08660', '#E7B97A', '#92682F'],
  aro:       ['#4B8260', '#D9A552', '#F0C463'],
  vidro:     ['#3E6C74', '#51484F', '#F8D77E'],
  vidroS:    ['#28474F', '#F2A152', '#E3AE4C'],
  reflexo:   ['#8FB4AC', '#7B6466', '#FBE6A6'],
  reflexoS:  ['#46707A', '#FBD493', '#F0C463'],
  // a cabine por dentro, que só se vê com a luz acesa
  dentro:    ['#3E6C74', '#51484F', '#EDBE58'],
  dentroS:   ['#335E66', '#4A4048', '#C98A34'],
  dentroF:   ['#28474F', '#3F363F', '#5B3A24'],
  // gente, bicho e tecido
  farda:     ['#2F5D45', '#2E4636', '#1F4136'],
  fardaL:    ['#4B8260', '#8A8248', '#3C6B50'],
  fardaS:    ['#21443A', '#26352F', '#132B29'],
  pele:      ['#C98F66', '#C67E50', '#A46F4C'],
  peleS:     ['#9A6245', '#E0A070', '#6E4838'],
  cabelo:    ['#3A2B2B', '#33242A', '#1E2028'],
  pano:      ['#F7ECD0', '#E9B98A', '#A9B4AE'],
  panoS:     ['#CFC7AE', '#F9DDA8', '#66797E'],
  azul:      ['#3E6C74', '#4A5560', '#22404D'],
  cao:       ['#A9703F', '#7A4A34', '#5D5148'],
  caoL:      ['#D9A766', '#E8A760', '#8A7C68'],
  caoS:      ['#3A2B2B', '#33242A', '#1D262C'],
  // fogo e fumo
  brasa:     ['#8E3A26', '#8E3A26', '#8E3A26'],
  fogo:      ['#C93F22', '#C93F22', '#C93F22'],
  fogo2:     ['#EE7B2C', '#EE7B2C', '#EE7B2C'],
  fogo3:     ['#F9CE5A', '#F9CE5A', '#F9CE5A'],
  fumoL:     ['#D9D3BE', '#D9A98A', '#A9B2BC'],
  fumo:      ['#B9B8A8', '#A98478', '#8E99A6'],
  fumoS:     ['#8F9790', '#7E6468', '#6C7A8B'],
  fumoF:     ['#6E8285', '#5F4E5A', '#4C5E72'],
  creme:     ['#F7ECD0', '#F7ECD0', '#F7ECD0'],
  // o que há no chão e nas mãos, nos desafios e no mapa
  sombraC:   ['#C8AE74', '#D79C5C', '#3A5650'],
  asfalto:   ['#5E7176', '#6A5A5E', '#34495A'],
  asfaltoS:  ['#4B5D63', '#574A50', '#283A4A'],
  berma:     ['#CFC7AE', '#C99A6A', '#4E6470'],
  agua:      ['#5E9A9C', '#B98D74', '#2B5163'],
  aguaL:     ['#9CC2B4', '#F0C38C', '#4A7486'],
  metalL:    ['#E3DDC6', '#9A7F78', '#A9B7BC'],
  metal:     ['#A9B3AB', '#C9A284', '#6C808A'],
  metalS:    ['#6E8285', '#EBC79B', '#40566A'],
  azulL:     ['#5F949A', '#5E626C', '#355E70'],
  verdeL:    ['#6E9F6B', '#6E6E48', '#3F7358'],
  tecido:    ['#E8B53C', '#C98A2C', '#A98436'],
  mochila:   ['#C9652E', '#A44A2C', '#7C4A3C'],
  mochilaS:  ['#8E3F26', '#D9713A', '#54303A'],
  urze:      ['#9A6B7C', '#7C4E5C', '#5A5470'],
  urzeS:     ['#6B4659', '#B5706A', '#3A3A54'],
  chapeu:    ['#E3C99A', '#B98A5E', '#93947F'],
  chapeuS:   ['#B79C74', '#E9BE84', '#5E6A66'],
  sinal:     ['#2E6C86', '#3F5B70', '#2B6480'],
  sinalL:    ['#F7ECD0', '#F7DFB4', '#DDE3D2'],
  seco:      ['#C99A3E', '#C06F2C', '#5A6B4C'],
  secoL:     ['#EBCB7C', '#F0B45E', '#7F8A5C'],
  secoS:     ['#94702C', '#8E4B26', '#334A42'],
  luzChao:   ['#EBC873', '#EDAE56', '#8E7A48'],
};

const emRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const emHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
export const mistura = (a, b, t) => { const x = emRgb(a), y = emRgb(b); return emHex(x.map((v, i) => v + (y[i] - v) * t)); };

const NOMES = Object.keys(T);
export const [DIA, TARDE, NOITE] = [0, 1, 2].map(i => Object.fromEntries(NOMES.map(k => [k, T[k][i]])));
export const LUZES = [DIA, TARDE, NOITE];

// uma prova a uma só tinta: cada cor passa ao degrau de claro ou escuro que lhe corresponde
const claridade = h => { const [r, g, b] = emRgb(h).map(v => (v / 255) ** 2.2); return Math.sqrt(0.2126 * r + 0.7152 * g + 0.0722 * b); };
export const prova = (paleta, escura, clara, degraus = 5) => Object.fromEntries(Object.entries(paleta).map(([k, c]) => [k, mistura(escura, clara, Math.round(claridade(c) * (degraus - 1)) / (degraus - 1))]));

// a paleta a qualquer hora: l vai de 0 (manhã) a 2 (noite), em 48 degraus por luz
const feitas = new Map();
export function paletaEm(l) {
  const q = Math.round(l * 48) / 48;
  if (!feitas.has(q)) {
    const i = Math.min(1, Math.floor(q)), t = q - i;
    feitas.set(q, t === 0 ? LUZES[i] : t === 1 ? LUZES[i + 1] : Object.fromEntries(NOMES.map(k => [k, mistura(T[k][i], T[k][i + 1], t)])));
  }
  return feitas.get(q);
}
