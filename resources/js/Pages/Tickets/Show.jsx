import { useEffect, useRef, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import AppLayout from '@/Layouts/AppLayout';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Modal from '@/Components/Modal';
import Alert from '@/Components/Alert';
import { EstadoBadge } from '@/Components/Badge';
import { Field, Input, InputError, Select } from '@/Components/Form';
import RichTextEditor from '@/Components/RichTextEditor';
import FileUpload from '@/Components/FileUpload';
import { formatDateTime } from '@/utils/format';

const CERRADO = 4;
const DETENIDO = 5;

/**
 * Pantalla de un ticket: datos, conversación, respuesta y acciones del staff.
 * La puede ver cualquiera que tenga el link; las acciones de gestión son solo para el staff.
 */
export default function Show({ ticket, respuestas, puedeGestionar, ticketeras, areas }) {
    const cerrado = ticket.estado?.id === CERRADO;
    useNuevosMensajes(ticket, respuestas);

    return (
        <AppLayout title={`Ticket #${ticket.id}`}>
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-700">Ticket #{ticket.id}</p>
                    <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-gray-900">{ticket.asunto}</h1>
                </div>
                <EstadoBadge estado={ticket.estado} />
            </div>

            {cerrado && (
                <Alert type="success" className="mb-4">
                    Ticket cerrado{ticket.cerrado_por ? ` por ${ticket.cerrado_por}` : ''} el {formatDateTime(ticket.updated_at)}.
                </Alert>
            )}
            {!cerrado && ticket.reopenMotivo && (
                <Alert type="warning" className="mb-4">
                    Ticket reabierto. Motivo: {ticket.reopenMotivo}
                </Alert>
            )}
            {ticket.estado?.id === DETENIDO && (
                <Alert type="error" className="mb-4">
                    Ticket detenido: no se atiende hasta que el staff lo reanude.
                </Alert>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Mensaje
                        autor={ticket.cliente_email}
                        fecha={ticket.created_at}
                        cuerpo={ticket.cuerpo}
                        adjuntos={ticket.adjuntos}
                        esStaff={false}
                        etiqueta="Consulta original"
                    />

                    {respuestas.map((r) => (
                        <Mensaje key={r.id} autor={r.autor} fecha={r.created_at} cuerpo={r.cuerpo} adjuntos={r.adjuntos} esStaff={r.es_staff} />
                    ))}

                    {cerrado ? <Reabrir ticket={ticket} /> : <Responder ticket={ticket} puedeGestionar={puedeGestionar} />}
                </div>

                <div className="space-y-6">
                    <Detalles ticket={ticket} />
                    {puedeGestionar && !cerrado && <Gestion ticket={ticket} ticketeras={ticketeras} areas={areas} />}
                </div>
            </div>
        </AppLayout>
    );
}

/**
 * Cada 5 s pregunta al servidor si hay respuestas nuevas o si cambió el estado.
 * Si hay novedades recarga solo el ticket y las respuestas (no toda la página ni lo que se está escribiendo).
 */
function useNuevosMensajes(ticket, respuestas) {
    const ultimo = useRef({});
    ultimo.current = { lastId: respuestas.length ? respuestas[respuestas.length - 1].id : 0, estadoId: ticket.estado?.id ?? 0 };

    useEffect(() => {
        const intervalo = setInterval(async () => {
            if (document.hidden) return; // pestaña en segundo plano: no consulta
            try {
                const { data } = await axios.get(route('ticket.checkNewMessages', { ticketId: ticket.id }), { params: ultimo.current });
                if (data.newMessages) router.reload({ only: ['ticket', 'respuestas'] });
            } catch {
                // sin conexión o sesión vencida: se reintenta en la próxima vuelta
            }
        }, 5000);
        return () => clearInterval(intervalo);
    }, [ticket.id]);
}

function Mensaje({ autor, fecha, cuerpo, adjuntos = [], esStaff, etiqueta = null }) {
    return (
        <div className={`rounded-xl border bg-white shadow-sm ${esStaff ? 'border-brand-200' : 'border-gray-200'}`}>
            <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 ${esStaff ? 'border-brand-100 bg-brand-50/60' : 'border-gray-100'}`}>
                <div className="flex min-w-0 items-center gap-2">
                    <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                            esStaff ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-500'
                        }`}
                    >
                        <i className={`fa-solid ${esStaff ? 'fa-headset' : 'fa-user'}`} />
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">{autor}</p>
                        <p className="text-xs text-gray-500">{etiqueta ?? (esStaff ? 'Staff' : 'Cliente')}</p>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{formatDateTime(fecha)}</span>
            </div>
            <div className="px-5 py-4">
                <div className="rich-content break-words text-sm text-gray-800" dangerouslySetInnerHTML={{ __html: cuerpo ?? '' }} />
                <Adjuntos adjuntos={adjuntos} />
            </div>
        </div>
    );
}

const iconosPorExtension = {
    pdf: 'fa-file-pdf text-red-500',
    doc: 'fa-file-word text-blue-600',
    docx: 'fa-file-word text-blue-600',
    xls: 'fa-file-excel text-emerald-600',
    xlsx: 'fa-file-excel text-emerald-600',
    csv: 'fa-file-csv text-emerald-600',
    png: 'fa-file-image text-purple-500',
    jpg: 'fa-file-image text-purple-500',
    jpeg: 'fa-file-image text-purple-500',
    gif: 'fa-file-image text-purple-500',
    webp: 'fa-file-image text-purple-500',
    mp4: 'fa-file-video text-pink-500',
    webm: 'fa-file-video text-pink-500',
    mov: 'fa-file-video text-pink-500',
    avi: 'fa-file-video text-pink-500',
    mkv: 'fa-file-video text-pink-500',
    m4v: 'fa-file-video text-pink-500',
    '3gp': 'fa-file-video text-pink-500',
    zip: 'fa-file-zipper text-amber-600',
    rar: 'fa-file-zipper text-amber-600',
    txt: 'fa-file-lines text-gray-500',
};

// Los que el navegador sabe mostrar se abren en otra pestaña; el resto se descarga con su nombre original
// (en el servidor se guardan con un nombre al azar).
const SE_VEN_EN_EL_NAVEGADOR = ['pdf', 'txt', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp4', 'webm', 'm4v'];

function Adjuntos({ adjuntos }) {
    if (!adjuntos?.length) return null;

    return (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
            {adjuntos.map((a) => (
                <a
                    key={a.id}
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    download={SE_VEN_EN_EL_NAVEGADOR.includes(a.extension) ? undefined : a.nombre}
                    className="flex max-w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:border-brand-300 hover:bg-brand-50"
                >
                    <i className={`fa-solid ${iconosPorExtension[a.extension] ?? 'fa-file text-gray-400'}`} />
                    <span className="truncate">{a.nombre}</span>
                </a>
            ))}
        </div>
    );
}

function Detalles({ ticket }) {
    const filas = [
        ['Cliente', ticket.cliente_email],
        ['Ticketera', ticket.ticketera?.titulo],
        ['Sub área', ticket.area?.nombre ?? 'Sin asignar'],
        ['Departamento', ticket.departamento],
        ['Tipo de problema', ticket.tipo_problema],
        ['Creado', formatDateTime(ticket.created_at)],
        ['Última actualización', formatDateTime(ticket.updated_at)],
    ].filter(([, valor]) => valor);

    return (
        <Card title="Detalles">
            <dl className="space-y-3 text-sm">
                {filas.map(([nombre, valor]) => (
                    <div key={nombre}>
                        <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{nombre}</dt>
                        <dd className="mt-0.5 break-words text-gray-900">{valor}</dd>
                    </div>
                ))}
            </dl>
        </Card>
    );
}

/** Formulario de respuesta. Para el staff también tiene "Cerrar" / "Enviar y cerrar". */
function Responder({ ticket, puedeGestionar }) {
    const form = useForm({ ticket_id: ticket.id, detalle: '', files: [] });
    const [confirmarCierre, setConfirmarCierre] = useState(false);
    const hayTexto = form.data.detalle !== '';

    const opciones = {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => form.reset('detalle', 'files'),
    };

    const responder = (e) => {
        e.preventDefault();
        form.post(route('ticket.response'), opciones);
    };

    const cerrar = () => {
        form.post(route('ticket.close', { id: ticket.id }), { ...opciones, onFinish: () => setConfirmarCierre(false) });
    };

    return (
        <Card title="Responder">
            <form onSubmit={responder} className="space-y-4">
                <div>
                    <RichTextEditor value={form.data.detalle} onChange={(html) => form.setData('detalle', html)} placeholder="Escribí tu respuesta..." />
                    <InputError message={form.errors.detalle} />
                </div>
                <FileUpload files={form.data.files} onChange={(files) => form.setData('files', files)} errors={form.errors} />

                <div className="flex flex-wrap justify-end gap-2">
                    {puedeGestionar && (
                        <Button variant="danger" icon="fa-clipboard-check" onClick={() => setConfirmarCierre(true)} disabled={form.processing}>
                            {hayTexto ? 'Enviar y cerrar' : 'Cerrar ticket'}
                        </Button>
                    )}
                    <Button type="submit" icon="fa-paper-plane" loading={form.processing} disabled={!hayTexto}>
                        Enviar respuesta
                    </Button>
                </div>
            </form>

            <Modal
                show={confirmarCierre}
                onClose={() => setConfirmarCierre(false)}
                title={`Cerrar el ticket #${ticket.id}`}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setConfirmarCierre(false)}>
                            Cancelar
                        </Button>
                        <Button pill variant="danger" icon="fa-clipboard-check" loading={form.processing} onClick={cerrar}>
                            {hayTexto ? 'Enviar y cerrar' : 'Cerrar ticket'}
                        </Button>
                    </>
                }
            >
                <p className="text-sm text-gray-600">
                    {hayTexto
                        ? 'Se enviará la respuesta que escribiste y después se cerrará el ticket.'
                        : 'Se cerrará el ticket sin agregar una respuesta.'}{' '}
                    Al cliente le llega un correo avisando el cierre.
                </p>
            </Modal>
        </Card>
    );
}

/** Ticket cerrado: cualquiera que lo ve puede reabrirlo indicando un motivo. */
function Reabrir({ ticket }) {
    const [abierto, setAbierto] = useState(false);
    const form = useForm({ ticket_id: ticket.id, reopenMotivo: '' });

    const enviar = (e) => {
        e.preventDefault();
        form.post(route('ticket.reopen'), { preserveScroll: true, onSuccess: () => setAbierto(false) });
    };

    return (
        <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-gray-600">Este ticket está cerrado. Si el problema sigue, podés reabrirlo.</p>
                <Button variant="secondary" icon="fa-rotate-left" onClick={() => setAbierto(true)}>
                    Reabrir ticket
                </Button>
            </div>

            <Modal show={abierto} onClose={() => setAbierto(false)} title={`Reabrir el ticket #${ticket.id}`}>
                <form onSubmit={enviar} className="space-y-4">
                    <Field label="Motivo" htmlFor="reopenMotivo" required error={form.errors.reopenMotivo} hint={`${form.data.reopenMotivo.length}/50 caracteres`}>
                        <Input
                            id="reopenMotivo"
                            value={form.data.reopenMotivo}
                            onChange={(e) => form.setData('reopenMotivo', e.target.value)}
                            maxLength={50}
                            autoFocus
                        />
                    </Field>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setAbierto(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" icon="fa-rotate-left" loading={form.processing} disabled={!form.data.reopenMotivo.trim()}>
                            Reabrir
                        </Button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
}

/** Acciones del staff de la ticketera: reasignar, asignar sub área, detener / reanudar. */
function Gestion({ ticket, ticketeras, areas }) {
    const [modal, setModal] = useState(null); // 'ticketera' | 'area' | null
    const [valor, setValor] = useState('');
    const [enviando, setEnviando] = useState(false);
    const detenido = ticket.estado?.id === DETENIDO;

    const abrir = (tipo) => {
        setValor('');
        setModal(tipo);
    };

    const post = (nombreRuta, datos, alTerminar = null) => {
        router.post(route(nombreRuta), datos, {
            preserveScroll: true,
            onStart: () => setEnviando(true),
            onFinish: () => {
                setEnviando(false);
                alTerminar?.();
            },
        });
    };

    const reasignar = () => {
        const campo = modal === 'ticketera' ? 'ticketera_id' : 'area_id';
        post('ticket.reassign', { id: ticket.id, [campo]: valor }, () => setModal(null));
    };

    const opcionesTicketeras = ticketeras.filter((t) => t.id !== ticket.ticketera?.id).map((t) => ({ value: String(t.id), label: t.titulo }));
    const opcionesAreas = areas.filter((a) => a.id !== ticket.area?.id).map((a) => ({ value: String(a.id), label: a.nombre }));

    return (
        <Card title="Gestión">
            <div className="flex flex-col gap-2">
                <Button variant="secondary" icon="fa-briefcase" onClick={() => abrir('area')} disabled={areas.length === 0}>
                    {ticket.area ? 'Cambiar sub área' : 'Asignar sub área'}
                </Button>
                <Button variant="secondary" icon="fa-right-left" onClick={() => abrir('ticketera')}>
                    Reasignar a otra ticketera
                </Button>
                {detenido ? (
                    <Button variant="success" icon="fa-play" loading={enviando} onClick={() => post('ticket.unstop', { ticket_id: ticket.id })}>
                        Reanudar (enviar a pendientes)
                    </Button>
                ) : (
                    <Button
                        variant="ghost"
                        icon="fa-circle-pause"
                        loading={enviando}
                        onClick={() => confirm('¿Detener el ticket?') && post('ticket.stop', { ticket_id: ticket.id })}
                    >
                        Detener ticket
                    </Button>
                )}
            </div>

            <Modal
                show={modal !== null}
                onClose={() => setModal(null)}
                title={modal === 'ticketera' ? 'Reasignar a otra ticketera' : 'Asignar sub área'}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setModal(null)}>
                            Cancelar
                        </Button>
                        <Button pill icon="fa-check" loading={enviando} disabled={!valor} onClick={reasignar}>
                            Reasignar
                        </Button>
                    </>
                }
            >
                <Field
                    label={modal === 'ticketera' ? 'Ticketera' : 'Sub área'}
                    htmlFor="reasignar"
                    hint={
                        modal === 'ticketera'
                            ? 'El ticket vuelve a Pendiente, sin sub área, en la otra ticketera.'
                            : 'El ticket vuelve a Pendiente dentro de la sub área elegida.'
                    }
                >
                    <Select
                        id="reasignar"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        placeholder="Seleccionar..."
                        options={modal === 'ticketera' ? opcionesTicketeras : opcionesAreas}
                    />
                </Field>
            </Modal>
        </Card>
    );
}
