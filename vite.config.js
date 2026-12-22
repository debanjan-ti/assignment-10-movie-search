import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/assignment-10-movie-search/',
  plugins: [react()],
});
