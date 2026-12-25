
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwind()],
    define: {
      'import.meta.env.API_URL': JSON.stringify(env.API_URL || ''),
    },
  }
})
