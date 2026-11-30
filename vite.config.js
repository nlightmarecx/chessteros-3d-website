import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // '/' for a custom domain, '/diym-website/' for nlightmarecx.github.io/diym-website/.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  assetsInclude: ['**/*.glb'],
})
