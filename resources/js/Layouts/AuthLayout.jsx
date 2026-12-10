import { Head, Link } from '@inertiajs/react';
import { FlashMessages } from '@/Components/Alert';

/**
 * Layout para login, registro y contraseñas: logo + tarjeta centrada.
 *
 * <AuthLayout title="Iniciar sesión" subtitle="Ingresá con tu cuenta del staff">...</AuthLayout>
 */
export default function AuthLayout({ title, subtitle = null, footer = null, children }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
            <Head title={title} />

            <Link href={route('ticketera.dashboard')} className="mb-8">
                <img src="/images/hu_logo.png" alt="Ticketera Hospital Universitario" className="h-14 w-auto" />
            </Link>

            <div className="w-full max-w-md">
                <FlashMessages className="mb-4" />

                <div className="rounded-xl border border-gray-200 bg-white px-6 py-8 shadow-sm sm:px-8">
                    <div className="mb-6 text-center">
                        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
                        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
                    </div>
                    {children}
                </div>

                {footer && <div className="mt-6 text-center text-sm text-gray-500">{footer}</div>}
            </div>
        </div>
    );
}
