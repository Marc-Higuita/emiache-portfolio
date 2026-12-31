import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // React first, on its own: otherwise it lands in the 3D chunk and every visit downloads three.js up front
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            { name: 'r3f', test: /node_modules[\\/](three|three-stdlib|@react-three|zustand|its-fine|suspend-react|react-use-measure)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
