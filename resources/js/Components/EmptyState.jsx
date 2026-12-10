/** Mensaje para listas vacías. <EmptyState icon="fa-ticket" title="No hay tickets" description="..." /> */
export default function EmptyState({ icon = 'fa-inbox', title, description = null, action = null }) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <i className={`fa-solid ${icon} text-xl`} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
            {description && <p className="mt-1 max-w-md text-sm text-gray-500">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
