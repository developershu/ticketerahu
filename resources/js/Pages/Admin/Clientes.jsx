import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Modal from '@/Components/Modal';
import Table from '@/Components/Table';
import EmptyState from '@/Components/EmptyState';
import SearchInput, { useBusqueda } from '@/Components/SearchInput';
import { Field, Input } from '@/Components/Form';
import EmailInstitucionalInput, { emailCompleto, esEmailInstitucionalValido } from '@/Components/Tickets/EmailInstitucionalInput';

// La lista puede ser larga: se dibujan como máximo estas filas (la búsqueda sigue mirando todas)
const MAX_FILAS = 200;

/** Correos institucionales habilitados para crear tickets. Compartidos por todas las ticketeras. */
export default function Clientes({ clientes }) {
    const { busqueda, setBusqueda, filtrados } = useBusqueda(clientes, (c) => `${c.name ?? ''} ${c.surname ?? ''} ${c.email}`);
    const [modal, setModal] = useState(false);
    const [errorEmail, setErrorEmail] = useState(null);
    const form = useForm({ nombre: '', apellido: '', email: '' });

    // El formulario guarda solo "nombre.apellido"; al enviar se agrega el dominio
    form.transform((data) => ({ ...data, email: emailCompleto(data.email) }));

    const abrir = () => {
        form.reset();
        form.clearErrors();
        setErrorEmail(null);
        setModal(true);
    };

    const guardar = (e) => {
        e.preventDefault();
        if (!esEmailInstitucionalValido(form.data.email)) {
            setErrorEmail('El email debe tener el formato nombre.apellido');
            return;
        }
        setErrorEmail(null);
        form.post(route('cliente.store'), { preserveScroll: true, onSuccess: () => setModal(false) });
    };

    const visibles = filtrados.slice(0, MAX_FILAS);

    return (
        <AppLayout title="Correos institucionales">
            <PageHeader
                title="Correos institucionales"
                description="Emails habilitados para crear tickets. Son compartidos por todas las ticketeras."
                actions={
                    <Button icon="fa-plus" onClick={abrir}>
                        Nuevo correo
                    </Button>
                }
            />

            <Card padding={false}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4">
                    <SearchInput value={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre o email" className="w-full max-w-sm" />
                    <span className="text-xs text-gray-500">
                        {filtrados.length > MAX_FILAS
                            ? `Mostrando ${MAX_FILAS} de ${filtrados.length}: usá el buscador para encontrar el resto`
                            : `${filtrados.length} de ${clientes.length} correos`}
                    </span>
                </div>

                {visibles.length === 0 ? (
                    <EmptyState icon="fa-envelope" title={busqueda ? 'Ningún correo coincide con la búsqueda' : 'No hay correos cargados'} />
                ) : (
                    <Table>
                        <Table.Head>
                            <Table.Th>Nombre</Table.Th>
                            <Table.Th>Email</Table.Th>
                        </Table.Head>
                        <Table.Body>
                            {visibles.map((c) => (
                                <Table.Row key={c.id}>
                                    <Table.Td className="font-medium text-gray-900">
                                        {[c.name, c.surname].filter(Boolean).join(' ') || <span className="text-gray-400">Sin nombre</span>}
                                    </Table.Td>
                                    <Table.Td>{c.email}</Table.Td>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table>
                )}
            </Card>

            <Modal show={modal} onClose={() => setModal(false)} title="Nuevo correo institucional">
                <form onSubmit={guardar} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Nombre" htmlFor="nombre" required error={form.errors.nombre}>
                            <Input id="nombre" value={form.data.nombre} onChange={(e) => form.setData('nombre', e.target.value)} maxLength={50} autoFocus />
                        </Field>
                        <Field label="Apellido" htmlFor="apellido" required error={form.errors.apellido}>
                            <Input id="apellido" value={form.data.apellido} onChange={(e) => form.setData('apellido', e.target.value)} maxLength={50} />
                        </Field>
                    </div>
                    <Field label="Email institucional" htmlFor="email" required error={errorEmail ?? form.errors.email}>
                        <EmailInstitucionalInput
                            id="email"
                            value={form.data.email}
                            onChange={(v) => form.setData('email', v)}
                            invalid={Boolean(errorEmail ?? form.errors.email)}
                        />
                    </Field>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setModal(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" icon="fa-check" loading={form.processing}>
                            Agregar
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
