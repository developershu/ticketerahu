import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                // Punto de entrada de React (páginas Inertia)
                'resources/js/app.jsx',
            ],
            refresh: true,
        }),
        react(),
    ],
});
