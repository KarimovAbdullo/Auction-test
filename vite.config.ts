import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // lottie-react has no "exports" map, so bundlers fall back to its
      // "browser" (UMD) field, which double-wraps the default export under
      // esbuild's CJS interop. Point directly at the real ESM build instead.
      'lottie-react': 'lottie-react/build/index.es.js',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
  },
})
