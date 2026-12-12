
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// configuram react si tailwind css
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
