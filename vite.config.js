import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // api.kimi.ai no envía cabeceras CORS: el modo "Kimi Code (suscripción)" del
      // paso IA sale a través de este proxy del server local de la app.
      '/kimi-code': {
        target: 'https://api.kimi.ai',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/kimi-code/, '/coding/v1'),
      },
    },
  },
})
