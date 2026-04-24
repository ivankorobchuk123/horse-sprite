// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import { store, key } from '@/store'
import '@/assets/styles/main.scss'

createApp(App).use(store, key).mount('#app')
