import { Head, Link } from '@inertiajs/react';
import { FlashMessages } from '@/Components/Alert';

/**
 * Layout para login, registro y contraseñas.
 * En pantallas grandes: panel azul institucional con el isologotipo en blanco a la izquierda y el formulario
 * a la derecha. En el celular: franja azul arriba con el logo y el formulario debajo.
 *
 * <AuthLayout title="Iniciar sesión" subtitle="Ingresá con tu cuenta del staff">...</AuthLayout>
 */
export default function AuthLayout({ title, subtitle = null, footer = null, children }) {
    return (
        <div className="flex min-h-screen flex-col bg-gray-50 lg:flex-row">
            <Head title={title} />

            {/* Panel de marca */}
            <aside className="relative flex shrink-0 flex-col justify-between overflow-hidden bg-brand-600 px-6 py-6 text-white lg:w-[42%] lg:px-14 lg:py-12">
                <Link href={route('ticketera.dashboard')} className="relative z-10 inline-block">
                    {/* Los PNG son negros con fondo transparente: el filtro los pasa a blanco */}
                    <img src="/images/hu_logo2.png" alt="Hospital Universitario" className="h-10 w-auto brightness-0 invert lg:h-14" />
                </Link>

                <div className="relative z-10 hidden lg:block">
                    <span className="mb-6 block h-1 w-16 rounded-full bg-accent-400" />
                    <p className="text-4xl font-black uppercase tracking-tight">Ticketera</p>
                    <p className="mt-3 max-w-sm text-lg text-brand-100">
                        Pedidos y consultas a las áreas del Hospital Universitario, en un solo lugar.
                    </p>
                </div>

                <p className="relative z-10 hidden text-sm text-brand-200 lg:block">Universidad Nacional de Cuyo</p>

                {/* Isotipo grande de fondo, decorativo */}
                <img
                    src="/images/hu_icon.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -right-24 hidden w-[28rem] select-none opacity-[0.06] brightness-0 invert lg:block"
                />
            </aside>

            {/* Formulario */}
            <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:py-12">
                <div className="w-full max-w-md">
                    <FlashMessages className="mb-4" />

                    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-8 shadow-sm sm:px-8">
                        <div className="mb-6 text-center">
                            <h1 className="text-xl font-bold text-brand-600">{title}</h1>
                            <span className="mx-auto mt-3 block h-1 w-10 rounded-full bg-accent-400" aria-hidden="true" />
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
