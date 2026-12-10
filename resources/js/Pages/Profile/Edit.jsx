import { useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import { Field, Input } from '@/Components/Form';

/** Mi perfil: datos de la cuenta y cambio de la propia contraseña. */
export default function Edit({ perfil }) {
    return (
        <AppLayout title="Mi perfil">
            <PageHeader title="Mi perfil" description={perfil.ticketera ? `Cuenta de la ticketera ${perfil.ticketera}.` : null} />
            <div className="mx-auto max-w-2xl space-y-6">
                <DatosCuenta perfil={perfil} />
                <CambiarContrasena />
            </div>
        </AppLayout>
    );
}

function DatosCuenta({ perfil }) {
    const form = useForm({ email: perfil.email });

    const guardar = (e) => {
        e.preventDefault();
        // setDefaults: el valor guardado pasa a ser el "original" y el botón vuelve a deshabilitarse
        form.patch(route('profile.update'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <Card title="Datos de la cuenta" subtitle="El usuario es con el que iniciás sesión.">
            <form onSubmit={guardar} className="space-y-4">
                <Field label="Nombre y apellido" htmlFor="nombre" hint="Para cambiarlo, pedíselo a un administrador indicando el motivo.">
                    <Input id="nombre" value={perfil.nombre} disabled />
                </Field>
                <Field label="Usuario" htmlFor="email" required error={form.errors.email}>
                    <Input
                        id="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value.toLowerCase())}
                        autoComplete="username"
                        maxLength={255}
                    />
                </Field>
                <div className="flex justify-end">
                    <Button type="submit" icon="fa-check" loading={form.processing} disabled={!form.isDirty}>
                        Guardar
                    </Button>
                </div>
            </form>
        </Card>
    );
}

function CambiarContrasena() {
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });

    const guardar = (e) => {
        e.preventDefault();
        form.put(route('password.update'), {
            // Los errores de este formulario vienen en la bolsa "updatePassword" (ver PasswordController)
            errorBag: 'updatePassword',
            preserveScroll: true,
            onSuccess: () => form.reset(),
            onError: () => form.reset('password', 'password_confirmation'),
        });
    };

    const campo = (nombre, etiqueta, autoComplete) => (
        <Field label={etiqueta} htmlFor={nombre} required error={form.errors[nombre]}>
            <Input
                id={nombre}
                type="password"
                autoComplete={autoComplete}
                value={form.data[nombre]}
                onChange={(e) => form.setData(nombre, e.target.value)}
            />
        </Field>
    );

    return (
        <Card title="Cambiar contraseña" subtitle="Usá una contraseña larga que no uses en otros sistemas.">
            <form onSubmit={guardar} className="space-y-4">
                {campo('current_password', 'Contraseña actual', 'current-password')}
                {campo('password', 'Contraseña nueva', 'new-password')}
                {campo('password_confirmation', 'Repetir contraseña nueva', 'new-password')}
                <div className="flex justify-end">
                    <Button type="submit" icon="fa-key" loading={form.processing}>
                        Cambiar contraseña
                    </Button>
                </div>
            </form>
        </Card>
    );
}
