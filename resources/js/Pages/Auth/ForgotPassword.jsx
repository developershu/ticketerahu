import { Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import Button from '@/Components/Button';
import { Field, Input } from '@/Components/Form';

/** Pedir el correo para restablecer la contraseña (reemplaza al modal "Solicitar cambio de contraseña" del login). */
export default function ForgotPassword() {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <AuthLayout
            title="¿Olvidaste tu contraseña?"
            subtitle="Ingresá tu email y te enviamos un enlace para crear una nueva."
            footer={
                <Link href={route('login')} className="font-medium text-brand-600 hover:underline">
                    <i className="fa-solid fa-arrow-left mr-1" />
                    Volver al inicio de sesión
                </Link>
            }
        >
            <form onSubmit={submit} className="space-y-4">
                <Field label="Correo electrónico" htmlFor="email" error={errors.email}>
                    <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} autoComplete="username" autoFocus required />
                </Field>

                <Button type="submit" className="w-full" loading={processing} icon="fa-paper-plane">
                    Enviar enlace
                </Button>
            </form>
        </AuthLayout>
    );
}
