import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import EmptyState from '@/Components/EmptyState';
import TicketList from '@/Components/Tickets/TicketList';
import EmailInstitucionalInput, { emailCompleto, esEmailInstitucionalValido, parteLocal } from '@/Components/Tickets/EmailInstitucionalInput';
import { InputError } from '@/Components/Form';

/** Consulta pública de tickets por email institucional. */
export default function MyTickets({ email, buscado, tickets, filtros }) {
    const { auth } = usePage().props;
    const [local, setLocal] = useState(parteLocal(email));
    const [error, setError] = useState(null);
    const [buscando, setBuscando] = useState(false);

    const buscar = (e) => {
        e.preventDefault();
        if (!esEmailInstitucionalValido(local)) {
            setError('El email debe tener el formato nombre.apellido');
            return;
        }
        setError(null);
        router.get(
            route('ticket.show'),
            { email: emailCompleto(local) },
            { preserveState: true, onStart: () => setBuscando(true), onFinish: () => setBuscando(false) }
        );
    };

    // Botón "Cerrar" en cada ticket: solo para el staff logueado, igual que antes
    const cerrar = (ticket) => {
        if (!confirm(`¿Cerrar el ticket #${ticket.id}?`)) return;
        router.post(route('ticket.close', { id: ticket.id }));
    };
    const actions = auth.user
        ? (ticket) =>
              ticket.estado?.id !== 4 && (
                  <Button size="sm" variant="danger" icon="fa-clipboard-check" onClick={() => cerrar(ticket)}>
                      Cerrar
                  </Button>
              )
        : null;

    return (
        <AppLayout title="Mis tickets">
            <PageHeader title="Mis tickets" description="Ingresá tu email institucional para ver los tickets que enviaste." />

            <Card className="mb-6">
                <form onSubmit={buscar} className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="flex-1">
                        <EmailInstitucionalInput value={local} onChange={setLocal} invalid={Boolean(error)} aria-label="Email institucional" />
                        <InputError message={error} />
                    </div>
                    <Button type="submit" icon="fa-magnifying-glass" loading={buscando}>
                        Buscar
                    </Button>
                </form>
            </Card>

            {buscado && (
                <Card padding={false}>
                    {tickets.length === 0 ? (
                        <EmptyState
                            icon="fa-ticket"
                            title="No se encontraron tickets"
                            description={`No hay tickets enviados desde ${email}.`}
                            action={
                                <Button href={route('ticketera.dashboard')} icon="fa-plus">
                                    Crear un ticket
                                </Button>
                            }
                        />
                    ) : (
                        <TicketList key={email} tickets={tickets} filtros={filtros} actions={actions} showCliente={false} />
                    )}
                </Card>
            )}
        </AppLayout>
    );
}
