import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import mkcert from 'vite-plugin-mkcert'

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ...(command === 'serve' && process.env.VITE_HTTPS === 'true' ? [mkcert()] : [])
  ],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'icons-vendor': ['@heroicons/react/24/outline', '@heroicons/react/24/solid'],
          'toast-vendor': ['react-toastify'],
          'pdf-vendor': ['react-pdf'],
          'editor-vendor': ['@tinymce/tinymce-react'],
          'select-vendor': ['react-select']
        }
      }
    }
  }
}))
