import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Header keamanan pendamping untuk dev & preview.
  // shortcut: belum ada CSP script-src karena HMR Vite memakai inline script; pasang CSP berbasis hash di hosting produksi.
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  }
  return {
    plugins: [react()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      port: Number(env.VITE_PORT) || 5173,
      headers,
      open: true,
      // Request /api diteruskan ke backend polis (Tugas 3), jadi tidak ada masalah CORS saat dev.
      proxy: { '/api': { target: env.VITE_API_TARGET || 'http://localhost:3000', changeOrigin: true } },
    },
    preview: { headers },
  }
})
