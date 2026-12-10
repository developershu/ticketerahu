import './bootstrap';
import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

createInertiaApp({
    title: (title) => (title ? `${title} - Ticketera HU` : 'Ticketera HU'),

    // Cada controlador hace Inertia::render('Carpeta/Pagina'); acá se busca resources/js/Pages/Carpeta/Pagina.jsx.
    // Sin { eager: true }: cada página se descarga recién cuando se visita (el editor de texto, por ejemplo,
    // solo se baja en las pantallas que lo usan).
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        const page = pages[`./Pages/${name}.jsx`];
        if (!page) {
            throw new Error(`No existe la página de React: resources/js/Pages/${name}.jsx`);
        }
        return page();
    },

    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },

    progress: {
        color: '#2563eb',
    },
});
