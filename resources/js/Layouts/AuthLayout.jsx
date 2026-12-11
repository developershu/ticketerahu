import { Head, Link } from '@inertiajs/react';
import { FlashMessages } from '@/Components/Alert';
import { asset } from '@/utils/asset';

/**
 * Layout para login, registro y contraseñas.
 * Pantalla dividida en dos mitades (como los logins de los otros sistemas del hospital):
 * - Izquierda: panel en el azul institucional (#003764) con el isologotipo en blanco arriba, el nombre del sistema en el centro
 *   y el isotipo grande, casi transparente, abajo a la derecha (Manual de Marca HU).
 * - Derecha: tarjeta con el formulario y el título grande alineado a la izquierda.
 * En el celular el panel queda como una franja arriba con el logo.
 *
 * <AuthLayout title="Iniciar sesión" subtitle="Ingresá con tu cuenta del staff">...</AuthLayout>
 */
export default function AuthLayout({ title, subtitle = null, footer = null, children }) {
    return (
        <div className="flex min-h-screen flex-col bg-gray-100 lg:flex-row">
            <Head title={title} />

            {/* Panel institucional */}
            <aside className="relative flex shrink-0 flex-col overflow-hidden bg-brand-600 px-6 py-6 text-white sm:px-10 lg:min-h-screen lg:w-1/2 lg:px-16 lg:py-12 xl:px-24">
                <Link href={route('ticketera.dashboard')} className="relative z-10 self-start">
                    {/* Los PNG son negros con fondo transparente: el filtro los pasa a blanco */}
                    <img src={asset('images/hu_logo2.png')} alt="Hospital Universitario" className="h-10 w-auto brightness-0 invert lg:h-14" />
                </Link>

                <div className="relative z-10 hidden flex-1 flex-col justify-center lg:flex">
                    <span className="mb-6 block h-1 w-16 rounded-full bg-accent-400" aria-hidden="true" />
                    <p className="text-5xl font-black uppercase leading-none tracking-tight">Ticketera</p>
                    <p className="mt-5 max-w-md text-lg leading-relaxed text-brand-100">
                        Pedidos y consultas a las áreas del Hospital Universitario, en un solo lugar.
                    </p>
                </div>

                <p className="relative z-10 hidden text-sm text-brand-200 lg:block">Universidad Nacional de Cuyo</p>

                {/* Isotipo grande de fondo, decorativo */}
                <img
                    src={asset('images/hu_icon.png')}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-20 -right-20 hidden w-[30rem] select-none opacity-[0.07] brightness-0 invert lg:block"
                />
            </aside>

            {/* Formulario */}
            <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:w-1/2 lg:py-12">
                <div className="w-full max-w-md">
                    <FlashMessages className="mb-4" />

                    <div className="rounded-2xl bg-white px-6 py-8 shadow-lg shadow-gray-200/80 sm:px-10 sm:py-10">
                        <div className="mb-8">
                            <h1 className="text-3xl font-black tracking-tight text-brand-600">{title}</h1>
                            <span className="mt-3 block h-1 w-10 rounded-full bg-accent-400" aria-hidden="true" />
                            {subtitle && <p className="mt-3 text-sm text-ink">{subtitle}</p>}
                        </div>
                        {children}
                    </div>

                    {footer && <div className="mt-6 text-center text-sm text-ink">{footer}</div>}
                </div>
            </main>
        </div>
    );
}
