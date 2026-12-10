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

/** "fa-house" → "house" (en la base se guarda con el prefijo; en el formulario se escribe sin él) */
const sinPrefijo = (icon) => (icon ?? '').replace(/^fa-/, '');

/** Sub áreas de la ticketera del administrador. */
export default function Areas({ areas }) {
    const { busqueda, setBusqueda, filtrados } = useBusqueda(areas, (a) => a.nombre);
    const [modal, setModal] = useState(false);
    const form = useForm({ id: null, nombre: '', icon: '' });
    const editando = form.data.id !== null;

    const abrir = (area = null) => {
        form.clearErrors();
        form.setData({ id: area?.id ?? null, nombre: area?.nombre ?? '', icon: sinPrefijo(area?.icon) });
        setModal(true);
    };

    const guardar = (e) => {
        e.preventDefault();
        form.post(route(editando ? 'area.edit' : 'area.store'), {
            preserveScroll: true,
            onSuccess: () => setModal(false),
        });
    };

    return (
        <AppLayout title="Sub áreas">
            <PageHeader
                title="Sub áreas"
                description="Áreas de tu ticketera para organizar y asignar los tickets."
                actions={
                    <Button icon="fa-plus" onClick={() => abrir()}>
                        Nueva sub área
                    </Button>
                }
            />

            <Card padding={false}>
                <div className="border-b border-gray-100 p-4">
                    <SearchInput value={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre" className="max-w-sm" />
                </div>

                {filtrados.length === 0 ? (
                    <EmptyState
                        icon="fa-briefcase"
                        title={busqueda ? 'Ninguna sub área coincide con la búsqueda' : 'No hay sub áreas cargadas'}
                        description={busqueda ? null : 'Agregá sub áreas para organizar los tickets.'}
                    />
                ) : (
                    <Table>
                        <Table.Head>
                            <Table.Th className="w-16">Ícono</Table.Th>
                            <Table.Th>Nombre</Table.Th>
                            <Table.Th />
                        </Table.Head>
                        <Table.Body>
                            {filtrados.map((a) => (
                                <Table.Row key={a.id}>
                                    <Table.Td>
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                                            <i className={`fa-solid ${a.icon || 'fa-briefcase'}`} />
                                        </span>
                                    </Table.Td>
                                    <Table.Td className="font-medium text-gray-900">{a.nombre}</Table.Td>
                                    <Table.Td className="text-right">
                                        <Button size="sm" variant="ghost" icon="fa-pen" onClick={() => abrir(a)}>
                                            Editar
                                        </Button>
                                    </Table.Td>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table>
                )}
            </Card>

            <Modal show={modal} onClose={() => setModal(false)} title={editando ? 'Editar sub área' : 'Nueva sub área'}>
                <form onSubmit={guardar} className="space-y-4">
                    <Field label="Nombre" htmlFor="nombre" required error={form.errors.nombre}>
                        <Input id="nombre" value={form.data.nombre} onChange={(e) => form.setData('nombre', e.target.value)} maxLength={255} autoFocus />
                    </Field>

                    <Field
                        label="Ícono"
                        htmlFor="icon"
                        error={form.errors.icon}
                        hint={
                            <>
                                Buscá un ícono gratuito en{' '}
                                <a href="https://fontawesome.com/v6/search?o=r&m=free" target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                                    fontawesome.com
                                </a>{' '}
                                y escribí su nombre (ej. <code>house</code>, <code>user-doctor</code>).
                            </>
                        }
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-lg text-brand-600">
                                <i className={`fa-solid fa-${form.data.icon || 'briefcase'}`} />
                            </span>
                            <Input
                                id="icon"
                                value={form.data.icon}
                                onChange={(e) => form.setData('icon', sinPrefijo(e.target.value.trim().toLowerCase()))}
                                placeholder="briefcase"
                                maxLength={50}
                            />
                        </div>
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
