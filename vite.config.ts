import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base set for GitHub Pages project site: off-plate.github.io/italy-trip-planner/
export default defineConfig({
  base: '/italy-trip-planner/',
  plugins: [react()],
})
