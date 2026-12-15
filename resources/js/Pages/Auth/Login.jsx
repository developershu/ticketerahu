import { useState } from 'react';
import axios from 'axios';
import { Link, router, usePage } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import Alert from '@/Components/Alert';
import Button from '@/Components/Button';
import Modal from '@/Components/Modal';
import { Field, Input } from '@/Components/Form';

/**
 * Login del staff. Respeta el flujo original:
 * 1. Se consulta /login-check: si hay un solo usuario con ese email y contraseña, ese endpoint inicia la sesión.
 * 2. Si el email tiene usuarios en varias ticketeras, se muestra un modal para elegir una y se envía el login
 *    normal (POST /login) con el ticket_id elegido.
 */
export default function Login({ ticketeras }) {
    const { errors } = usePage().props;
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [opciones, setOpciones] = useState(null); // ids de ticketeras cuando el email está en varias

    const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const { data } = await axios.post(route('login.check'), form);
            if (data.logged) {
                router.visit(route('shared'));
                return;
            }
            if (data.duplicated) {
                setOpciones(data.ticketeras.map(Number));
            }
        } catch (err) {
            const status = err.response?.status;
            if (status === 401 || status === 403) {
                setError(err.response.data.error);
            } else if (status === 419) {
                setError('La página estuvo abierta mucho tiempo. Recargala e intentá de nuevo.');
            } else if (status === 422) {
                setError('Completá el email y la contraseña.');
            } else {
                setError('No se pudo iniciar sesión. Intentá de nuevo en unos minutos.');
            }
        }
        setLoading(false);
    };

    const elegirTicketera = (ticketeraId) => {
        router.post(
            route('login'),
            { ...form, ticket_id: ticketeraId, remember: true },
            {
                onStart: () => setLoading(true),
                onFinish: () => {
                    setLoading(false);
                    setOpciones(null);
                },
            }
        );
    };

    const mensajeError = error ?? errors.email;

    return (
        <AuthLayout
            title="Iniciar sesión"
            subtitle="Ingresá con el correo de tu cuenta del staff."
            footer={
                <>
                    ¿No tenés cuenta?{' '}
                    <Link href={route('register')} className="font-medium text-brand-600 hover:underline">
                        Registrate
                    </Link>
                </>
            }
        >
            {mensajeError && (
                <Alert type="error" className="mb-4">
                    {mensajeError}
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-4">
                <Field label="Correo electrónico" htmlFor="email">
                    <Input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={set('email')}
                        autoComplete="username"
                        autoFocus
                        required
                    />
                </Field>

                <Field label="Contraseña" htmlFor="password">
                    <Input
                        id="password"
                        type="password"
                        value={form.password}
                        onChange={set('password')}
                        autoComplete="current-password"
                        required
                    />
                </Field>

                <div className="flex items-center justify-between text-sm">
                    <Link href={route('password.request')} className="text-gray-500 hover:text-gray-700 hover:underline">
                        ¿Olvidaste tu contraseña?
                    </Link>
                    <a href={route('guide.user_guide')} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-gray-700">
                        <i className="fa-solid fa-book mr-1" />
                        Manual
                    </a>
                </div>

                <Button type="submit" className="w-full" loading={loading} icon="fa-right-to-bracket">
                    Iniciar sesión
                </Button>
            </form>

            <Modal show={opciones !== null} onClose={() => setOpciones(null)} title="¿Con qué ticketera querés ingresar?">
                <p className="mb-4 text-sm text-gray-500">Tu email tiene acceso a más de una ticketera.</p>
                {/* Con muchas ticketeras la lista se desplaza dentro de la ventana */}
                <div className="-mx-1 max-h-[60vh] space-y-2 overflow-y-auto px-1">
                    {ticketeras
                        .filter((t) => opciones?.includes(t.id))
                        .map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                disabled={loading}
                                onClick={() => elegirTicketera(t.id)}
                                className="flex w-full items-center gap-4 rounded-lg border border-gray-200 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-50"
                            >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                                    <i className={`fa-solid ${t.icono}`} />
                                </span>
                                <span>
                                    <span className="block font-medium text-gray-900">{t.titulo}</span>
                                    {t.descripcion && <span className="block text-xs text-gray-500">{t.descripcion}</span>}
                                </span>
                            </button>
                        ))}
                </div>
            </Modal>
        </AuthLayout>
    );
}
