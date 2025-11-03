import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { createApp } from 'vue'
import { createLogto, type LogtoConfig } from '@logto/vue'
import './assets/main.css'
import App from './App.vue'
import router from './router'
import { logto } from '@/config'
import { createPinia } from 'pinia'

const app = createApp(App)
const pinia = createPinia()
const config: LogtoConfig = logto;

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.use(createLogto, config);
app.use(pinia);
app.use(router);
app.mount('#app');
