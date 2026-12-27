import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode, command, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const local = command === 'serve' && !isPreview
  const fallback = mode === 'development' ? 'http://localhost:7000'
    : mode === 'staging' ? 'http://localhost:7001' : ''
  const value = env.VITE_API_URL || (local ? fallback : '')

  if (!isPreview && value !== '/api') {
    let url: URL
    try {
      url = new URL(value)
    } catch {
      throw new Error('Set VITE_API_URL to the API origin before building or starting Vite.')
    }
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    const allowLocal = local && mode !== 'production' && loopback
    if (url.origin !== value || !['http:', 'https:'].includes(url.protocol) ||
        (!allowLocal && (url.protocol !== 'https:' || loopback)) ||
        /(^|\.)(your-domain\.com|example\.com|localhost)$/.test(url.hostname) && !allowLocal) {
      throw new Error('Use a real HTTPS API origin without credentials, path or trailing slash. Local HTTP is for development only.')
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    // Never auto-publish arbitrary VITE_ values from the host or environment files.
    envPrefix: [],
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(value),
      'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': JSON.stringify(env.VITE_GOOGLE_MAPS_API_KEY || ''),
    },
  }
})
