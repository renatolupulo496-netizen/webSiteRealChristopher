import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        input: [
          'index.html', 'registro-establecimiento.html', 'agenda-tu-cita.html',
          'permiso-acess.html', 'permiso-luae.html', 'permiso-luf.html',
          'salud-ocupacional.html', 'seguridad-trabajo.html', 'consultoria-ambiental.html',
          'faq-sanitaria.html', 'faq-ambiente-trabajo.html', 'faq-seguridad-social.html',
        ],
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy: { '/api/carteras': 'http://127.0.0.1:3847' },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
