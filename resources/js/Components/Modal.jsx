import { useEffect } from 'react';
import { createPortal } from 'react-dom';

const widths = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
};

/**
 * Ventana modal. Se cierra con Escape o haciendo clic fuera.
 *
 * const [open, setOpen] = useState(false);
 * <Modal show={open} onClose={() => setOpen(false)} title="Editar área" footer={<Button>Guardar</Button>}>
 *     ...contenido...
 * </Modal>
 */
export default function Modal({ show, onClose, title = null, footer = null, size = 'md', children }) {
    useEffect(() => {
        if (!show) return undefined;

        const onKeyDown = (e) => e.key === 'Escape' && onClose?.();
        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [show, onClose]);

    if (!show) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
            <div className="fixed inset-0 bg-gray-900/50" onClick={onClose} aria-hidden="true" />

            <div
                role="dialog"
                aria-modal="true"
                className={`relative w-full ${widths[size]} rounded-xl bg-white shadow-xl`}
            >
                {title && (
                    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            aria-label="Cerrar"
                        >
                            <i className="fa-solid fa-xmark" />
                        </button>
                    </div>
                )}

                <div className="px-5 py-4">{children}</div>

                {footer && (
                    <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 bg-gray-50 px-5 py-3 rounded-b-xl">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
