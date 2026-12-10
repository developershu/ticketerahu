import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';

/**
 * Menú desplegable. Se cierra al hacer clic fuera o al elegir una opción.
 *
 * <Dropdown trigger={<span>Juan Pérez</span>}>
 *     <Dropdown.Link href={route('profile.edit')}>Perfil</Dropdown.Link>
 *     <Dropdown.Link href={route('logout')} method="post" as="button">Cerrar sesión</Dropdown.Link>
 * </Dropdown>
 */
// triggerClassName: estilo del botón que abre el menú (por defecto, para fondo blanco)
export default function Dropdown({
    trigger,
    align = 'right',
    width = 'w-56',
    triggerClassName = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
    children,
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, []);

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${triggerClassName}`}
                aria-expanded={open}
            >
                {trigger}
                <i className={`fa-solid fa-chevron-down text-xs transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            {open && (
                <div
                    className={`absolute z-40 mt-2 ${width} ${align === 'right' ? 'right-0' : 'left-0'} overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg`}
                    onClick={() => setOpen(false)}
                >
                    {children}
                </div>
            )}
        </div>
    );
}

Dropdown.Link = function DropdownLink({ icon = null, className = '', children, ...props }) {
    return (
        <Link
            {...props}
            className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 ${className}`}
        >
            {icon && <i className={`fa-solid ${icon} w-4 text-gray-400`} aria-hidden="true" />}
            {children}
        </Link>
    );
};

Dropdown.Header = function DropdownHeader({ children }) {
    return <div className="border-b border-gray-100 px-4 py-2 text-xs text-gray-500">{children}</div>;
};
