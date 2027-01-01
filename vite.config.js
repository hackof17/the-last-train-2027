import { defineConfig } from 'vite'
export default defineConfig(({ mode }) => {
  const card = mode === 'card'
  return {
    base: './',
    build: {
      outDir: card ? 'dist/greeting' : 'dist',
      rollupOptions: { input: card ? 'card.html' : 'index.html' },
      modulePreload: false,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 650,
    },
  }
})
