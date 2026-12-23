import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [tailwindcss(), react(), vue(), svelte()],
  build: {
    outDir: 'dist',
    rolldownOptions: {
      input: ['demo/index.html', 'demo/components.html', ...['html', 'react', 'vue', 'svelte'].map((name) => `tests/frameworks/${name}.html`)],
    },
  },
})
