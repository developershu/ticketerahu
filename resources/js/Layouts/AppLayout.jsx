import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Dropdown from '@/Components/Dropdown';
import { FlashMessages } from '@/Components/Alert';

/**
 * Links del menú. `routes` son los nombres de ruta que marcan el link como activo.
 * `admin: true` → solo para rol Administrador (rol_id = 2).
 */
const guestLinks = [
    { label: 'Nuevo ticket', route: 'ticketera.dashboard', routes: ['ticketera.dashboard', 'ticket.create'], icon: 'fa-plus' },
    { label: 'Mis tickets', route: 'ticket.show', routes: ['ticket.show'], icon: 'fa-list' },
];

const authLinks = [
    { label: 'Inicio', route: 'ticket_sorting.dashboard', routes: ['ticket_sorting.dashboard'], icon: 'fa-house' },
    { label: 'Tickets', route: 'ticket.dashboard', routes: ['ticket.dashboard'], icon: 'fa-ticket' },
    { label: 'Departamentos', route: 'departamento.dashboard', routes: ['departamento.dashboard'], icon: 'fa-building', admin: true },
    { label: 'Sub áreas', route: 'area.dashboard', routes: ['area.dashboard'], icon: 'fa-sitemap', admin: true },
    { label: 'Correos inst.', route: 'cliente.dashboard', routes: ['cliente.dashboard'], icon: 'fa-envelope', admin: true },
    { label: 'Staff', route: 'usuario.dashboard', routes: ['usuario.dashboard'], icon: 'fa-users', admin: true },
];

function isActive(link) {
    return link.routes.some((name) => route().current(name));
}

function NavLink({ link, mobile = false }) {
    const active = isActive(link);
    const base = mobile
        ? 'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium'
        : 'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition';
    const state = active ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900';

    return (
        <Link href={route(link.route)} className={`${base} ${state}`}>
            <i className={`fa-solid ${link.icon} ${mobile ? 'w-4' : 'text-xs'}`} aria-hidden="true" />
            {link.label}
        </Link>
    );
}

/**
 * Layout principal: barra de navegación + mensajes flash + contenido.
 *
 * export default function MiPagina() { return <AppLayout title="Tickets">...</AppLayout>; }
 */
export default function AppLayout({ title = null, wide = false, children }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);

    const links = user ? authLinks.filter((l) => !l.admin || user.is_admin) : guestLinks;

    return (
        <div className="min-h-screen bg-gray-50">
            {title && <Head title={title} />}

            <nav className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-6">
                        <Link href={route(user ? 'ticket_sorting.dashboard' : 'ticketera.dashboard')} className="shrink-0">
                            <img src="/images/hu_logo.png" alt="Ticketera Hospital Universitario" className="h-10 w-auto" />
                        </Link>

                        <div className="hidden items-center gap-1 lg:flex">
                            {links.map((link) => (
                                <NavLink key={link.route} link={link} />
                            ))}
                        </div>
                    </div>

                    <div className="hidden items-center gap-2 lg:flex">
                        <a
                            href={route('guide.user_guide')}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                            title="Manual de usuario"
                        >
                            <i className="fa-solid fa-book" aria-hidden="true" />
                            {!user && 'Manual de usuario'}
                        </a>

                        {user ? (
                            <Dropdown
                                trigger={
                                    <span className="flex flex-col items-end leading-tight">
                                        <span className="text-sm font-medium text-gray-800">{user.name}</span>
                                        {user.ticketera && <span className="text-xs text-gray-500">{user.ticketera}</span>}
                                    </span>
                                }
                            >
                                <Dropdown.Header>{user.email}</Dropdown.Header>
                                <Dropdown.Link href={route('profile.edit')} icon="fa-user">
                                    Mi perfil
                                </Dropdown.Link>
                                <Dropdown.Link href={route('logout')} method="post" as="button" icon="fa-right-from-bracket">
                                    Cerrar sesión
                                </Dropdown.Link>
                            </Dropdown>
                        ) : (
                            <Link
                                href={route('login')}
                                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700"
                            >
                                <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
                                Iniciar sesión
                            </Link>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((o) => !o)}
                        className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
                        aria-label="Abrir menú"
                        aria-expanded={mobileOpen}
                    >
                        <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'} text-lg`} />
                    </button>
                </div>

                {mobileOpen && (
                    <div className="space-y-1 border-t border-gray-100 px-4 py-3 lg:hidden">
                        {user && (
                            <div className="mb-2 border-b border-gray-100 pb-3">
                                <p className="text-sm font-medium text-gray-800">{user.name}</p>
                                {user.ticketera && <p className="text-xs text-gray-500">{user.ticketera}</p>}
                            </div>
                        )}
                        {links.map((link) => (
                            <NavLink key={link.route} link={link} mobile />
                        ))}
                        <a
                            href={route('guide.user_guide')}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                        >
                            <i className="fa-solid fa-book w-4" aria-hidden="true" />
                            Manual de usuario
                        </a>
                        {user ? (
                            <>
                                <Link
                                    href={route('profile.edit')}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                                >
                                    <i className="fa-solid fa-user w-4" aria-hidden="true" />
                                    Mi perfil
                                </Link>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-600 hover:bg-gray-100"
                                >
                                    <i className="fa-solid fa-right-from-bracket w-4" aria-hidden="true" />
                                    Cerrar sesión
                                </Link>
                            </>
                        ) : (
                            <Link
                                href={route('login')}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
                            >
                                <i className="fa-solid fa-right-to-bracket w-4" aria-hidden="true" />
                                Iniciar sesión
                            </Link>
                        )}
                    </div>
                )}
            </nav>

            <main className={`mx-auto px-4 py-8 sm:px-6 lg:px-8 ${wide ? 'max-w-screen-2xl' : 'max-w-7xl'}`}>
                <FlashMessages className="mb-6" />
                {children}
            </main>
        </div>
    );
}
