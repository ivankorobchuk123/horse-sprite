// src/main.ts
// App entry. Order matters: create the app, register the store (with its
// injection key), seed the horse roster synchronously so the first render
// already shows 20 horses, then mount.

import { createApp } from 'vue'
import App from './App.vue'
import { store, key } from '@/store'
import '@/assets/styles/main.scss'

// One-shot seeding per HORSE-01. Synchronous action — no await needed; the
// roster is populated before the first paint.
store.dispatch('horses/seed')

createApp(App).use(store, key).mount('#app')
