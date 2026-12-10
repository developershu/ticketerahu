import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import TicketList from '@/Components/Tickets/TicketList';

/**
 * Listado de tickets de la ticketera del staff.
 * filtroActivo: texto cuando se llegó desde una tarjeta del inicio (un estado o una sub área).
 */
export default function Index({ tickets, filtros, filtroActivo }) {
    return (
        <AppLayout title="Tickets" wide>
            <PageHeader
                title={filtroActivo ? `Tickets: ${filtroActivo}` : 'Tickets'}
                description={filtroActivo ? 'Mostrando solo los tickets de esta categoría.' : 'Todos los tickets de tu ticketera.'}
                actions={
                    filtroActivo && (
                        <Button variant="secondary" icon="fa-list" href={route('ticket.dashboard')}>
                            Ver todos
                        </Button>
                    )
                }
            />

            <Card padding={false}>
                <TicketList tickets={tickets} filtros={filtros} emptyTitle="No hay tickets para mostrar" />
            </Card>
        </AppLayout>
    );
}
