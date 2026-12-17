/// <reference types="vitest/config" />
import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  // The desk API (desk/api/http.py, not built yet) will sit behind /api on 127.0.0.1.
  // TERMINAL_PORT / API_URL: run a second copy (e.g. against no desk) beside the usual one.
  server: { port: Number(process.env.TERMINAL_PORT ?? 5181), strictPort: true, proxy: { '/api': process.env.API_URL ?? 'http://127.0.0.1:8765' } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
