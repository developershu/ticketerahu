import { Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import Button from '@/Components/Button';
import { Field, Input, Select } from '@/Components/Form';

/** Registro de staff. La cuenta queda pendiente hasta que un administrador la valide. */
export default function Register({ ticketeras }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        ticketera: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => setData((d) => ({ ...d, password: '', password_confirmation: '' })) });
    };

    return (
        <AuthLayout
            title="Crear cuenta"
            subtitle="Después de registrarte, un administrador de tu área tiene que validar la cuenta."
            footer={
                <>
                    ¿Ya tenés cuenta?{' '}
                    <Link href={route('login')} className="font-medium text-brand-600 hover:underline">
                        Iniciá sesión
                    </Link>
                </>
            }
        >
            <form onSubmit={submit} className="space-y-4">
                <Field label="Nombre y apellido" htmlFor="name" required error={errors.name}>
                    <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" autoFocus required />
                </Field>

                <Field label="Ticketera" htmlFor="ticketera" required error={errors.ticketera}>
                    <Select
                        id="ticketera"
                        value={data.ticketera}
                        onChange={(e) => setData('ticketera', e.target.value)}
                        placeholder="Elegí el área en la que trabajás"
                        options={ticketeras.map((t) => ({ value: t.id, label: t.titulo }))}
                        required
                    />
                </Field>

                <Field label="Correo electrónico" htmlFor="email" required error={errors.email}>
                    <Input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value.toLowerCase())}
                        autoComplete="username"
                        required
                    />
                </Field>

                <Field label="Contraseña" htmlFor="password" required error={errors.password} hint="Mínimo 8 caracteres.">
                    <Input
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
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

                <Button type="submit" className="w-full" loading={processing} icon="fa-user-plus">
                    Registrarme
                </Button>
            </form>
        </AuthLayout>
    );
}
