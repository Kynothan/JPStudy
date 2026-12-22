import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Le site est servi depuis https://kynothan.github.io/JPStudy/
// Le base doit correspondre au nom du dépôt GitHub.
export default defineConfig({
  base: '/JPStudy/',
  plugins: [react(), tailwindcss()],
})
