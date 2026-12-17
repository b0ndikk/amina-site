import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { roomSyncPlugin } from './server/roomSyncPlugin';

export default defineConfig({
  plugins: [react(), tailwindcss(), roomSyncPlugin()],
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
