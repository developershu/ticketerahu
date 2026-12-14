import { useRef, useState } from 'react';
import { InputError } from '@/Components/Form';
import { formatFileSize } from '@/utils/format';

// Misma lista y mismo límite que valida TicketController (ADJUNTO_EXTENSIONES y ADJUNTO_MAX_MB)
const EXTENSIONES = [
    'jpg', 'jpeg', 'png', 'gif', 'webp',
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt', 'zip',
    'mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v', '3gp',
];
const MAX_MB = 50;

/** Motivo por el que un archivo no se puede adjuntar, o null si está bien. */
const motivoRechazo = (file) => {
    const extension = file.name.split('.').pop().toLowerCase();
    if (!EXTENSIONES.includes(extension)) return `"${file.name}" no se agregó: tipo de archivo no permitido.`;
    if (file.size > MAX_MB * 1024 * 1024) return `"${file.name}" no se agregó: supera los ${MAX_MB} MB.`;
    return null;
};

/**
 * Selector de archivos adjuntos con lista y botón para quitar cada uno.
 * Se puede hacer clic o arrastrar archivos encima.
 *
 * Los archivos no permitidos se avisan en el momento, sin esperar a enviar el formulario.
 *
 * - errors: errores del useForm; muestra el de los archivos (Laravel los nombra "files.0", "files.1"...)
 *
 * <FileUpload files={data.files} onChange={(files) => setData('files', files)} errors={errors} />
 */
export default function FileUpload({ files = [], onChange, multiple = true, errors = {} }) {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [rechazados, setRechazados] = useState([]);
    const errorServidor = Object.entries(errors).find(([campo]) => campo === 'files' || campo.startsWith('files.'))?.[1];

    const addFiles = (fileList) => {
        const elegidos = Array.from(fileList);
        setRechazados(elegidos.map(motivoRechazo).filter(Boolean));
        const nuevos = elegidos.filter((f) => !motivoRechazo(f));
        if (nuevos.length === 0) return;
        // Evita duplicados (mismo nombre y tamaño), igual que hacía la vista anterior
        const sinRepetir = nuevos.filter((f) => !files.some((e) => e.name === f.name && e.size === f.size));
        onChange(multiple ? [...files, ...sinRepetir] : sinRepetir.slice(0, 1));
    };

    const remove = (index) => onChange(files.filter((_, i) => i !== index));

    return (
        <div>
            <div
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    addFiles(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition ${
                    dragging ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}
            >
                <i className="fa-solid fa-cloud-arrow-up mb-2 text-2xl text-gray-400" aria-hidden="true" />
                <p className="text-sm text-gray-600">
                    <span className="font-medium text-brand-600">Elegí archivos</span> o arrastralos acá
                </p>
                <p className="mt-1 text-xs text-gray-400">Imágenes, videos, PDF, Word, Excel, CSV, TXT o ZIP. Hasta {MAX_MB} MB cada uno.</p>
                <input
                    ref={inputRef}
                    type="file"
                    multiple={multiple}
                    accept={EXTENSIONES.map((e) => `.${e}`).join(',')}
                    className="hidden"
                    onChange={(e) => {
                        addFiles(e.target.files);
                        e.target.value = ''; // permite volver a elegir el mismo archivo después de quitarlo
                    }}
                />
            </div>

            {rechazados.map((mensaje) => (
                <InputError key={mensaje} message={mensaje} />
            ))}
            <InputError message={errorServidor} />

            {files.length > 0 && (
                <ul className="mt-3 divide-y divide-gray-100 rounded-lg border border-gray-200">
                    {files.map((file, i) => (
                        <li key={`${file.name}-${i}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                            <span className="flex min-w-0 items-center gap-2">
                                <i className="fa-solid fa-paperclip text-gray-400" aria-hidden="true" />
                                <span className="truncate text-gray-700">{file.name}</span>
                                <span className="shrink-0 text-xs text-gray-400">{formatFileSize(file.size)}</span>
                            </span>
                            <button
                                type="button"
                                onClick={() => remove(i)}
                                className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                aria-label={`Quitar ${file.name}`}
                            >
                                <i className="fa-solid fa-trash" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
