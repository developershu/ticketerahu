import AppLayout from '@/Layouts/AppLayout';
import Card from '@/Components/Card';
import Button from '@/Components/Button';

/**
 * Acceso denegado. Props opcionales:
 * - mensaje: texto a mostrar
 * - acciones: [{ texto, url, descripcion, icono }] (ej. "Restablecer acceso", "Iniciar sesión")
 */
export default function Unauthorized({ mensaje = 'No tenés permiso para ver esta página.', acciones = [] }) {
    return (
        <AppLayout title="Acceso denegado">
            <Card className="mx-auto max-w-xl text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                    <i className="fa-solid fa-lock text-2xl" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Acceso denegado</h1>
                <p className="mt-2 text-sm text-gray-600">{mensaje}</p>

                {acciones.length > 0 && (
                    <div className="mt-6 space-y-3 text-left">
                        {acciones.map((a) => (
                            <div key={a.url} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
                                <p className="min-w-0 flex-1 text-sm text-gray-600">{a.descripcion}</p>
                                <Button href={a.url} icon={a.icono} size="sm">
                                    {a.texto}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-6">
                    <Button variant="ghost" icon="fa-arrow-left" onClick={() => window.history.back()}>
                        Volver
                    </Button>
                </div>
            </Card>
        </AppLayout>
    );
}
