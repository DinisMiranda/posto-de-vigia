# Posto de Vigia

Portal web de sensibilização para os incêndios florestais, centrado no Parque Natural da Serra da Estrela. Projeto da UC de Gamificação e Narrativas Interativas (Licenciatura em Tecnologias e Desenvolvimento Web), Tema 2: Gestão Florestal e Incêndios.

**Página do projeto:** https://dinismiranda.github.io/posto-de-vigia/
**Jogar:** https://dinismiranda.github.io/posto-de-vigia/app/

## Conceito

A página abre com um dia inteiro no posto de vigia, contado pelo scroll: de manhã vê-se o parque todo, ao fim da tarde uma fogueira mal apagada no parque de merendas começa um incêndio. Depois entra-se na cabine, onde está a carta do parque com cinco zonas. Todas ficam dentro do parque e cada uma ensina uma causa humana de incêndio:

| Zona | Causa | Desafios |
|---|---|---|
| Parque de merendas | Fogueiras e churrascos fora dos locais próprios | Cena + decisão (guiado) |
| Parque de campismo | Fogareiros, fogo de campo e lanternas voadoras | Cena + decisão |
| Trilho pedestre | Beatas e lixo, como vidro, deixados no mato | Cena + decisão |
| Estrada do parque | Carros sobre erva seca, faíscas e beatas pela janela | Cena + decisão |
| Floresta de produção | Maquinaria em dias de calor e combustível acumulado | Decisão + gestão da encosta |

### Sistema gamificado (GDD, capítulos 5 a 7)

- **Pontos de Vigilância:** +10 por resposta certa, +5 de bónus por desafio sem pistas, +5 no modo difícil sem erros. Conta sempre a melhor tentativa.
- **Níveis:** Visitante (quiz inicial e parque de merendas guiado) → Vigilante (40 pontos e merendas concluídas; abre campismo, trilho e estrada; depois a floresta) → Guardião (240 pontos e as cinco zonas; abre o desafio final e o Observatório completo). Quem já concluiu as zonas de um nível mas não tem os pontos pode "Avançar sem a pontuação" e ganhá-los depois.
- **Insígnias:** Conhecedor da Serra (cinco zonas e 240 pontos), Estrategista Preventivo (todos os desafios de prevenção sem pistas), Observador (Observatório consultado em todas as zonas), Outro Verão (dois finais diferentes no Diário da Época).
- **Pistas e dificuldade:** dois erros seguidos dão uma pista; quem acerta tudo sem pistas pode repetir em modo difícil, com tempo contado.
- **Encosta:** quatro estações e 2 500 € para limpar, plantar autóctones, plantar eucalipto ou vender madeira. No fim, um incêndio vindo da estrada sobe a encosta e o relatório explica, parcela a parcela, porque ardeu ou travou o fogo. Usa as variáveis do Tema 2: risco de incêndio, orçamento disponível e resiliência ecológica.
- **Medição (KPI):** o quiz inicial e o desafio final "Qual foi a causa?" têm cinco perguntas cada e são comparados no fim; o cartão "O que fazer" conta quantas vezes é partilhado, guardado ou impresso.
- **Observatório:** histórico, causas e risco estimado por zona, decomposto em quatro fatores, com uma frase-resumo no topo de cada zona (nível de risco e o fator que mais pesa). Depois de ver o parque de merendas e o trilho, aparece a pergunta "Porque é que o trilho tem mais risco?" (KPI do objetivo 3). Os valores são ilustrativos e o site diz onde encontrar os dados reais (ICNF e IPMA).

### Diário da Época (GDD, capítulos 9 a 11)

Narrativa ramificada de 13 nós (oito com escolhas, quatro finais e o balanço de setembro), num botão junto ao mapa. Os quatro episódios abrem com o progresso no mapa: Vigilante; duas zonas entre campismo, trilho e estrada; a floresta disponível; Guardião. Cada escolha mexe em quatro variáveis (risco, orçamento, resiliência da serra e confiança da comunidade) e não dá pontos.

- **Fator de longo prazo:** plantar a faixa de folhosas em março só muda o risco (−15) e a resiliência (+20) ao entrar no alerta de agosto. Com a faixa, o final é FIM_1 ou FIM_2; sem ela, FIM_3 ou FIM_4. No mapa, a Meia Encosta aparece com as folhosas plantadas e a sua placa.
- **Duas camadas de texto:** o texto curto com a regra prática e, em "Ver os números", a variação exata e as fontes (ICNF, IPMA). No balanço, a linha do tempo sublinha a decisão de março e há a tabela completa.
- **Ligações ao Bloco 1:** a opção "Mostrar-lhe os números do Observatório" só fica disponível depois de consultar o Observatório; deixar passar o churrasco põe fumo nas janelas da cabine; "Voltar a março" recomeça só o diário.

## Tecnologias

Vue 3, Pinia e Vue Router, com Vite. Testes com Vitest.

Todos os desenhos são feitos em código, sem imagens: a abertura, a paisagem do mapa e os fundos das cenas em Canvas 2D; as zonas, os objetos em que se toca, as insígnias e os gráficos em SVG.

### Visual

O jogo segue os cartazes de serigrafia dos parques naturais: tintas lisas, formas cortadas à faca, um lado à luz e outro à sombra, sem contornos nem degradés. Os títulos são tabuletas de madeira, os botões que levam a outro sítio são setas de trilho e tudo o que se lê está em papel. As cores e os cortes da interface estão em `src/estilos/base.css`; as tintas dos desenhos (dia, tarde e noite) em `src/desenho/tintas.js`. A letra é a National Park, do Google Fonts.

## Instalar e executar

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

O site é publicado no GitHub Pages pelo workflow `.github/workflows/deploy.yml` sempre que há um push para `main` (em *Settings → Pages*, a origem tem de ser "GitHub Actions"). `npm run build` gera o jogo em `dist/app/` (o endereço base está em `vite.config.js`: `base: '/posto-de-vigia/app/'`) e copia a página do projeto, da pasta `pagina/`, para a raiz de `dist/`. Os links antigos do jogo (`/posto-de-vigia/#/...`) são reencaminhados para `/app/`.

O progresso fica guardado no navegador (`localStorage`); o botão "Recomeçar", no rodapé, apaga-o.

## Estrutura

```
pagina/            página do projeto (raiz do GitHub Pages), com as capturas, o vídeo e o GDD
  desenhos/        desenhos da página, exportados do jogo
src/
  cena/            cena de abertura (canvas): serra, torre, vigia, fogo, câmara e respetivo CSS
  components/      painel do vigia, mapa, desafios, insígnias, avisos
    cena/          símbolos em que se toca nas cenas dos desafios
  desenho/         motor de desenho: recorte das formas, tintas, grão do papel e cada peça (árvores, zonas, insígnias, cenários)
  dados/           conteúdos em JSON: zonas, desafios, quiz, observatório, narrativa
  logica/          regras (níveis, desbloqueios, insígnias), simulação da encosta e narrativa
  stores/          vigia.js (GDD, secção 7.2) e epoca.js, o Diário da Época (secção 11.1)
  views/           mapa, zona, desafio, quiz, observatório, cartão, diário
tests/             testes em Vitest
versoes/           os dois visuais anteriores, guardados; não são testados nem publicados
```

Os conteúdos estão separados do código (`src/dados/`); a narrativa do Bloco 2 está em `src/dados/narrativa.json`, no mesmo formato.

### Estado global (Pinia)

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

## Versões anteriores

- O primeiro protótipo (dez anos a gerir a serra) está na tag `prototipo-dez-anos`.
- Os dois visuais anteriores, o de madeira escura e o de desenho animado, estão em `versoes/`, cada um pronto a correr. As instruções estão em [`versoes/README.md`](versoes/README.md).

## Grupo

Dinis Miranda, André Lemos, José Guimarães e Rodrigo Ferreira.

## Uso de IA

Foi usado o Claude (Anthropic) como apoio à programação do site, à redação de textos e à criação das ilustrações, desenhadas em código. O resultado foi revisto e adaptado pelo grupo, que é responsável pelo conteúdo final.
