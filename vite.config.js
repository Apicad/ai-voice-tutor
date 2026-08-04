import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sessionLogPlugin } from './vite-plugin-session-log.js'

export default defineConfig({
  plugins: [react(), sessionLogPlugin()],
  server: { port: 5901 },
  test: { environment: 'node' },
})
