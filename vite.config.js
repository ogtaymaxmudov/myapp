import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:3001', configure: proxy => { proxy.on('proxyReq', (proxyReq, req) => { proxyReq.setHeader('host', req.headers.host) }) } } } },
})
