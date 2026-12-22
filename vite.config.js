import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset paths work on Vercel/Netlify roots and GitHub Pages subpaths alike.
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
  },
})
