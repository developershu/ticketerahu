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
    // Las rutas a otros archivos del build que se escriben dentro del JS (precarga de las
    // páginas) se generan relativas al archivo que las pide, no fijas a "/build/...".
    // Así funciona también dentro de una subcarpeta (http://IP/ticketeraHU/public).
    experimental: {
        renderBuiltUrl(filename, { hostType }) {
            if (hostType === 'js') {
                return { relative: true };
            }
            return undefined;
        },
    },
});
