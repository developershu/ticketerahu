import AppLayout from '@/Layouts/AppLayout';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import GuideIcon from '@/Components/GuideIcon';
import { formatDateTime } from '@/utils/format';

/** Una guía del manual. El cuerpo es el HTML que se guardó con el editor (texto, imágenes y videos). */
export default function Show({ guia }) {
    return (
        <AppLayout title={guia.titulo}>
            <div className="mx-auto max-w-3xl">
                <div className="mb-4">
                    <Button variant="ghost" size="sm" icon="fa-arrow-left" href={route('guide.user_guide')}>
                        Volver al manual
                    </Button>
                </div>

                <Card>
                    <div className="mb-6 flex items-start gap-4 border-b border-gray-100 pb-6">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl text-brand-600">
                            <GuideIcon html={guia.icono} />
                        </span>
                        <div className="min-w-0">
                            <Badge color={guia.rapida ? 'green' : 'blue'}>{guia.rapida ? 'Guía rápida' : 'Guía completa'}</Badge>
                            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">{guia.titulo}</h1>
                            {guia.descripcion && <p className="mt-1 text-sm text-gray-500">{guia.descripcion}</p>}
                        </div>
                    </div>

                    <div className="rich-content guide-content" dangerouslySetInnerHTML={{ __html: guia.cuerpo ?? '' }} />

                    {guia.actualizada && <p className="mt-8 text-xs text-gray-400">Última actualización: {formatDateTime(guia.actualizada)}</p>}
                </Card>
            </div>
        </AppLayout>
    );
}
