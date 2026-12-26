<a href="https://dinismiranda.github.io/posto-de-vigia/app/"><img src="docs/capa.jpg" width="100%" alt="Noite na Serra da Estrela: a torre de vigia iluminada e, ao fundo, uma coluna de fumo que sobe de um incêndio junto ao parque de merendas."></a>

# Posto de Vigia

Um jogo de browser sobre as causas humanas dos incêndios rurais, passado no Parque Natural da Serra da Estrela. São cinco zonas do parque e cinco formas de começar um incêndio. O objetivo é aprender a reconhecê-las a tempo.

<a href="https://dinismiranda.github.io/posto-de-vigia/app/"><img src="docs/botao-jogar.png" height="50" alt="Jogar no browser"></a>&nbsp;&nbsp;<a href="https://dinismiranda.github.io/posto-de-vigia/"><img src="docs/botao-pagina.png" height="50" alt="Página do projeto"></a>

Não é preciso instalar nada. Também há um [vídeo demo de dois minutos](https://dinismiranda.github.io/posto-de-vigia/#video) e o [Game Design Document (PDF)](https://dinismiranda.github.io/posto-de-vigia/GDD.pdf).

Projeto da UC de Gamificação e Narrativas Interativas, da Licenciatura em Tecnologias e Desenvolvimento Web. Tema 2: Gestão Florestal e Incêndios.

## O jogo

O jogo abre com um dia inteiro no posto de vigia, contado pelo scroll: de manhã vê-se o parque todo e, ao fim da tarde, uma fogueira mal apagada no parque de merendas começa um incêndio. Depois entra-se na cabine, onde está a carta do parque. Cada zona ensina uma causa humana de incêndio.

<table>
  <tr>
    <td width="24%" align="center"><img src="pagina/desenhos/zona-merendas.svg" width="112" alt=""></td>
    <td width="76%"><strong>Parque de merendas</strong><br>Fogueiras e churrascos fora dos locais próprios.<br>Desafios: cena e decisão, com ajuda.</td>
  </tr>
  <tr>
    <td width="24%" align="center"><img src="pagina/desenhos/zona-campismo.svg" width="112" alt=""></td>
    <td width="76%"><strong>Parque de campismo</strong><br>Fogareiros, fogo de campo e lanternas voadoras.<br>Desafios: cena e decisão.</td>
  </tr>
  <tr>
    <td width="24%" align="center"><img src="pagina/desenhos/zona-trilho.svg" width="112" alt=""></td>
    <td width="76%"><strong>Trilho pedestre</strong><br>Beatas e lixo, como vidro, deixados no mato.<br>Desafios: cena e decisão.</td>
  </tr>
  <tr>
    <td width="24%" align="center"><img src="pagina/desenhos/zona-estrada.svg" width="112" alt=""></td>
    <td width="76%"><strong>Estrada do parque</strong><br>Carros sobre erva seca, faíscas e beatas pela janela.<br>Desafios: cena e decisão.</td>
  </tr>
  <tr>
    <td width="24%" align="center"><img src="pagina/desenhos/zona-floresta.svg" width="112" alt=""></td>
    <td width="76%"><strong>Floresta de produção</strong><br>Maquinaria em dias de calor e combustível acumulado.<br>Desafios: decisão e gestão da encosta.</td>
  </tr>
</table>

### Como se joga

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/jogo-mapa.jpg" alt="A carta do parque, com as cinco zonas: duas concluídas, duas por explorar e a floresta de produção ainda bloqueada."><br>
      <strong>Escolhe uma zona.</strong> Começa-se no parque de merendas e as outras abrem à medida que se avança.
    </td>
    <td width="50%" valign="top">
      <img src="docs/jogo-cena.jpg" alt="Uma cena do parque de merendas, com marcas à volta dos elementos em que se pode tocar. A fogueira no chão já está assinalada como risco."><br>
      <strong>Encontra o risco.</strong> Cada cena tem três situações que podem começar um incêndio. Depois, há perguntas sobre o que fazer.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/jogo-encosta.jpg" alt="Mapa da encosta, dividida em nove parcelas de mato, eucaliptal, pinhal e folhosas, com a estrada do parque em baixo."><br>
      <strong>Gere a encosta.</strong> Quatro estações e 2&nbsp;500&nbsp;€ para limpar, plantar ou vender madeira. No fim, o fogo sobe a encosta.
    </td>
    <td width="50%" valign="top">
      <img src="docs/jogo-diario.jpg" alt="Uma página do Diário da Época: a reunião de março, com três opções e os valores de risco, orçamento, resiliência e confiança."><br>
      <strong>Vive uma época.</strong> No Diário da Época decide-se pelos outros, de março a setembro. A escolha de março só pesa em agosto.
    </td>
  </tr>
</table>

Cada zona concluída acrescenta uma regra ao cartão “O que fazer”, que se pode partilhar, guardar como imagem ou imprimir.

### Níveis e insígnias

| Nível | Como se chega | O que abre |
|---|---|---|
| **Visitante** | É o ponto de partida | Quiz inicial e parque de merendas, com ajuda |
| **Vigilante** | 40 pontos e o parque de merendas concluído | Campismo, trilho e estrada; feitas as três, a floresta |
| **Guardião** | 240 pontos e as cinco zonas concluídas | Desafio final e Observatório completo |

<table>
  <tr>
    <td width="50%" align="center" valign="top"><img src="pagina/desenhos/insignia-conhecedor-serra.svg" width="76" alt=""><br><strong>Conhecedor da Serra</strong><br>As cinco zonas concluídas e 240 pontos</td>
    <td width="50%" align="center" valign="top"><img src="pagina/desenhos/insignia-estrategista.svg" width="76" alt=""><br><strong>Estrategista Preventivo</strong><br>Todos os desafios de prevenção sem pistas</td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><img src="pagina/desenhos/insignia-observador.svg" width="76" alt=""><br><strong>Observador</strong><br>O Observatório consultado em todas as zonas</td>
    <td width="50%" align="center" valign="top"><img src="pagina/desenhos/insignia-outro-verao.svg" width="76" alt=""><br><strong>Outro Verão</strong><br>Dois finais diferentes no Diário da Época</td>
  </tr>
</table>

### As regras ao pormenor

<details>
<summary><strong>Pontos, pistas e modo difícil</strong> (GDD, capítulos 5 a 7)</summary>

- Cada resposta certa vale 10 Pontos de Vigilância. Um desafio sem pistas dá mais 5, e o modo difícil sem erros também. Conta sempre a melhor tentativa.
- Dois erros seguidos dão uma pista. Quem acerta tudo sem pistas pode repetir em modo difícil, com tempo contado.
- Quem já concluiu as zonas de um nível mas não tem os pontos pode “Avançar sem a pontuação” e ganhá-los depois.

</details>

<details>
<summary><strong>A encosta</strong> (GDD, capítulos 5 a 7)</summary>

São quatro estações e 2 500 € para limpar, plantar autóctones, plantar eucalipto ou vender madeira. No fim, um incêndio vindo da estrada sobe a encosta e o relatório explica, parcela a parcela, porque ardeu ou travou o fogo. Usa as variáveis do Tema 2: risco de incêndio, orçamento disponível e resiliência ecológica.

</details>

<details>
<summary><strong>O Observatório</strong> (GDD, capítulos 5 a 7)</summary>

Mostra o histórico, as causas e o risco estimado de cada zona, decomposto em quatro fatores, com uma frase-resumo no topo: o nível de risco e o fator que mais pesa. Depois de ver o parque de merendas e o trilho, aparece a pergunta “Porque é que o trilho tem mais risco?” (KPI do objetivo 3).

Os valores são ilustrativos. O jogo diz onde encontrar os dados reais (ICNF e IPMA).

</details>

<details>
<summary><strong>O Diário da Época</strong> (GDD, capítulos 9 a 11)</summary>

É uma narrativa ramificada de 13 nós: oito com escolhas, quatro finais e o balanço de setembro. Abre num botão junto ao mapa. Os quatro episódios desbloqueiam-se com o progresso: Vigilante; duas zonas entre campismo, trilho e estrada; a floresta disponível; Guardião. Cada escolha mexe em quatro variáveis (risco, orçamento, resiliência da serra e confiança da comunidade) e não dá pontos.

- **Fator de longo prazo:** plantar a faixa de folhosas em março só muda o risco (−15) e a resiliência (+20) ao entrar no alerta de agosto. Com a faixa, o final é FIM_1 ou FIM_2; sem ela, FIM_3 ou FIM_4. No mapa, a Meia Encosta aparece com as folhosas plantadas e a sua placa.
- **Duas camadas de texto:** o texto curto com a regra prática e, em “Ver os números”, a variação exata e as fontes (ICNF, IPMA). No balanço, a linha do tempo sublinha a decisão de março e há a tabela completa.
- **Ligações ao Bloco 1:** a opção “Mostrar-lhe os números do Observatório” só fica disponível depois de consultar o Observatório; deixar passar o churrasco põe fumo nas janelas da cabine; “Voltar a março” recomeça só o diário.

</details>

<details>
<summary><strong>Como se mede a aprendizagem</strong> (KPI)</summary>

O quiz inicial e o desafio final, “Qual foi a causa?”, têm cinco perguntas cada e são comparados no fim. O cartão “O que fazer” conta quantas vezes é partilhado, guardado ou impresso.

</details>

## Correr no computador

Precisa de Node.js 22.22.2 ou mais recente.

```bash
git clone https://github.com/DinisMiranda/posto-de-vigia.git
cd posto-de-vigia
npm install
npm run dev      # jogo em http://localhost:5173/posto-de-vigia/app/
npm test         # testes das regras, da narrativa, da encosta e dos desenhos
npm run build    # jogo em dist/app/ e página do projeto em dist/
npm run preview  # serve o jogo de dist/app/ localmente
```

O progresso fica guardado no navegador (`localStorage`). O botão “Recomeçar”, no rodapé, apaga-o.

## Como está feito

Vue 3, Pinia e Vue Router, com Vite. Testes com Vitest.

**Os desenhos do jogo são todos feitos em código, sem imagens.** A abertura, a paisagem do mapa e os fundos das cenas são desenhados em Canvas 2D; as zonas, os objetos em que se toca, as insígnias e os gráficos são SVG. O visual segue os cartazes de serigrafia dos parques naturais: tintas lisas, formas cortadas à faca, um lado à luz e outro à sombra. A letra é a National Park, do Google Fonts.

```
docs/              imagens deste README
pagina/            página do projeto (raiz do GitHub Pages), com capturas, vídeo e GDD
  desenhos/        desenhos da página, exportados do jogo
src/
  cena/            abertura em canvas: serra, torre, vigia, fogo e câmara
  components/      painel do vigia, mapa, desafios, insígnias, avisos
    cena/          símbolos em que se toca nas cenas dos desafios
  desenho/         motor de desenho: recorte das formas, tintas, grão e cada peça
  dados/           conteúdos em JSON: zonas, desafios, quiz, observatório, narrativa
  estilos/         cores, letra e cortes da interface
  logica/          regras (níveis, desbloqueios, insígnias), encosta e narrativa
  stores/          vigia.js (GDD, secção 7.2) e epoca.js (secção 11.1)
  views/           mapa, zona, desafio, quiz, observatório, cartão, diário
tests/             testes em Vitest
versoes/           os dois visuais anteriores; não são testados nem publicados
```

Os conteúdos estão separados do código, em `src/dados/`: para mudar uma pergunta ou um desafio não é preciso mexer nos componentes. A narrativa do Diário está em `src/dados/narrativa.json`, no mesmo formato.

<details>
<summary><strong>Estado global</strong> (Pinia)</summary>

| Variável | Tipo | Valor inicial | Ações |
|---|---|---|---|
| `zonas` | Array de objetos | 5 zonas; só a 1.ª aberta | `abrirZona(id)`, `concluirZona(id)` |
| `pontosVigilancia` | Number | 0 | `adicionarPontos(valor)` |
| `nivel` | String | `'visitante'` | `atualizarNivel()`, `avancarSemPontuacao()` |
| `desafiosConcluidos` | Array de strings | `[]` | `concluirDesafio(id, resultado)` |
| `insignias` | Array de strings | `[]` | `desbloquearInsignia(id)` |
| `quizInicial` | Number (0-5) ou null | `null` | `registarQuizInicial(acertos)` |
| `riscoPorZona` | Object {zona: 0-100} | calculado | `carregarObservatorio()` |
| `encosta` | Object {orcamento, parcelas, ...} | 2 500 € | `gastar()`, `avancarEstacao()`, `simularVerao()` |
| `resultados` | Object {desafio: {pontos, semPistas, dificil}} | `{}` | `concluirDesafio(...)`: guarda a melhor tentativa |
| `consultasObservatorio` | Object {zona: n.º de consultas} | `{}` | `abrirObservatorio(id)` |
| `avancosSemPontuacao` | Array de strings | `[]` | `avancarSemPontuacao()` |
| `perguntaTrilho` | Object {acertou, fatores, tentativas} ou null | `null` | `responderPerguntaTrilho(fatores)` |

</details>

### Publicação e testes

[![Estado da última publicação](https://github.com/DinisMiranda/posto-de-vigia/actions/workflows/deploy.yml/badge.svg)](https://github.com/DinisMiranda/posto-de-vigia/actions/workflows/deploy.yml)

Cada push para `main` corre os testes, compila e publica no GitHub Pages, pelo workflow `.github/workflows/deploy.yml`. Se algum teste falhar, o site fica como estava. Em *Settings → Pages*, a origem tem de ser “GitHub Actions”.

O endereço base do jogo está em `vite.config.js` (`base: '/posto-de-vigia/app/'`) e a página do projeto é copiada de `pagina/` para a raiz do site. Os links antigos do jogo (`/posto-de-vigia/#/...`) são reencaminhados para `/app/`.

Os testes com IA e com pessoas estão descritos na [página do projeto](https://dinismiranda.github.io/posto-de-vigia/#testes).

## Versões anteriores

- O primeiro protótipo, dez anos a gerir a serra, está na tag [`prototipo-dez-anos`](https://github.com/DinisMiranda/posto-de-vigia/tree/prototipo-dez-anos).
- Os dois visuais anteriores, o de madeira escura e o de desenho animado, estão em [`versoes/`](versoes/), cada um pronto a correr.

## Grupo

Dinis Miranda, André Lemos, José Guimarães e Rodrigo Ferreira.

## Uso de IA

Foi usado o Claude (Anthropic) como apoio à programação do site, à redação de textos e à criação das ilustrações, desenhadas em código. O resultado foi revisto e adaptado pelo grupo, que é responsável pelo conteúdo final.
