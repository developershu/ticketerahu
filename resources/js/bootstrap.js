import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// La cookie del token CSRF tiene un nombre propio (no "XSRF-TOKEN") porque los otros sistemas
// del servidor comparten las cookies y la pisaban. axios la lee y la manda en X-XSRF-TOKEN.
// Inertia usa esta misma instancia de axios, así que vale para todos los formularios.
window.axios.defaults.xsrfCookieName = document.querySelector('meta[name="xsrf-cookie"]')?.content || 'XSRF-TOKEN';
