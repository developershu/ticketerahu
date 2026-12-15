import { router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import { Select } from '@/Components/Form';
import TicketList from '@/Components/Tickets/TicketList';

/**
 * Listado de tickets de la ticketera del staff.
 * filtroActivo: texto cuando se llegó desde una tarjeta del inicio (un estado o una sub área).
 * anio / anios / mostrarAnio: los tickets cerrados se ven por año de creación; el selector cambia de año.
 */
export default function Index({ tickets, filtros, filtroActivo, anio, anios, mostrarAnio }) {
    // Pide la misma pantalla con otro año (?anio=2025)
    const cambiarAnio = (e) => router.get(window.location.pathname, { anio: e.target.value }, { preserveScroll: true });

    return (
        <AppLayout title="Tickets" wide>
            <PageHeader
                title={filtroActivo ? `Tickets: ${filtroActivo}` : 'Tickets'}
                description={
                    (filtroActivo ? 'Mostrando solo los tickets de esta categoría.' : 'Todos los tickets de tu ticketera.') +
                    (mostrarAnio ? ` Los cerrados se muestran por año de creación.` : '')
                }
                actions={
                    <>
                        {mostrarAnio && (
                            <Select
                                value={String(anio)}
                                onChange={cambiarAnio}
                                options={anios.map((a) => ({ value: String(a), label: `Cerrados de ${a}` }))}
                                aria-label="Año de los tickets cerrados"
                                className="w-auto"
                            />
                        )}
                        {filtroActivo && (
                            <Button variant="secondary" icon="fa-list" href={route('ticket.dashboard')}>
                                Ver todos
                            </Button>
                        )}
                    </>
                }
            />

            <Card padding={false}>
                <TicketList tickets={tickets} filtros={filtros} emptyTitle="No hay tickets para mostrar" />
            </Card>
        </AppLayout>
    );
}
