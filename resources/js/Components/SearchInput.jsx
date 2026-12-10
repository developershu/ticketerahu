import { useMemo, useState } from 'react';
import { Input } from '@/Components/Form';
import { sinAcentos } from '@/utils/format';

/** Campo de búsqueda con lupa. */
export default function SearchInput({ value, onChange, placeholder = 'Buscar...', className = '' }) {
    return (
        <div className={`relative ${className}`}>
            <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
            <Input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-8" />
        </div>
    );
}

/**
 * Filtra una lista en el navegador sin distinguir mayúsculas ni acentos.
 * texto(item) devuelve el texto donde buscar.
 *
 * const { busqueda, setBusqueda, filtrados } = useBusqueda(areas, (a) => a.nombre);
 */
export function useBusqueda(items, texto) {
    const [busqueda, setBusqueda] = useState('');

    const filtrados = useMemo(() => {
        const q = sinAcentos(busqueda.trim());
        return q ? items.filter((item) => sinAcentos(texto(item)).includes(q)) : items;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items, busqueda]);

    return { busqueda, setBusqueda, filtrados };
}
