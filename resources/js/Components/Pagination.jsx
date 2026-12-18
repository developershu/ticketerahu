/** Páginas a mostrar: siempre la primera y la última, y las vecinas de la actual. null = "…" */
function paginasVisibles(actual, total) {
    const paginas = [];
    for (let p = 1; p <= total; p++) {
        if (p === 1 || p === total || Math.abs(p - actual) <= 1) {
            paginas.push(p);
        } else if (paginas[paginas.length - 1] !== null) {
            paginas.push(null);
        }
    }
    return paginas;
}

const base = 'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition';

/**
 * Paginación de una lista que ya está cargada en el navegador.
 * No se muestra si todo entra en una página.
 *
 * <Pagination pagina={1} porPagina={20} total={130} onChange={setPagina} />
 */
export default function Pagination({ pagina, porPagina, total, onChange }) {
    const ultima = Math.ceil(total / porPagina);
    if (ultima <= 1) return null;

    const flecha = (destino, icono, texto) => (
        <button
            type="button"
            onClick={() => onChange(destino)}
            disabled={destino < 1 || destino > ultima}
            aria-label={texto}
            className={`${base} text-ink hover:bg-gray-100 disabled:pointer-events-none disabled:opacity-30`}
        >
            <i className={`fa-solid ${icono} text-xs`} />
        </button>
    );

    return (
        <nav aria-label="Paginación" className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row">
            <p className="text-xs text-gray-500">
                Mostrando {(pagina - 1) * porPagina + 1} a {Math.min(pagina * porPagina, total)} de {total}
            </p>
            <div className="flex items-center gap-1">
                {flecha(pagina - 1, 'fa-chevron-left', 'Página anterior')}
                {paginasVisibles(pagina, ultima).map((p, i) =>
                    p === null ? (
                        <span key={`puntos-${i}`} className="px-1 text-sm text-gray-400">
                            …
                        </span>
                    ) : (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onChange(p)}
                            aria-label={`Página ${p}`}
                            aria-current={p === pagina ? 'page' : undefined}
                            className={`${base} ${p === pagina ? 'bg-brand-600 text-white' : 'text-ink hover:bg-gray-100'}`}
                        >
                            {p}
                        </button>
                    )
                )}
                {flecha(pagina + 1, 'fa-chevron-right', 'Página siguiente')}
            </div>
        </nav>
    );
}
