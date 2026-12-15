import { Link, usePoll } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import EmptyState from '@/Components/EmptyState';

/**
 * Inicio del staff: contadores por estado y tickets abiertos por sub área.
 * Se actualiza solo cada 60 s (antes recargaba la página entera; ahora pide solo los datos).
 */
const CERRADO = 4;

export default function Home({ estados, areas, anio }) {
    usePoll(60000, { only: ['estados', 'areas'] });

    return (
        <AppLayout title="Inicio">
            <PageHeader title="Inicio" description="Resumen de los tickets de tu ticketera. Se actualiza cada minuto." />

            {estados.length === 0 ? (
                <Card className="mb-8">
                    <EmptyState icon="fa-hourglass-end" title="No hay estados cargados" />
                </Card>
            ) : (
                <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {estados.map((estado) => (
                        <Link
                            key={estado.id}
                            href={route('ticket.dashboard', { typeSort: 'estado', id: estado.id })}
                            className="group rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-medium text-gray-700">{estado.nombre}</h2>
                                {estado.icon && <i className={`fa-regular ${estado.icon} text-gray-400 group-hover:text-brand-500`} />}
                            </div>
                            <p className="mt-2 text-3xl font-semibold text-gray-900">{estado.count}</p>
                            {estado.description && <p className="mt-1 text-xs text-gray-500">{estado.description}</p>}
                            {estado.id === CERRADO && <p className="mt-1 text-xs font-medium text-brand-600">Creados en {anio}</p>}
                        </Link>
                    ))}
                </div>
            )}

            <Card title="Sub áreas" subtitle="Tickets abiertos en cada sub área de tu ticketera" padding={false}>
                {areas.length === 0 ? (
                    <EmptyState icon="fa-briefcase" title="No hay sub áreas cargadas" description="Agregá sub áreas para organizar los tickets." />
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {areas.map((area) => (
                            <li key={area.id}>
                                <Link
                                    href={route('ticket.dashboard', { typeSort: 'area', id: area.id })}
                                    className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-gray-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                                            <i className={`fas ${area.icon || 'fa-briefcase'}`} />
                                        </span>
                                        <span className="text-sm font-medium text-gray-900">{area.nombre}</span>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            area.pendientes > 0 ? 'bg-amber-50 text-amber-800' : 'bg-gray-100 text-gray-500'
                                        }`}
                                    >
                                        {area.pendientes} {area.pendientes === 1 ? 'abierto' : 'abiertos'}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </AppLayout>
    );
}
