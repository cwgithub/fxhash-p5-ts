import { defineConfig } from 'vite'
import checker from 'vite-plugin-checker'

// Vite will bundle everything into /dist ready to zip for fxhash.
export default defineConfig({
  plugins: [
    // Live TypeScript checking in dev (doesn't block HMR)
    checker({
      typescript: true
      // You can add ESLint later:
      // eslint: { lintCommand: 'eslint "./src/**/*.{ts,tsx}"' }
    })
  ],
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: '.',
    rollupOptions: {
      output: {
        // fxhash wants flat names (no hashes/subfolders)
        entryFileNames: 'index.js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name][extname]'
      }
    }
  }
})
