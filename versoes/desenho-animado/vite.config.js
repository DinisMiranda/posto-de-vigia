import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// A raiz do GitHub Pages (https://dinismiranda.github.io/posto-de-vigia/) é a página
// de apresentação do projeto, na pasta pagina/. O jogo fica em /app/.
export default defineConfig({
  base: '/posto-de-vigia/app/',
  plugins: [vue()],
  build: {
    outDir: 'dist/app',
  },
  test: {
    environment: 'jsdom',
  },
});
