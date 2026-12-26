import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://ani-kino.wushuo.top',
  integrations: [vue()],
  vite: {
    plugins: [tailwindcss()],
  },
})
