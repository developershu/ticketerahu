/**
 * Ícono de una guía. En la base se guarda como HTML (ej. <i class="fa-solid fa-ticket"></i>);
 * de ahí se toman solo las clases de Font Awesome para no insertar HTML.
 * Si no hay ícono o no se reconoce, muestra un libro.
 */
export default function GuideIcon({ html, className = '' }) {
    const clases = /class\s*=\s*["']([^"']+)["']/i.exec(html ?? '')?.[1] ?? '';
    const valido = /(^|\s)fa-[a-z0-9-]+/.test(clases);

    return <i className={`${valido ? clases : 'fa-solid fa-book-open'} ${className}`} aria-hidden="true" />;
}
