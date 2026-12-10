const colors = {
    gray: 'bg-gray-100 text-gray-700 ring-gray-500/20',
    blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    red: 'bg-red-50 text-red-700 ring-red-600/20',
    purple: 'bg-purple-50 text-purple-700 ring-purple-600/20',
};

/** Etiqueta pequeña de color. <Badge color="green">Activo</Badge> */
export default function Badge({ color = 'gray', icon = null, className = '', children }) {
    return (
        <span
            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${colors[color]} ${className}`}
        >
            {icon && <i className={`fa-solid ${icon}`} aria-hidden="true" />}
            {children}
        </span>
    );
}

// Estados de la tabla `estado`: 1 Pendiente, 2 Respondido por cliente, 3 Respondido por el staff, 4 Cerrado, 5 Detenido
const estadoStyles = {
    1: { color: 'amber', icon: 'fa-clock' },
    2: { color: 'blue', icon: 'fa-reply' },
    3: { color: 'purple', icon: 'fa-headset' },
    4: { color: 'green', icon: 'fa-circle-check' },
    5: { color: 'red', icon: 'fa-circle-pause' },
};

/** Badge con el color de cada estado de ticket. <EstadoBadge estado={{ id: 1, nombre: 'Pendiente' }} /> */
export function EstadoBadge({ estado }) {
    if (!estado) return null;
    const style = estadoStyles[estado.id] ?? { color: 'gray', icon: null };
    return (
        <Badge color={style.color} icon={style.icon}>
            {estado.nombre}
        </Badge>
    );
}

// Prioridades de la tabla `prioridad`: 1 Baja, 2 Media, 3 Alta
const prioridadColors = { 1: 'gray', 2: 'amber', 3: 'red' };

export function PrioridadBadge({ prioridad }) {
    if (!prioridad) return null;
    return <Badge color={prioridadColors[prioridad.id] ?? 'gray'}>{prioridad.nombre}</Badge>;
}
