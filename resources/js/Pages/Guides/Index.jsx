import { Link, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Badge from '@/Components/Badge';
import EmptyState from '@/Components/EmptyState';
import GuideIcon from '@/Components/GuideIcon';
import SearchInput, { useBusqueda } from '@/Components/SearchInput';

/** Manual de usuario: guías para todos y, con sesión, también las del staff. */
export default function Index({ guias }) {
    const { auth } = usePage().props;
    const { busqueda, setBusqueda, filtrados } = useBusqueda(guias, (g) => `${g.titulo} ${g.descripcion ?? ''}`);

    // Completas primero, después las rápidas (mismo orden que antes)
    const ordenar = (lista) => [...lista].sort((a, b) => Number(a.rapida) - Number(b.rapida));
    const deStaff = ordenar(filtrados.filter((g) => g.staff));
    const paraUsuarios = ordenar(filtrados.filter((g) => !g.staff));

    return (
        <AppLayout title="Manual de usuario">
            <PageHeader
                title={auth.user ? 'Manual de usuario para el staff' : 'Manual de usuario'}
                description="Guías paso a paso para usar la ticketera."
                actions={<SearchInput value={busqueda} onChange={setBusqueda} placeholder="Buscar en el manual" className="w-72" />}
            />

            {guias.length === 0 ? (
                <Card>
                    <EmptyState icon="fa-book-open" title="Todavía no hay guías cargadas" />
                </Card>
            ) : filtrados.length === 0 ? (
                <Card>
                    <EmptyState icon="fa-magnifying-glass" title="Ninguna guía coincide con la búsqueda" />
                </Card>
            ) : (
                <div className="space-y-10">
                    {/* Los títulos de sección solo tienen sentido cuando se ven los dos grupos (staff con sesión) */}
                    <Seccion titulo={auth.user ? 'Para el staff' : null} guias={deStaff} />
                    <Seccion titulo={auth.user && deStaff.length > 0 ? 'Para usuarios' : null} guias={paraUsuarios} />
                </div>
            )}
        </AppLayout>
    );
}

function Seccion({ titulo, guias }) {
    if (guias.length === 0) return null;

    return (
        <section>
            {titulo && <h2 className="mb-4 text-lg font-semibold text-gray-900">{titulo}</h2>}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {guias.map((g) => (
                    <Link
                        key={g.id}
                        href={route('guide.view_guide', { id: g.id })}
                        className="group flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
                    >
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl text-brand-600 group-hover:bg-brand-100">
                                <GuideIcon html={g.icono} />
                            </span>
                            <Badge color={g.rapida ? 'green' : 'blue'}>{g.rapida ? 'Guía rápida' : 'Guía completa'}</Badge>
                        </div>
                        <h3 className="font-semibold text-gray-900">{g.titulo}</h3>
                        {g.descripcion && <p className="mt-1 text-sm leading-6 text-gray-500">{g.descripcion}</p>}
                    </Link>
                ))}
            </div>
        </section>
    );
}
