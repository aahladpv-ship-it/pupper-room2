import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['.csb.app', '.codesandbox.io'],
    host: true,
    hmr: { protocol: 'ws' }
  },
  preview: {
    allowedHosts: ['.csb.app', '.codesandbox.io'],
    host: true
  }
})
