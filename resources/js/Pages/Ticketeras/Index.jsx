import { Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';

/** Pantalla pública de inicio: el usuario elige a qué área (ticketera) le envía el ticket. */
export default function Index({ ticketeras }) {
    return (
        <AppLayout title="Nuevo ticket">
            <PageHeader title="¿A qué área necesitás enviar tu pedido?" description="Elegí una ticketera para crear un nuevo ticket." />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ticketeras.map((t) => (
                    <Link
                        key={t.id}
                        href={route('ticket.create', { id: t.id })}
                        className="group flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
                    >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                            <i className={`fa-solid ${t.icono} text-xl`} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-semibold text-gray-900">{t.titulo}</h2>
                            {t.descripcion && <p className="mt-1 text-sm text-gray-500">{t.descripcion}</p>}
                        </div>
                        <i className="fa-solid fa-chevron-right ml-auto self-center text-sm text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
                    </Link>
                ))}
            </div>
        </AppLayout>
    );
}
