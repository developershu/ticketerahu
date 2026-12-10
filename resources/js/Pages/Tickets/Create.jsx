import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PageHeader from '@/Components/PageHeader';
import Card from '@/Components/Card';
import Alert from '@/Components/Alert';
import Button from '@/Components/Button';
import SearchSelect from '@/Components/SearchSelect';
import RichTextEditor from '@/Components/RichTextEditor';
import FileUpload from '@/Components/FileUpload';
import { Field, Input } from '@/Components/Form';
import EmailInstitucionalInput, { emailCompleto, esEmailInstitucionalValido } from '@/Components/Tickets/EmailInstitucionalInput';

/** Crear un ticket en la ticketera elegida (público, sin login). */
export default function Create({ ticketera, departamentos, tiposProblema, pideTipoProblema }) {
    const { data, setData, post, processing, errors, transform } = useForm({
        ticketera_id: ticketera.id,
        departamento_id: '',
        email: '',
        asunto: '',
        tipo_de_problema: '',
        detalle: ticketera.pretext ?? '',
        files: [],
    });
    const [emailError, setEmailError] = useState(null);

    const submit = (e) => {
        e.preventDefault();

        if (!esEmailInstitucionalValido(data.email)) {
            setEmailError('El email debe tener el formato nombre.apellido');
            return;
        }
        setEmailError(null);

        // Se envía el email completo; el usuario solo escribe "nombre.apellido".
        // Con archivos, Inertia envía el formulario como multipart (igual que el enctype de antes).
        transform((d) => ({ ...d, email: emailCompleto(d.email) }));
        post(route('ticket.store'), { forceFormData: true });
    };

    return (
        <AppLayout title={`Nuevo ticket - ${ticketera.titulo}`}>
            <PageHeader
                title={ticketera.titulo}
                description="Completá el formulario para enviar tu pedido."
                actions={
                    <Button href={route('ticketera.dashboard')} variant="secondary" icon="fa-arrow-left">
                        Cambiar área
                    </Button>
                }
            />

            {ticketera.detalle && (
                <Alert type="info" className="mb-6">
                    <p className="whitespace-pre-line">{ticketera.detalle}</p>
                </Alert>
            )}

            <form onSubmit={submit}>
                <Card>
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Departamento" htmlFor="departamento" required error={errors.departamento_id} hint="El departamento al cual pertenecés.">
                            <SearchSelect
                                id="departamento"
                                options={departamentos.map((d) => ({ value: d.id, label: d.nombre }))}
                                value={data.departamento_id}
                                onChange={(v) => setData('departamento_id', v)}
                                placeholder="Elegir departamento"
                            />
                        </Field>

                        <Field
                            label="Email institucional"
                            htmlFor="email"
                            required
                            error={emailError ?? errors.email}
                            hint="Escribí solo nombre.apellido; el dominio se agrega automáticamente."
                        >
                            <EmailInstitucionalInput
                                id="email"
                                value={data.email}
                                onChange={(v) => {
                                    setData('email', v);
                                    if (emailError && esEmailInstitucionalValido(v)) setEmailError(null);
                                }}
                                invalid={Boolean(emailError ?? errors.email)}
                                required
                            />
                        </Field>

                        <Field label="Asunto" htmlFor="asunto" required error={errors.asunto} className={pideTipoProblema ? '' : 'md:col-span-2'}>
                            <Input
                                id="asunto"
                                value={data.asunto}
                                onChange={(e) => setData('asunto', e.target.value)}
                                maxLength={75}
                                placeholder="Resumen breve del pedido"
                                required
                            />
                            <p className="mt-1 text-right text-xs text-gray-400">{data.asunto.length}/75</p>
                        </Field>

                        {pideTipoProblema && (
                            <Field label="Tipo de problema" htmlFor="tipo_problema" error={errors.tipo_de_problema}>
                                <SearchSelect
                                    id="tipo_problema"
                                    options={tiposProblema.map((t) => ({ value: t.id, label: t.nombre }))}
                                    value={data.tipo_de_problema}
                                    onChange={(v) => setData('tipo_de_problema', v)}
                                    placeholder="Elegir tipo de problema"
                                />
                            </Field>
                        )}

                        <Field label="Detalle" required error={errors.detalle} className="md:col-span-2">
                            <RichTextEditor value={data.detalle} onChange={(html) => setData('detalle', html)} minHeight={200} />
                        </Field>

                        <Field label="Archivos adjuntos" error={errors.files} className="md:col-span-2">
                            <FileUpload files={data.files} onChange={(files) => setData('files', files)} />
                        </Field>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <Link href={route('ticket.show')} className="text-sm text-gray-500 hover:text-gray-700">
                            ¿Ya enviaste un ticket? Consultá tus tickets
                        </Link>
                        <Button type="submit" icon="fa-paper-plane" loading={processing}>
                            Enviar ticket
                        </Button>
                    </div>
                </Card>
            </form>
        </AppLayout>
    );
}
