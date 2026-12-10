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

/** Departamentos del hospital (los elige el cliente al crear un ticket). Compartidos por todas las ticketeras. */
export default function Departamentos({ departamentos }) {
    const { busqueda, setBusqueda, filtrados } = useBusqueda(departamentos, (d) => d.nombre);
    const [modal, setModal] = useState(false);
    const form = useForm({ id: null, nombre: '' });
    const editando = form.data.id !== null;

    const abrir = (departamento = null) => {
        form.clearErrors();
        form.setData({ id: departamento?.id ?? null, nombre: departamento?.nombre ?? '' });
        setModal(true);
    };

    const guardar = (e) => {
        e.preventDefault();
        form.post(route(editando ? 'departamento.edit' : 'departamento.store'), {
            preserveScroll: true,
            onSuccess: () => setModal(false),
        });
    };

    return (
        <AppLayout title="Departamentos">
            <PageHeader
                title="Departamentos"
                description="Departamentos que el cliente elige al crear un ticket. Son compartidos por todas las ticketeras."
                actions={
                    <Button icon="fa-plus" onClick={() => abrir()}>
                        Nuevo departamento
                    </Button>
                }
            />

            <Card padding={false}>
                <div className="border-b border-gray-100 p-4">
                    <SearchInput value={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre" className="max-w-sm" />
                </div>

                {filtrados.length === 0 ? (
                    <EmptyState icon="fa-building" title={busqueda ? 'Ningún departamento coincide con la búsqueda' : 'No hay departamentos cargados'} />
                ) : (
                    <Table>
                        <Table.Head>
                            <Table.Th>Nombre</Table.Th>
                            <Table.Th />
                        </Table.Head>
                        <Table.Body>
                            {filtrados.map((d) => (
                                <Table.Row key={d.id}>
                                    <Table.Td className="font-medium text-gray-900">{d.nombre}</Table.Td>
                                    <Table.Td className="text-right">
                                        <Button size="sm" variant="ghost" icon="fa-pen" onClick={() => abrir(d)}>
                                            Editar
                                        </Button>
                                    </Table.Td>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table>
                )}
            </Card>

            <Modal show={modal} onClose={() => setModal(false)} title={editando ? 'Editar departamento' : 'Nuevo departamento'}>
                <form onSubmit={guardar} className="space-y-4">
                    <Field label="Nombre" htmlFor="nombre" required error={form.errors.nombre}>
                        <Input id="nombre" value={form.data.nombre} onChange={(e) => form.setData('nombre', e.target.value)} maxLength={255} autoFocus />
                    </Field>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setModal(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" icon="fa-check" loading={form.processing} disabled={!form.data.nombre.trim()}>
                            Guardar
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
