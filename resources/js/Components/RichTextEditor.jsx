import { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

const toolbar = [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['blockquote', 'code-block'],
    ['link', 'image', 'video'],
    ['clean'],
];

/**
 * Editor de texto enriquecido (Quill 2), reemplaza a <x-texteditor>.
 * Devuelve HTML en onChange, igual que el campo oculto "detalle" de antes.
 *
 * <RichTextEditor value={data.detalle} onChange={(html) => setData('detalle', html)} />
 *
 * `value` se usa como contenido inicial y para vaciar el editor (por ejemplo, después de enviar una respuesta).
 */
export default function RichTextEditor({ value = '', onChange, placeholder = 'Escribí aquí...', minHeight = 160, className = '' }) {
    const containerRef = useRef(null);
    const quillRef = useRef(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        const container = containerRef.current;
        const editorEl = document.createElement('div');
        container.appendChild(editorEl);

        const quill = new Quill(editorEl, {
            theme: 'snow',
            placeholder,
            modules: { toolbar },
        });

        if (value) {
            quill.clipboard.dangerouslyPasteHTML(value);
        }

        quill.on('text-change', () => {
            // Quill deja "<p><br></p>" cuando el editor está vacío: se normaliza a '' para que la validación funcione
            const html = quill.getText().trim() === '' && !quill.root.querySelector('img, iframe') ? '' : quill.root.innerHTML;
            onChangeRef.current?.(html);
        });

        quillRef.current = quill;

        return () => {
            quillRef.current = null;
            container.innerHTML = '';
        };
        // Se crea una sola vez; los cambios de `value` se manejan en el efecto de abajo
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Si desde afuera se vacía el valor (ej. reset() del formulario), se vacía el editor
    useEffect(() => {
        const quill = quillRef.current;
        if (quill && value === '' && quill.getLength() > 1) {
            quill.setContents([]);
        }
    }, [value]);

    return (
        <div className={`rich-text-editor rounded-lg bg-white ${className}`}>
            <div ref={containerRef} style={{ '--editor-min-height': `${minHeight}px` }} />
        </div>
    );
}
