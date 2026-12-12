import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import reveal from './directives/reveal'
import './assets/main.css'

const app = createApp(App)

app.use(router)
// v-reveal：元素进入视口时柔和显现，可传入延迟毫秒数 v-reveal="120"
app.directive('reveal', reveal)

app.mount('#app')
