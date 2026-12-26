import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// A raiz do GitHub Pages (https://dinismiranda.github.io/posto-de-vigia/) é a página
// de apresentação do projeto, na pasta pagina/. O jogo fica em /app/.
// As versões anteriores do visual, em versoes/, ficam guardadas: não se publicam nem se testam daqui.
export default defineConfig({
  base: '/posto-de-vigia/app/',
  plugins: [vue()],
  optimizeDeps: {
    entries: ['index.html'],
  },
  build: {
    outDir: 'dist/app',
  },
  test: {
    environment: 'jsdom',
    dir: 'tests',
  },
});
