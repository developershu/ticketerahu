import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

const styles = {
    success: { box: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: 'fa-circle-check' },
    error: { box: 'bg-red-50 text-red-800 border-red-200', icon: 'fa-circle-exclamation' },
    warning: { box: 'bg-amber-50 text-amber-800 border-amber-200', icon: 'fa-triangle-exclamation' },
    info: { box: 'bg-blue-50 text-blue-800 border-blue-200', icon: 'fa-circle-info' },
};

/** Mensaje destacado. <Alert type="warning">Texto</Alert> */
export default function Alert({ type = 'info', onClose = null, className = '', children }) {
    const style = styles[type];
    return (
        <div role="alert" className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${style.box} ${className}`}>
            <i className={`fa-solid ${style.icon} mt-0.5`} aria-hidden="true" />
            <div className="flex-1">{children}</div>
            {onClose && (
                <button type="button" onClick={onClose} className="opacity-60 hover:opacity-100" aria-label="Cerrar">
                    <i className="fa-solid fa-xmark" />
                </button>
            )}
        </div>
    );
}

/**
 * Muestra los mensajes de redirect()->with('success' | 'error' | 'warning' | 'status', '...') de Laravel.
 * Ya está incluido en los layouts: las páginas no necesitan agregarlo.
 */
export function FlashMessages({ className = '' }) {
    const { flash } = usePage().props;
    const [hidden, setHidden] = useState({});

    // Cuando llega un mensaje nuevo (otra navegación), se vuelve a mostrar
    useEffect(() => setHidden({}), [flash]);

    const messages = [
        ['success', flash?.success],
        ['success', flash?.status],
        ['error', flash?.error],
        ['warning', flash?.warning],
    ].filter(([, text]) => text);

    if (messages.length === 0) return null;

    return (
        <div className={`space-y-2 ${className}`}>
            {messages.map(([type, text], i) =>
                hidden[i] ? null : (
                    <Alert key={i} type={type} onClose={() => setHidden((h) => ({ ...h, [i]: true }))}>
                        {text}
                    </Alert>
                )
            )}
        </div>
    );
}
