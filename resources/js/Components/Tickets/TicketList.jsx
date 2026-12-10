import { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import Table from '@/Components/Table';
import EmptyState from '@/Components/EmptyState';
import { EstadoBadge } from '@/Components/Badge';
import { Input, Select } from '@/Components/Form';
import { formatDateTime, toDateInput } from '@/utils/format';

/**
 * Listado de tickets con filtros. Lo usan "Mis tickets" (público) y el listado del staff.
 * En pantallas grandes se ve como tabla; en el celular, como tarjetas.
 *
 * Props:
 * - tickets: array de TicketModel::toListItem()
 * - filtros: { tiposProblema: [], departamentos: [], estados: [{id, nombre}] }
 * - actions: función opcional (ticket) => JSX para una columna de acciones (ej. botón "Cerrar")
 * - showCliente: mostrar la columna de email del cliente
 *
 * Los filtros funcionan en el navegador sobre los tickets recibidos, igual que antes.
 * La paginación con filtros en el servidor queda para una etapa posterior.
 */
export default function TicketList({ tickets, filtros, actions = null, showCliente = true, emptyTitle = 'No hay tickets', emptyDescription = null }) {
    const [f, setF] = useState({ texto: '', fecha: '', problema: '', departamento: '', estado: '' });
    const set = (key) => (e) => setF((prev) => ({ ...prev, [key]: e.target.value }));

    const hayFiltros = Object.values(f).some(Boolean);

    const filtrados = useMemo(() => {
        const texto = f.texto.trim().toLowerCase().replace(/^#/, '');
        return tickets.filter(
            (t) =>
                (!texto || String(t.id) === texto || (t.asunto ?? '').toLowerCase().includes(texto)) &&
                (!f.fecha || toDateInput(t.created_at) === f.fecha) &&
                (!f.problema || t.tipo_problema === f.problema) &&
                (!f.departamento || t.departamento === f.departamento) &&
                (!f.estado || String(t.estado?.id) === f.estado)
        );
    }, [tickets, f]);

    const goTo = (ticket) => router.visit(route('ticket.gest', { id: ticket.id }));

    if (tickets.length === 0) {
        return <EmptyState icon="fa-ticket" title={emptyTitle} description={emptyDescription} />;
    }

    return (
        <div>
            {/* Filtros */}
            <div className="grid gap-3 border-b border-gray-100 p-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="relative">
                    <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                    <Input value={f.texto} onChange={set('texto')} placeholder="Buscar por N° o asunto" className="pl-8" />
                </div>
                <Input type="date" value={f.fecha} onChange={set('fecha')} aria-label="Fecha" />
                <Select
                    value={f.problema}
                    onChange={set('problema')}
                    placeholder="Todos los problemas"
                    options={filtros.tiposProblema.map((n) => ({ value: n, label: n }))}
                />
                <Select
                    value={f.departamento}
                    onChange={set('departamento')}
                    placeholder="Todos los departamentos"
                    options={filtros.departamentos.map((n) => ({ value: n, label: n }))}
                />
                <Select
                    value={f.estado}
                    onChange={set('estado')}
                    placeholder="Todos los estados"
                    options={filtros.estados.map((e) => ({ value: String(e.id), label: e.nombre }))}
                />
            </div>

            <div className="flex items-center justify-between px-4 py-2 text-xs text-gray-500">
                <span>
                    {filtrados.length} de {tickets.length} tickets
                </span>
                {hayFiltros && (
                    <button
                        type="button"
                        onClick={() => setF({ texto: '', fecha: '', problema: '', departamento: '', estado: '' })}
                        className="font-medium text-brand-600 hover:underline"
                    >
                        Limpiar filtros
                    </button>
                )}
            </div>

            {filtrados.length === 0 ? (
                <EmptyState icon="fa-filter-circle-xmark" title="Ningún ticket coincide con los filtros" />
            ) : (
                <>
                    {/* Escritorio: tabla */}
                    <div className="hidden md:block">
                        <Table>
                            <Table.Head>
                                <Table.Th>N°</Table.Th>
                                <Table.Th>Fecha</Table.Th>
                                <Table.Th>Asunto</Table.Th>
                                {showCliente && <Table.Th>Cliente</Table.Th>}
                                <Table.Th>Problema</Table.Th>
                                <Table.Th>Departamento</Table.Th>
                                <Table.Th>Sub área</Table.Th>
                                <Table.Th>Estado</Table.Th>
                                {actions && <Table.Th />}
                            </Table.Head>
                            <Table.Body>
                                {filtrados.map((t) => (
                                    <Table.Row key={t.id} onClick={() => goTo(t)}>
                                        <Table.Td className="font-semibold text-brand-700">
                                            <Link href={route('ticket.gest', { id: t.id })} onClick={(e) => e.stopPropagation()}>
                                                #{t.id}
                                            </Link>
                                        </Table.Td>
                                        <Table.Td className="whitespace-nowrap text-gray-500">{formatDateTime(t.created_at)}</Table.Td>
                                        <Table.Td className="max-w-xs truncate font-medium text-gray-900">{t.asunto}</Table.Td>
                                        {showCliente && <Table.Td className="whitespace-nowrap">{t.cliente_email}</Table.Td>}
                                        <Table.Td className="whitespace-nowrap">{t.tipo_problema}</Table.Td>
                                        <Table.Td className="whitespace-nowrap">{t.departamento}</Table.Td>
                                        <Table.Td className="whitespace-nowrap">
                                            {t.area ?? <span className="text-gray-400">Sin asignar</span>}
                                        </Table.Td>
                                        <Table.Td>
                                            <EstadoBadge estado={t.estado} />
                                        </Table.Td>
                                        {actions && (
                                            <Table.Td className="text-right" >
                                                <div onClick={(e) => e.stopPropagation()}>{actions(t)}</div>
                                            </Table.Td>
                                        )}
                                    </Table.Row>
                                ))}
                            </Table.Body>
                        </Table>
                    </div>

                    {/* Celular: tarjetas */}
                    <ul className="divide-y divide-gray-100 md:hidden">
                        {filtrados.map((t) => (
                            <li key={t.id} className="space-y-2 px-4 py-3">
                                <Link href={route('ticket.gest', { id: t.id })} className="block space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-semibold text-brand-700">#{t.id}</p>
                                            <p className="text-sm font-medium text-gray-900">{t.asunto}</p>
                                        </div>
                                        <EstadoBadge estado={t.estado} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-gray-500">
                                        <span>
                                            <i className="fa-regular fa-calendar mr-1" />
                                            {formatDateTime(t.created_at)}
                                        </span>
                                        <span className="truncate">
                                            <i className="fa-solid fa-building mr-1" />
                                            {t.departamento}
                                        </span>
                                        {t.tipo_problema && (
                                            <span className="truncate">
                                                <i className="fa-solid fa-triangle-exclamation mr-1" />
                                                {t.tipo_problema}
                                            </span>
                                        )}
                                        {showCliente && (
                                            <span className="col-span-2 truncate">
                                                <i className="fa-solid fa-user mr-1" />
                                                {t.cliente_email}
                                            </span>
                                        )}
                                    </div>
                                </Link>
                                {actions && <div>{actions(t)}</div>}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}
