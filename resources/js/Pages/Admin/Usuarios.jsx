import { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Modal from '@/Components/Modal';
import Badge from '@/Components/Badge';
import EmptyState from '@/Components/EmptyState';
import SearchInput, { useBusqueda } from '@/Components/SearchInput';
import { Field, Input, Select } from '@/Components/Form';

/** Staff de la ticketera del administrador: validar cuentas, rol, avisos por correo y contraseña. */
export default function Usuarios({ usuarios, roles }) {
    const { auth } = usePage().props;
    const { busqueda, setBusqueda, filtrados } = useBusqueda(usuarios, (u) => `${u.nombre} ${u.email}`);
    const [cambiarClave, setCambiarClave] = useState(null); // usuario al que se le cambia la contraseña

    const pendientes = filtrados.filter((u) => !u.validado);
    const activos = filtrados.filter((u) => u.validado);

    return (
        <AppLayout title="Staff" wide>
            <PageHeader
                title="Staff"
                description="Usuarios de tu ticketera. Las cuentas nuevas no pueden iniciar sesión hasta que las valides."
                actions={<SearchInput value={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre o email" className="w-72" />}
            />

            {pendientes.length > 0 && (
                <section className="mb-8">
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <i className="fa-solid fa-user-clock text-amber-500" />
                        Pendientes de validación ({pendientes.length})
                    </h2>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {pendientes.map((u) => (
                            <UsuarioCard key={u.id} usuario={u} roles={roles} esUnoMismo={u.id === auth.user?.id} onCambiarClave={setCambiarClave} />
                        ))}
                    </div>
                </section>
            )}

            <section>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <i className="fa-solid fa-user-check text-emerald-500" />
                    Validados ({activos.length})
                </h2>
                {activos.length === 0 ? (
                    <Card>
                        <EmptyState icon="fa-users" title={busqueda ? 'Ningún usuario coincide con la búsqueda' : 'No hay usuarios validados'} />
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {activos.map((u) => (
                            <UsuarioCard key={u.id} usuario={u} roles={roles} esUnoMismo={u.id === auth.user?.id} onCambiarClave={setCambiarClave} />
                        ))}
                    </div>
                )}
            </section>

            <CambiarClaveModal usuario={cambiarClave} onClose={() => setCambiarClave(null)} />
        </AppLayout>
    );
}

function UsuarioCard({ usuario: u, roles, esUnoMismo, onCambiarClave }) {
    const [enviando, setEnviando] = useState(false);

    const post = (nombreRuta, datos = {}) =>
        router.post(route(nombreRuta, { id: u.id }), datos, {
            preserveScroll: true,
            onStart: () => setEnviando(true),
            onFinish: () => setEnviando(false),
        });

    return (
        <div className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm ${u.validado ? 'border-gray-200' : 'border-amber-200'}`}>
            <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="truncate font-semibold text-gray-900">
                        {u.nombre}
                        {esUnoMismo && <span className="ml-1 text-xs font-normal text-gray-500">(vos)</span>}
                    </h3>
                    <p className="truncate text-sm text-gray-500">{u.email}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                    {u.validado && (
                        <Badge color={u.recibe_emails ? 'green' : 'gray'} icon={u.recibe_emails ? 'fa-bell' : 'fa-bell-slash'}>
                            {u.recibe_emails ? 'Recibe correos' : 'Sin correos'}
                        </Badge>
                    )}
                    {u.pidio_contrasena && (
                        <Badge color="amber" icon="fa-key">
                            Pidió contraseña
                        </Badge>
                    )}
                </div>
            </div>

            <Field label="Rol" htmlFor={`rol-${u.id}`} hint={esUnoMismo ? 'No podés cambiar tu propio rol.' : null} className="mb-4">
                <Select
                    id={`rol-${u.id}`}
                    value={String(u.rol_id)}
                    onChange={(e) => post('usuario.update', { rol_id: e.target.value })}
                    disabled={esUnoMismo || enviando}
                    options={roles.map((r) => ({ value: String(r.id), label: r.nombre }))}
                />
            </Field>

            <div className="mt-auto flex flex-wrap gap-2">
                {u.validado ? (
                    <>
                        <Button size="sm" variant="secondary" icon="fa-key" onClick={() => onCambiarClave(u)}>
                            Contraseña
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            icon={u.recibe_emails ? 'fa-bell-slash' : 'fa-bell'}
                            disabled={enviando}
                            onClick={() => post('usuario.recibe_emails')}
                        >
                            {u.recibe_emails ? 'Desactivar correos' : 'Activar correos'}
                        </Button>
                        {!esUnoMismo && (
                            <Button
                                size="sm"
                                variant="ghost"
                                icon="fa-user-xmark"
                                disabled={enviando}
                                onClick={() => confirm(`¿Invalidar a ${u.nombre}? No va a poder iniciar sesión.`) && post('usuario.validate')}
                            >
                                Invalidar
                            </Button>
                        )}
                    </>
                ) : (
                    <Button size="sm" variant="success" icon="fa-user-check" loading={enviando} onClick={() => post('usuario.validate')}>
                        Validar cuenta
                    </Button>
                )}
            </div>
        </div>
    );
}

function CambiarClaveModal({ usuario, onClose }) {
    const form = useForm({ password: '' });

    const cerrar = () => {
        form.reset();
        form.clearErrors();
        onClose();
    };

    const guardar = (e) => {
        e.preventDefault();
        form.post(route('usuario.password', { id: usuario.id }), { preserveScroll: true, onSuccess: cerrar });
    };

    return (
        <Modal show={usuario !== null} onClose={cerrar} title={`Cambiar contraseña de ${usuario?.nombre ?? ''}`}>
            <form onSubmit={guardar} className="space-y-4">
                <Field
                    label="Contraseña nueva"
                    htmlFor="password"
                    required
                    error={form.errors.password}
                    hint="Mínimo 8 caracteres. Pasásela al usuario por un medio seguro; también puede cambiarla solo con «¿Olvidaste tu contraseña?»."
                >
                    <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        autoFocus
                    />
                </Field>
                <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={cerrar}>
                        Cancelar
                    </Button>
                    <Button type="submit" icon="fa-rotate" loading={form.processing} disabled={form.data.password.length < 8}>
                        Cambiar
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
