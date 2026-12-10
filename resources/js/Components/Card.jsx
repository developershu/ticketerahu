/**
 * Contenedor blanco con borde y sombra suave. Opcionalmente con título y acciones a la derecha.
 *
 * <Card title="Datos del ticket" actions={<Button>Editar</Button>}>...</Card>
 */
export default function Card({ title = null, subtitle = null, actions = null, padding = true, className = '', children }) {
    return (
        <section className={`rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}>
            {(title || actions) && (
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
                    <div>
                        {title && <h2 className="text-base font-semibold text-gray-900">{title}</h2>}
                        {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
                    </div>
                    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                </header>
            )}
            <div className={padding ? 'p-5' : ''}>{children}</div>
        </section>
    );
}
