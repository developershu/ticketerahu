import { forwardRef } from 'react';

/*
 * Controles de formulario con el mismo estilo en todo el sistema.
 * Se usan normalmente junto con useForm() de Inertia:
 *
 * const { data, setData, errors } = useForm({ email: '' });
 * <Field label="Email" error={errors.email}>
 *     <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
 * </Field>
 */

const baseControl =
    'block w-full rounded-lg border-gray-300 text-sm shadow-sm ' +
    'focus:border-brand-500 focus:ring-brand-500 disabled:bg-gray-100 disabled:text-gray-500';

export function Label({ htmlFor, required = false, className = '', children }) {
    return (
        <label htmlFor={htmlFor} className={`mb-1 block text-sm font-medium text-gray-700 ${className}`}>
            {children}
            {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
    );
}

export function InputError({ message, className = '' }) {
    if (!message) return null;
    return <p className={`mt-1 text-sm text-red-600 ${className}`}>{message}</p>;
}

/** Etiqueta + control + mensaje de error + ayuda opcional. */
export function Field({ label, htmlFor, required = false, error, hint, className = '', children }) {
    return (
        <div className={className}>
            {label && (
                <Label htmlFor={htmlFor} required={required}>
                    {label}
                </Label>
            )}
            {children}
            {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

export const Input = forwardRef(function Input({ className = '', type = 'text', ...props }, ref) {
    return <input ref={ref} type={type} className={`${baseControl} ${className}`} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className = '', rows = 4, ...props }, ref) {
    return <textarea ref={ref} rows={rows} className={`${baseControl} ${className}`} {...props} />;
});

/**
 * Select nativo. `options` es un array de { value, label }.
 * <Select value={data.area_id} onChange={...} options={areas.map(a => ({ value: a.id, label: a.nombre }))} placeholder="Elegir área" />
 */
export const Select = forwardRef(function Select({ options = [], placeholder = null, className = '', ...props }, ref) {
    return (
        <select ref={ref} className={`${baseControl} ${className}`} {...props}>
            {placeholder !== null && <option value="">{placeholder}</option>}
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
});

export function Checkbox({ label, className = '', ...props }) {
    return (
        <label className={`inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 ${className}`}>
            <input type="checkbox" className="rounded border-gray-300 text-brand-600 shadow-sm focus:ring-brand-500" {...props} />
            {label}
        </label>
    );
}
