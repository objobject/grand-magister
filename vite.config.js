import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    base: '/grand-magister/',
    server: {
        host: true, // Listens on all addresses (0.0.0.0)
        port: 5173,
    }
});