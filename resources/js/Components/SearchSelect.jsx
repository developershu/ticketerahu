import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Selector con buscador (reemplaza a Select2).
 * `options`: array de { value, label }. `value`: el value elegido (o '' / null).
 *
 * <SearchSelect
 *     options={departamentos.map((d) => ({ value: d.id, label: d.nombre }))}
 *     value={data.departamento_id}
 *     onChange={(v) => setData('departamento_id', v)}
 *     placeholder="Elegir departamento"
 * />
 */
export default function SearchSelect({ options = [], value, onChange, placeholder = 'Seleccionar...', disabled = false, id, className = '' }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [highlight, setHighlight] = useState(0);
    const ref = useRef(null);
    const inputRef = useRef(null);

    const selected = options.find((o) => String(o.value) === String(value));

    // Búsqueda sin distinguir mayúsculas ni acentos ("clinicas" encuentra "Clínicas")
    const normalize = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const filtered = useMemo(() => {
        const q = normalize(query.trim());
        return q ? options.filter((o) => normalize(o.label).includes(q)) : options;
    }, [options, query]);

    useEffect(() => {
        const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, []);

    useEffect(() => {
        if (open) {
            setQuery('');
            setHighlight(0);
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    }, [open]);

    const choose = (option) => {
        onChange?.(option.value);
        setOpen(false);
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlight((h) => Math.min(h + 1, filtered.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlight((h) => Math.max(h - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filtered[highlight]) choose(filtered[highlight]);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    return (
        <div className={`relative ${className}`} ref={ref}>
            <button
                id={id}
                type="button"
                disabled={disabled}
                onClick={() => setOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2 text-left text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:bg-gray-100"
            >
                <span className={selected ? 'text-gray-900' : 'text-gray-400'}>{selected ? selected.label : placeholder}</span>
                <i className="fa-solid fa-chevron-down text-xs text-gray-400" aria-hidden="true" />
            </button>

            {open && (
                <div className="absolute z-40 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
                    <div className="border-b border-gray-100 p-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setHighlight(0);
                            }}
                            onKeyDown={onKeyDown}
                            placeholder="Buscar..."
                            className="w-full rounded-md border-gray-300 text-sm focus:border-brand-500 focus:ring-brand-500"
                        />
                    </div>
                    <ul className="max-h-60 overflow-y-auto py-1" role="listbox">
                        {filtered.length === 0 && <li className="px-3 py-2 text-sm text-gray-500">Sin resultados</li>}
                        {filtered.map((option, i) => (
                            <li
                                key={option.value}
                                role="option"
                                aria-selected={String(option.value) === String(value)}
                                onMouseEnter={() => setHighlight(i)}
                                onClick={() => choose(option)}
                                className={`flex cursor-pointer items-center justify-between px-3 py-2 text-sm ${
                                    i === highlight ? 'bg-brand-50 text-brand-700' : 'text-gray-700'
                                }`}
                            >
                                {option.label}
                                {String(option.value) === String(value) && <i className="fa-solid fa-check text-brand-600" />}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
