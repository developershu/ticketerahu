/*
 * Tabla con el estilo del sistema. Ejemplo:
 *
 * <Table>
 *     <Table.Head>
 *         <Table.Th>ID</Table.Th>
 *         <Table.Th>Asunto</Table.Th>
 *     </Table.Head>
 *     <Table.Body>
 *         {tickets.map((t) => (
 *             <Table.Row key={t.id} onClick={() => router.visit(...)}>
 *                 <Table.Td>#{t.id}</Table.Td>
 *                 <Table.Td>{t.asunto}</Table.Td>
 *             </Table.Row>
 *         ))}
 *     </Table.Body>
 * </Table>
 *
 * fixed: columnas de ancho fijo (se indica con className en cada Th) y el texto largo pasa a la línea
 * siguiente en vez de ensanchar la tabla. Evita el scroll horizontal.
 */
export default function Table({ className = '', fixed = false, children }) {
    return (
        <div className={`overflow-x-auto ${className}`}>
            <table className={`min-w-full divide-y divide-gray-200 text-sm ${fixed ? 'table-fixed' : ''}`}>{children}</table>
        </div>
    );
}

Table.Head = function TableHead({ children }) {
    return (
        <thead className="bg-gray-50">
            <tr>{children}</tr>
        </thead>
    );
};

Table.Th = function TableTh({ className = '', children }) {
    return (
        <th scope="col" className={`whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 ${className}`}>
            {children}
        </th>
    );
};

Table.Body = function TableBody({ children }) {
    return <tbody className="divide-y divide-gray-100 bg-white">{children}</tbody>;
};

Table.Row = function TableRow({ onClick = null, className = '', children }) {
    return (
        <tr onClick={onClick} className={`${onClick ? 'cursor-pointer hover:bg-gray-50' : ''} ${className}`}>
            {children}
        </tr>
    );
};

Table.Td = function TableTd({ className = '', children }) {
    return <td className={`px-4 py-3 align-middle text-gray-700 ${className}`}>{children}</td>;
};
