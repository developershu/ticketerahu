/**
 * URL de un archivo de /public, igual que asset() de Laravel: asset('images/hu_logo.png').
 *
 * Usa la dirección base que publica @routes (Ziggy), así funciona tanto en la raíz
 * (http://ticketerahu.test) como en una subcarpeta (http://IP/ticketeraHU/public).
 * Escribir src="/images/..." fijo siempre apunta a la raíz del dominio y falla en una subcarpeta.
 */
export function asset(path) {
    // @routes declara "const Ziggy = {...}": un const global no queda en window/globalThis,
    // por eso se lee la variable directamente (typeof evita el error si no existiera).
    // eslint-disable-next-line no-undef
    const url = typeof Ziggy !== 'undefined' ? Ziggy.url : '';
    const base = (url ?? '').replace(/\/+$/, '');
    return `${base}/${String(path).replace(/^\/+/, '')}`;
}
