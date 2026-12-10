import { useRef, useState } from 'react';
import { formatFileSize } from '@/utils/format';

/**
 * Selector de archivos adjuntos con lista y botón para quitar cada uno.
 * Se puede hacer clic o arrastrar archivos encima.
 *
 * <FileUpload files={data.files} onChange={(files) => setData('files', files)} />
 */
export default function FileUpload({ files = [], onChange, multiple = true, accept = undefined }) {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);

    const addFiles = (fileList) => {
        const nuevos = Array.from(fileList);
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
                <input
                    ref={inputRef}
                    type="file"
                    multiple={multiple}
                    accept={accept}
                    className="hidden"
                    onChange={(e) => {
                        addFiles(e.target.files);
                        e.target.value = ''; // permite volver a elegir el mismo archivo después de quitarlo
                    }}
                />
            </div>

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
