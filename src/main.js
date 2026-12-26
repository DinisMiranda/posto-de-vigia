import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router.js';
import { porTexturas } from './desenho/texturas.js';
import './estilos/base.css';

porTexturas();

createApp(App).use(createPinia()).use(router).mount('#app');
