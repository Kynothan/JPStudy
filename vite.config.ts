import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { copyFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))

// Le site est servi depuis https://kynothan.github.io/JPStudy/
// Le base doit correspondre au nom du dépôt GitHub.
export default defineConfig({
  base: '/JPStudy/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // GitHub Pages n'a pas de réécriture serveur : on copie index.html en
      // 404.html pour que les liens directs (/JPStudy/practice, etc.) chargent
      // l'application, qui lit ensuite la route dans l'URL.
      name: 'spa-fallback-404',
      apply: 'build',
      closeBundle() {
        const outDir = resolve(root, 'dist')
        const index = resolve(outDir, 'index.html')
        if (existsSync(index)) {
          copyFileSync(index, resolve(outDir, '404.html'))
        }
      },
    },
  ],
})
