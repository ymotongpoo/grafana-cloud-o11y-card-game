/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    allowedHosts: ['gb500tt.local'],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
