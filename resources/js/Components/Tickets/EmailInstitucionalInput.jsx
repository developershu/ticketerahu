import { forwardRef } from 'react';

export const DOMINIO = '@hospital.uncu.edu.ar';

// "nombre.apellido" (letras, con acentos y ñ). Misma regla que usaba la vista Blade.
const REGEX_LOCAL = /^[a-zñáéíóúü]+\.[a-zñáéíóúü]+$/i;

/** Quita el dominio si el usuario lo escribió o pegó completo: "juan.perez@hospital.uncu.edu.ar" → "juan.perez" */
export function parteLocal(valor) {
    return String(valor ?? '').trim().split('@')[0];
}

export function esEmailInstitucionalValido(local) {
    return REGEX_LOCAL.test(parteLocal(local));
}

export function emailCompleto(local) {
    return `${parteLocal(local)}${DOMINIO}`;
}

/**
 * Campo de email institucional: el usuario escribe "nombre.apellido" y el dominio se muestra fijo al lado.
 * El valor que maneja es solo la parte local; para enviarlo usar emailCompleto(valor).
 */
const EmailInstitucionalInput = forwardRef(function EmailInstitucionalInput({ value, onChange, invalid = false, className = '', ...props }, ref) {
    return (
        <div
            className={`flex rounded-lg border bg-white shadow-sm focus-within:ring-1 ${
                invalid ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-500' : 'border-gray-300 focus-within:border-brand-500 focus-within:ring-brand-500'
            } ${className}`}
        >
            <input
                ref={ref}
                type="text"
                inputMode="email"
                autoComplete="off"
                value={value}
                onChange={(e) => onChange(parteLocal(e.target.value))}
                placeholder="nombre.apellido"
                className="min-w-0 flex-1 rounded-l-lg border-0 bg-transparent text-sm focus:ring-0"
                {...props}
            />
            <span className="flex items-center whitespace-nowrap rounded-r-lg border-l border-gray-200 bg-gray-50 px-3 text-sm text-gray-500">
                {DOMINIO}
            </span>
        </div>
    );
});

export default EmailInstitucionalInput;
