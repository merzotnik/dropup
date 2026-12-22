import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Конфігурація Vite: підключаємо підтримку React.
export default defineConfig({
  plugins: [react()],
  base: '/dropup/',
  server: {
    proxy: { '/api': 'http://localhost:3000' },
  },
})
