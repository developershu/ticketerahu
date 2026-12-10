import { Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import Alert from '@/Components/Alert';
import Button from '@/Components/Button';
import { Field, Input } from '@/Components/Form';

/** Crear la contraseña nueva desde el link del correo (/reset-password/{token}?email=...). */
export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <AuthLayout
            title="Nueva contraseña"
            subtitle={email ? `Para ${email}` : null}
            footer={
                <Link href={route('login')} className="font-medium text-brand-600 hover:underline">
                    Volver al inicio de sesión
                </Link>
            }
        >
            {/* El error del token (vencido o ya usado) llega en errors.email */}
            {errors.email && (
                <Alert type="error" className="mb-4">
                    {errors.email}
                    {' '}
                    <Link href={route('password.request')} className="font-medium underline">
                        Pedir un enlace nuevo
                    </Link>
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-4">
                {!email && (
                    <Field label="Email" htmlFor="email">
                        <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                    </Field>
                )}

                <Field label="Contraseña nueva" htmlFor="password" required error={errors.password} hint="Mínimo 8 caracteres.">
                    <Input
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        autoFocus
                        required
                    />
                </Field>

                <Field label="Confirmar contraseña" htmlFor="password_confirmation" required error={errors.password_confirmation}>
                    <Input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </Field>

                <Button type="submit" className="w-full" loading={processing} icon="fa-key">
                    Guardar contraseña
                </Button>
            </form>
        </AuthLayout>
    );
}
