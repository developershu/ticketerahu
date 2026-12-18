import { useMemo, useRef, useState } from 'react';
import { Link, router, useRemember } from '@inertiajs/react';
import Table from '@/Components/Table';
import EmptyState from '@/Components/EmptyState';
import Pagination from '@/Components/Pagination';
import { EstadoBadge } from '@/Components/Badge';
import { Input, Select } from '@/Components/Form';
import { formatDateTime, sinAcentos, toDateInput } from '@/utils/format';

/** "15/12/26 19:17" → ["15/12/26", "19:17"], para mostrar fecha y hora en dos líneas */
const fechaYHora = (iso) => formatDateTime(iso).split(' ');

const POR_PAGINA = 20;
const SIN_FILTROS = { texto: '', fecha: '', problema: '', departamento: '', estado: '' };

/**
 * Listado de tickets con filtros. Lo usan "Mis tickets" (público) y el listado del staff.
 * En pantallas grandes se ve como tabla; en el celular y la tablet, como tarjetas.
 * La tabla usa columnas de ancho fijo y agrupa datos (asunto + cliente, departamento + problema)
 * para que entre completa sin scroll horizontal; el texto largo pasa a una segunda línea.
 *
 * Props:
 * - tickets: array de TicketModel::toListItem()
 * - filtros: { tiposProblema: [], departamentos: [], estados: [{id, nombre}] }
 * - actions: función opcional (ticket) => JSX para una columna de acciones (ej. botón "Cerrar")
 * - showCliente: mostrar la columna de email del cliente
 *
 * Los filtros funcionan en el navegador sobre todos los tickets recibidos , no solo sobre la página visible.
 * Se muestran de a POR_PAGINA: dibujar miles de filas era lo que hacía lenta la pantalla.
 * El buscador ignora mayúsculas y acentos; los demás filtros van en un panel desplegable
 * y los aplicados se muestran como etiquetas que se pueden quitar.
 * La paginación con filtros en el servidor queda para una etapa posterior.
 */
export default function TicketList({ tickets, filtros, actions = null, showCliente = true, emptyTitle = 'No hay tickets', emptyDescription = null }) {
    // useRemember: al volver atrás desde un ticket se conservan los filtros y la página
    const [f, setFiltros] = useRemember(SIN_FILTROS, 'tickets-filtros');
    const [paginaElegida, setPagina] = useRemember(1, 'tickets-pagina');
    const inicioRef = useRef(null);
    // Cada cambio de filtro vuelve a la primera página
    const setF = (valor) => {
        setFiltros(valor);
        setPagina(1);
    };
    const [panelAbierto, setPanelAbierto] = useState(false);
    const set = (key) => (e) => setF((prev) => ({ ...prev, [key]: e.target.value }));
    const quitar = (key) => setF((prev) => ({ ...prev, [key]: '' }));

    const hayFiltros = Object.values(f).some(Boolean);

    // Filtros del panel que están aplicados, para mostrarlos como etiquetas que se pueden quitar
    const nombreEstado = (id) => filtros.estados.find((e) => String(e.id) === id)?.nombre ?? id;
    const aplicados = [
        f.fecha && { key: 'fecha', label: `Fecha: ${f.fecha.split('-').reverse().join('/')}` },
        f.problema && { key: 'problema', label: `Problema: ${f.problema}` },
        f.departamento && { key: 'departamento', label: `Departamento: ${f.departamento}` },
        f.estado && { key: 'estado', label: `Estado: ${nombreEstado(f.estado)}` },
    ].filter(Boolean);

    const filtrados = useMemo(() => {
        // Sin mayúsculas ni acentos: "medico" encuentra "Médico"
        const texto = sinAcentos(f.texto.trim().toLowerCase().replace(/^#/, ''));
        const contiene = (valor) => sinAcentos((valor ?? '').toLowerCase()).includes(texto);
        return tickets.filter(
            (t) =>
                (!texto || String(t.id) === texto || contiene(t.asunto) || (showCliente && contiene(t.cliente_email))) &&
                (!f.fecha || toDateInput(t.created_at) === f.fecha) &&
                (!f.problema || t.tipo_problema === f.problema) &&
                (!f.departamento || t.departamento === f.departamento) &&
                (!f.estado || String(t.estado?.id) === f.estado)
        );
    }, [tickets, f, showCliente]);

    // Si la lista se achicó (ej. se cerró un ticket), no quedar en una página que ya no existe
    const pagina = Math.min(paginaElegida, Math.max(1, Math.ceil(filtrados.length / POR_PAGINA)));
    const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
    const cambiarPagina = (p) => {
        setPagina(p);
        inicioRef.current?.scrollIntoView({ block: 'start' });
    };

    const goTo = (ticket) => router.visit(route('ticket.gest', { id: ticket.id }));

    if (tickets.length === 0) {
        return <EmptyState icon="fa-ticket" title={emptyTitle} description={emptyDescription} />;
    }

    return (
        // scroll-mt: al cambiar de página, deja lugar para la barra de navegación fija
        <div ref={inicioRef} className="scroll-mt-24">
            {/* Buscador + botón que despliega los filtros */}
            <div className="space-y-3 border-b border-gray-100 p-4">
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
                        <Input
                            value={f.texto}
                            onChange={set('texto')}
                            placeholder={showCliente ? 'Buscar por N°, asunto o correo' : 'Buscar por N° o asunto'}
                            className="pl-8 pr-8"
                        />
                        {f.texto && (
                            <button
                                type="button"
                                onClick={() => quitar('texto')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 px-1 text-gray-400 hover:text-gray-600"
                                aria-label="Borrar búsqueda"
                            >
                                <i className="fa-solid fa-xmark text-sm" />
                            </button>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setPanelAbierto((v) => !v)}
                        aria-expanded={panelAbierto}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition ${
                            panelAbierto || aplicados.length
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-gray-300 bg-white text-ink hover:border-brand-600 hover:text-brand-700'
                        }`}
                    >
                        <i className="fa-solid fa-sliders text-xs" />
                        <span className="hidden sm:inline">Filtros</span>
                        {aplicados.length > 0 && (
                            <span className="rounded-full bg-brand-600 px-1.5 text-xs leading-5 text-white">{aplicados.length}</span>
                        )}
                    </button>
                </div>

                {panelAbierto && (
                    <div className="grid gap-3 rounded-xl bg-gray-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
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
                )}

                {/* Solo los filtros aplicados, cada uno se quita con la X */}
                {aplicados.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {aplicados.map((a) => (
                            <span
                                key={a.key}
                                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100"
                            >
                                {a.label}
                                <button
                                    type="button"
                                    onClick={() => quitar(a.key)}
                                    className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-brand-100"
                                    aria-label={`Quitar ${a.label}`}
                                >
                                    <i className="fa-solid fa-xmark text-[10px]" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between px-4 py-2 text-xs text-gray-500">
                <span>
                    {hayFiltros ? `${filtrados.length} de ${tickets.length} tickets` : `${tickets.length} tickets`}
                </span>
                {hayFiltros && (
                    <button type="button" onClick={() => setF(SIN_FILTROS)} className="font-medium text-brand-600 hover:underline">
                        Limpiar filtros
                    </button>
                )}
            </div>

            {filtrados.length === 0 ? (
                <EmptyState icon="fa-filter-circle-xmark" title="Ningún ticket coincide con los filtros" />
            ) : (
                <>
                    {/* Escritorio: tabla */}
                    <div className="hidden lg:block">
                        <Table fixed>
                            <Table.Head>
                                <Table.Th className="w-20">N°</Table.Th>
                                <Table.Th className="w-24">Fecha</Table.Th>
                                <Table.Th>{showCliente ? 'Asunto / Cliente' : 'Asunto'}</Table.Th>
                                <Table.Th className="w-[22%]">Departamento / Problema</Table.Th>
                                <Table.Th className="w-[14%]">Sub área</Table.Th>
                                <Table.Th className="w-48">Estado</Table.Th>
                                {actions && <Table.Th className="w-32" />}
                            </Table.Head>
                            <Table.Body>
                                {visibles.map((t) => {
                                    const [fecha, hora] = fechaYHora(t.created_at);
                                    return (
                                    <Table.Row key={t.id} onClick={() => goTo(t)}>
                                        <Table.Td className="align-top font-semibold text-brand-700">
                                            <Link href={route('ticket.gest', { id: t.id })} onClick={(e) => e.stopPropagation()}>
                                                #{t.id}
                                            </Link>
                                        </Table.Td>
                                        <Table.Td className="align-top text-gray-500">
                                            <span className="block">{fecha}</span>
                                            <span className="block text-xs text-gray-400">{hora}</span>
                                        </Table.Td>
                                        <Table.Td className="align-top">
                                            {/* Hasta 2 líneas; el texto completo aparece al pasar el mouse */}
                                            <span className="line-clamp-2 break-words font-medium text-gray-900" title={t.asunto}>
                                                {t.asunto}
                                            </span>
                                            {showCliente && (
                                                <span className="mt-0.5 block truncate text-xs text-gray-500" title={t.cliente_email}>
                                                    {t.cliente_email}
                                                </span>
                                            )}
                                        </Table.Td>
                                        <Table.Td className="align-top">
                                            <span className="block break-words">{t.departamento}</span>
                                            {t.tipo_problema && <span className="mt-0.5 block break-words text-xs text-gray-500">{t.tipo_problema}</span>}
                                        </Table.Td>
                                        <Table.Td className="align-top break-words">
                                            {t.area ?? <span className="text-gray-400">Sin asignar</span>}
                                        </Table.Td>
                                        <Table.Td className="align-top">
                                            <EstadoBadge estado={t.estado} />
                                        </Table.Td>
                                        {actions && (
                                            <Table.Td className="text-right" >
                                                <div onClick={(e) => e.stopPropagation()}>{actions(t)}</div>
                                            </Table.Td>
                                        )}
                                    </Table.Row>
                                    );
                                })}
                            </Table.Body>
                        </Table>
                    </div>

                    {/* Celular: tarjetas */}
                    <ul className="divide-y divide-gray-100 lg:hidden">
                        {visibles.map((t) => (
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

                    <Pagination pagina={pagina} porPagina={POR_PAGINA} total={filtrados.length} onChange={cambiarPagina} />
                </>
            )}
        </div>
    );
}
