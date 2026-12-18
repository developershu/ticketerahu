{{--
    Texto del ticket, para los correos a los agentes.
    Las imágenes pegadas en el editor (src="data:...") se reemplazan por un aviso: la mayoría de los programas
    de correo no las muestra y pueden sumar varios MB al mensaje. Se ven al abrir el ticket.
--}}
@php
    $cuerpo = preg_replace(
        '/<img\b[^>]*?src=["\']data:[^>]*+>/i',
        '<em style="color:#6b7280;">[Imagen: se ve al abrir el ticket]</em>',
        $ticket->cuerpo ?? ''
    ) ?? $ticket->cuerpo;
@endphp
<p style="margin:0 0 6px; color:#6b7280; font-size:13px;">Detalle del pedido</p>
<div style="border-left:3px solid #C7A36E; padding:2px 0 2px 16px; color:#374151; font-size:14px; word-break:break-word;">
    {!! $cuerpo !!}
</div>
