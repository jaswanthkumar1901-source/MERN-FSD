import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use Exercise 3 locally or set BACKEND_URL to the deployed API origin.
const BACKEND = 'https://mern-fsd-0swx.onrender.com';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': { target: BACKEND, changeOrigin: true } } },
});
