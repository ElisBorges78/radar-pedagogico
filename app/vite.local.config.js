// Configuração para rodar em máquina física local (sem plataforma hospedada)
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { iconResolver } from './icon-resolver.local.js';

export default defineConfig({
  plugins: [
    iconResolver(),   // resolve imports "icon:nome" usando lucide-react local
    react(),
  ],
  base: '/',
  server: {
    host: '0.0.0.0',   // aceita conexões de toda a rede local da escola
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false,
  },
  build: {
    outDir: 'dist-local',
    emptyOutDir: true,
  },
});
