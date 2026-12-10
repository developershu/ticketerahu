/**
 * Título de página con descripción y acciones opcionales a la derecha.
 * Manual de Marca HU: título en azul institucional con un detalle en el color secundario (dorado).
 */
export default function PageHeader({ title, description = null, actions = null }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <span className="mb-3 block h-1 w-10 rounded-full bg-accent-400" aria-hidden="true" />
                <h1 className="text-2xl font-bold tracking-tight text-brand-600">{title}</h1>
                {description && <p className="mt-1 text-sm text-ink">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
