# Versões anteriores do visual

O jogo é o mesmo nas três versões; só muda o desenho. A que está publicada, em estilo de cartaz de parque, é a da raiz do repositório. As duas desta pasta ficam guardadas e não são publicadas.

| Pasta | Visual |
|---|---|
| `anterior/` | Madeira escura e abertura em degradés. Esteve publicada até 26 de dezembro de 2026. Inclui a página do projeto dessa altura, em `pagina/`. |
| `desenho-animado/` | Desenho animado, com contorno a tinta e textura de lápis de cera. Não chegou a ser publicada. |

Cada pasta é um projeto completo. Para correr uma delas:

```bash
cd versoes/anterior      # ou versoes/desenho-animado
npm ci
npm run dev              # http://localhost:5173/posto-de-vigia/app/
```

`npm run build` só funciona na `anterior/`, que é a que tem a página do projeto; na `desenho-animado/` usa-se `npx vite build`.
