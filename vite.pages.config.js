import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Only the two demo pages, for https://saifoelloh.github.io/torn-paper-css/: `npm run pages` writes them to pages/.
// The base is relative, so the same files work under any sub-path.
export default defineConfig({
  root: 'demo',
  base: './',
  plugins: [tailwindcss()],
  build: {
    outDir: '../pages',
    emptyOutDir: true,
    rolldownOptions: { input: ['demo/index.html', 'demo/components.html'] },
  },
})
