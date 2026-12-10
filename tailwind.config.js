import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                // Manual de Marca HU: tipografía Montserrat (regular, semibold y black)
                sans: ['Montserrat', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                // Manual de Marca HU – Color principal: Pantone 2955 C, #003764 (brand-600).
                // Los demás tonos se derivan de ese color para fondos, bordes y estados (hover, foco).
                brand: {
                    50: '#eef4fa',
                    100: '#d5e3f1',
                    200: '#aec8e3',
                    300: '#7ea6d0',
                    400: '#4b7fb6',
                    500: '#1f5a94',
                    600: '#003764',
                    700: '#002f56',
                    800: '#002747',
                    900: '#001f39',
                    950: '#00152a',
                },
                // Manual de Marca HU – Color secundario: Pantone 465 M, #C7A36E (accent-400).
                // Uso decorativo (líneas, detalles). Para texto sobre blanco usar accent-700 o más oscuro.
                accent: {
                    50: '#faf6ef',
                    100: '#f3ead9',
                    200: '#e7d4b3',
                    300: '#d9bb8b',
                    400: '#c7a36e',
                    500: '#b58a4f',
                    600: '#9a7140',
                    700: '#7c5a35',
                    800: '#5f452b',
                    900: '#463322',
                },
                // Manual de Marca HU – Texto del logotipo: #59595b
                ink: '#59595b',
            },
        },
    },

    plugins: [forms],
};
