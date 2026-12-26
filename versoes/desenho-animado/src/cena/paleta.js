/* As cores da serra em três luzes. As de dia são as da folha de estilo (base.css); as da tarde e
   da noite são as mesmas coisas vistas a essa hora. Os nomes acabados em 2 são a sombra dura. */
const T = {
  //                dia        tarde      noite
  papel:        ['#F0E7D5', '#FCE3B4', '#2B4A73'],
  brilho:       ['#FFFBF1', '#FFF1D6', '#B9CBE2'],
  nuvem:        ['#FFFBF1', '#FFE0BC', '#5D79A3'],
  nuvem2:       ['#CFE0E6', '#F2A98C', '#46628D'],
  sol:          ['#FFC93F', '#F7913C', '#F7913C'],
  sol2:         ['#F0A92F', '#E2702F', '#E2702F'],
  solHalo:      ['#FFE79A', '#FFC56B', '#FFC56B'],
  solHalo2:     ['#FBEDBF', '#FBAE72', '#FBAE72'],
  lua:          ['#F6EBCB', '#F6EBCB', '#F6EBCB'],
  lua2:         ['#D8CDB4', '#D8CDB4', '#CFC6B8'],
  luaHalo:      ['#4A6C98', '#4A6C98', '#4A6C98'],
  estrela:      ['#F8CD48', '#F8CD48', '#F9E9B0'],
  serra:        ['#AFC8D6', '#D9A7A0', '#41628E'],
  serra2:       ['#8CABC2', '#BE848F', '#35537E'],
  serraErva:    ['#C3D6B6', '#E3B98A', '#456A8C'],
  mata:         ['#8FC09A', '#AEB06C', '#33645F'],
  mata2:        ['#6FA886', '#8F9156', '#27514F'],
  mataB:        ['#7DB48F', '#9FA35F', '#2D5B58'],
  mataB2:       ['#5F9A7B', '#82864C', '#224947'],
  lomba:        ['#B1D07F', '#E5C772', '#3F6F67'],
  lomba2:       ['#8DBB6B', '#C9A553', '#2E5A54'],
  cupula:       ['#FBF6EC', '#FFE9CB', '#93A8C6'],
  cupula2:      ['#CBD5D3', '#E6AE95', '#6C84A8'],
  monte:        ['#9CC886', '#DDBE6C', '#3A6668'],
  monte2:       ['#7DB076', '#C19C52', '#2C5059'],
  pinho:        ['#6FAE6B', '#93A055', '#2F605B'],
  pinho2:       ['#4C8A5A', '#6E7C41', '#1F464A'],
  pinhoB:       ['#4F9063', '#74884B', '#285450'],
  pinhoB2:      ['#37704D', '#566B3B', '#1B3E44'],
  prado:        ['#C6D87C', '#EACB76', '#437468'],
  prado2:       ['#9ABB62', '#CDA655', '#305954'],
  frente:       ['#94BA62', '#D2AC58', '#2F5A57'],
  frente2:      ['#6F9A4E', '#AE8743', '#234746'],
  tronco:       ['#B67F47', '#AD6A3B', '#5E4C50'],
  tronco2:      ['#8B5A30', '#7F4828', '#433740'],
  pedra:        ['#D3CFC4', '#E8C9A6', '#7186A6'],
  pedra2:       ['#A9A9A6', '#BC9684', '#506689'],
  giesta:       ['#F8CD48', '#F7BC3E', '#A3A163'],
  giesta2:      ['#DDA526', '#D58E29', '#747F57'],
  urze:         ['#B98BC4', '#C183A6', '#6A68A6'],
  urze2:        ['#8F63A0', '#955F88', '#4F4F88'],
  terra:        ['#EBD0A0', '#F0C187', '#587A7C'],
  terra2:       ['#D9AE72', '#D79A5E', '#436467'],
  telha:        ['#E04A3A', '#DE4530', '#A23B3A'],
  telha2:       ['#B3342A', '#A92F27', '#752C38'],
  madeira:      ['#C48B50', '#BE7440', '#6B5862'],
  madeira2:     ['#96632F', '#8E4F2C', '#4C404F'],
  parede:       ['#EBD0A0', '#F5C88A', '#8C9FBB'],
  parede2:      ['#D9AE72', '#DB9A60', '#66799A'],
  parede3:      ['#B67F47', '#B26B3C', '#4C5C7E'],
  dentro:       ['#C79660', '#D48A4C', '#FFD56A'],
  dentro2:      ['#A37240', '#A9632F', '#F0B040'],
  dentro3:      ['#8B5A30', '#87481F', '#C98429'],
  // o que a luz da cabine apanha à noite; de dia não se nota
  feixe:        ['#C79660', '#D48A4C', '#FFE798'],
  beira:        ['#FFFBF1', '#FFEBCB', '#FFE3A0'],
  beiraM:       ['#EBD0A0', '#F5C88A', '#DDC48E'],
  vidro:        ['#BFE3EE', '#FFD2A0', '#FFD56A'],
  luz:          ['#C79660', '#D48A4C', '#FFE79A'],
  ferro:        ['#5B5F66', '#5C5254', '#3C4560'],
  ferro2:       ['#3E4148', '#40363B', '#2B3247'],
  manga:        ['#F08A3C', '#F07F2E', '#B06A4C'],
  manga2:       ['#CF6A26', '#C95F1F', '#844A44'],
  pano:         ['#FFFBF1', '#FFEBCB', '#A9BAD2'],
  pano2:        ['#D9D3CB', '#E8B994', '#7F92B2'],
  panoD:        ['#FFFBF1', '#FFEBCB', '#FFF4D6'],
  panoD2:       ['#D9D3CB', '#E8B994', '#EBCB8A'],
  farda:        ['#4C8A5A', '#4F8551', '#3E7F58'],
  farda2:       ['#35694A', '#38633E', '#2D6048'],
  pele:         ['#EDB98C', '#F2AF78', '#F3BE86'],
  pele2:        ['#D4925F', '#D4824F', '#D68F4F'],
  face:         ['#EE8E78', '#EB7C62', '#EA8864'],
  cabelo:       ['#5E3F2E', '#5E3A28', '#543829'],
  emblema:      ['#F8CD48', '#F7BC3E', '#F8CD48'],
  aparelho:     ['#3E4148', '#40363B', '#3A3D47'],
  aparelho2:    ['#6A6F77', '#6B5C5C', '#646A78'],
  agua:         ['#86CDBF', '#8CC3AC', '#7FC4B6'],
  agua2:        ['#3F877F', '#41806F', '#3F877F'],
  cao:          ['#DDA35B', '#E0934A', '#AF8968'],
  cao2:         ['#B67F47', '#B26B3A', '#7F6460'],
  caoClaro:     ['#F3DDB2', '#F8CE96', '#D2C3B0'],
  caoEscuro:    ['#5E4436', '#5A392C', '#4C3B41'],
  lingua:       ['#EE7F78', '#EC6F62', '#C4687A'],
  tenda:        ['#86CDBF', '#8CC3AC', '#4E8C95'],
  tenda2:       ['#3F877F', '#4B8573', '#33667A'],
  estrada:      ['#D9D3CB', '#E9C6A5', '#5C7598'],
  estrada2:     ['#B9B6B0', '#C99C87', '#47608A'],
  carro:        ['#5E9DBB', '#5A8FA6', '#4B77A0'],
  fumo:         ['#EFE9DF', '#E9D3C1', '#8D97B4'],
  fumo2:        ['#C9C3BC', '#BFA39C', '#606C92'],
  fumo3:        ['#A9A4A0', '#9E827F', '#4B567C'],
  chama:        ['#F07F2E', '#F07F2E', '#F07F2E'],
  chama2:       ['#F8CD48', '#F8CD48', '#FFD965'],
  clarao:       ['#E98B4A', '#E98B4A', '#E2703A'],
};

const emRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const emHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
export const mistura = (a, b, t) => { const x = emRgb(a), y = emRgb(b); return emHex(x.map((v, i) => v + (y[i] - v) * t)); };

export const LUZES = ['dia', 'tarde', 'noite'];
export const PALETAS = Object.fromEntries(LUZES.map((l, i) => [l, Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]]))]));

// a paleta a qualquer hora: entre a luz de e a luz seguinte (l de 0 a 2), em 24 degraus
const feitas = new Map();
export function paletaEm(l) {
  const q = Math.round(l * 24) / 24;
  if (!feitas.has(q)) {
    const i = Math.min(1, Math.floor(q)), t = q - i;
    feitas.set(q, t === 0 ? PALETAS[LUZES[i]] : t === 1 ? PALETAS[LUZES[i + 1]] : Object.fromEntries(Object.entries(T).map(([k, v]) => [k, mistura(v[i], v[i + 1], t)])));
  }
  return feitas.get(q);
}
