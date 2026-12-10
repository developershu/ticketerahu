import { Link } from '@inertiajs/react';

const variants = {
    primary: 'bg-brand-600 text-white hover:bg-brand-500 focus-visible:ring-brand-500',
    secondary: 'bg-white text-brand-600 border border-brand-600 hover:bg-brand-600 hover:text-white focus-visible:ring-brand-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500',
    ghost: 'bg-transparent text-ink hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-brand-500',
};

const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
};

/**
 * Botón del sistema. Si recibe `href`, se dibuja como enlace de Inertia (navega sin recargar la página).
 *
 * <Button>Guardar</Button>
 * <Button variant="danger" icon="fa-trash" onClick={...}>Eliminar</Button>
 * <Button href={route('ticket.show')} variant="secondary">Mis tickets</Button>
 *
 * Forma según el Manual de Marca HU: los botones comunes llevan ~12px de redondeo (rounded-xl) y los
 * de confirmación (los que envían un formulario, type="submit") el redondeo máximo (rounded-full).
 * Con `pill` se puede forzar una u otra forma.
 */
export default function Button({
    variant = 'primary',
    size = 'md',
    icon = null,
    href = null,
    external = false,
    className = '',
    disabled = false,
    loading = false,
    pill = null,
    children,
    ...props
}) {
    const redondeo = (pill ?? props.type === 'submit') ? 'rounded-full' : 'rounded-xl';
    const classes =
        `inline-flex items-center justify-center gap-2 ${redondeo} font-semibold shadow-sm transition ` +
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
        'disabled:cursor-not-allowed disabled:opacity-50 ' +
        `${variants[variant]} ${sizes[size]} ${className}`;

    const content = (
        <>
            {loading ? (
                <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
            ) : (
                icon && <i className={`fa-solid ${icon}`} aria-hidden="true" />
            )}
            {children}
        </>
    );

    if (href) {
        if (external) {
            return (
                <a href={href} className={classes} {...props}>
                    {content}
                </a>
            );
        }
        return (
            <Link href={href} className={classes} {...props}>
                {content}
            </Link>
        );
    }

    return (
        <button type="button" className={classes} disabled={disabled || loading} {...props}>
            {content}
        </button>
    );
}
