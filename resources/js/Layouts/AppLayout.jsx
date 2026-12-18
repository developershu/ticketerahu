import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Dropdown from '@/Components/Dropdown';
import { FlashMessages } from '@/Components/Alert';
import { asset } from '@/utils/asset';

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

/** Link del menú de escritorio (sobre la barra azul). */
function NavLink({ link }) {
    const active = isActive(link);
    return (
        <Link
            href={route(link.route)}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                active ? 'bg-white text-brand-700 shadow-sm' : 'text-brand-100 hover:bg-white/10 hover:text-white'
            }`}
            aria-current={active ? 'page' : undefined}
        >
            <i className={`fa-solid ${link.icon} text-xs`} aria-hidden="true" />
            {link.label}
        </Link>
    );
}

/** Link del menú del celular (panel blanco). */
function MobileLink({ href, icon, children, active = false, ...props }) {
    return (
        <Link
            href={href}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium ${
                active ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-gray-100'
            }`}
            {...props}
        >
            <i className={`fa-solid ${icon} w-4`} aria-hidden="true" />
            {children}
        </Link>
    );
}

/** Isologotipo en blanco para fondo azul (los PNG son negros con fondo transparente: el filtro los pasa a blanco). */
function Logo() {
    return <img src={asset('images/hu_logo.png')} alt="Ticketera Hospital Universitario" className="h-10 w-auto brightness-0 invert" />;
}

/**
 * Layout principal: barra de navegación + mensajes flash + contenido.
 * Colores del Manual de Marca HU: barra en azul institucional (#003764) con una línea dorada (#C7A36E).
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

            <nav className="sticky top-0 z-30 border-b-4 border-accent-400 bg-brand-600 shadow-sm">
                {/* El margen izquierdo centra igual que mx-auto, pero en un píxel entero. Si queda en medio píxel (pasa al aparecer la barra de scroll) el logo se ve borroso. */}
                <div className="mx-auto ml-[round(down,max(0px,(100%-80rem)/2),1px)] flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-6">
                        <Link href={route('ticketera.dashboard')} className="shrink-0">
                            <Logo />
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
                            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-100 transition hover:bg-white/10 hover:text-white"
                            title="Manual de usuario"
                        >
                            <i className="fa-solid fa-book" aria-hidden="true" />
                            {!user && 'Manual de usuario'}
                        </a>

                        {user ? (
                            <Dropdown
                                triggerClassName="text-white hover:bg-white/10"
                                trigger={
                                    <span className="flex flex-col items-end leading-tight">
                                        <span className="text-sm font-semibold text-white">{user.name}</span>
                                        {user.ticketera && <span className="text-xs text-accent-300">{user.ticketera}</span>}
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
                                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-accent-100"
                            >
                                <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
                                Iniciar sesión
                            </Link>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((o) => !o)}
                        className="rounded-xl p-2 text-white hover:bg-white/10 lg:hidden"
                        aria-label="Abrir menú"
                        aria-expanded={mobileOpen}
                    >
                        <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'} text-lg`} />
                    </button>
                </div>

                {mobileOpen && (
                    <div className="space-y-1 border-t border-gray-100 bg-white px-4 py-3 lg:hidden">
                        {user && (
                            <div className="mb-2 border-b border-gray-100 pb-3">
                                <p className="text-sm font-semibold text-brand-700">{user.name}</p>
                                {user.ticketera && <p className="text-xs text-ink">{user.ticketera}</p>}
                            </div>
                        )}
                        {links.map((link) => (
                            <MobileLink key={link.route} href={route(link.route)} icon={link.icon} active={isActive(link)}>
                                {link.label}
                            </MobileLink>
                        ))}
                        <a
                            href={route('guide.user_guide')}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-gray-100"
                        >
                            <i className="fa-solid fa-book w-4" aria-hidden="true" />
                            Manual de usuario
                        </a>
                        {user ? (
                            <>
                                <MobileLink href={route('profile.edit')} icon="fa-user" active={route().current('profile.edit')}>
                                    Mi perfil
                                </MobileLink>
                                <MobileLink href={route('logout')} icon="fa-right-from-bracket" method="post" as="button">
                                    Cerrar sesión
                                </MobileLink>
                            </>
                        ) : (
                            <MobileLink href={route('login')} icon="fa-right-to-bracket">
                                Iniciar sesión
                            </MobileLink>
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
