{{--
    Recuadro con los datos del ticket. Para los agentes muestra además cliente y fecha:
    @include('emails.partes.datos', ['paraAgente' => true])
--}}
@php
    // Mismos colores por estado que en el sistema (Badge.jsx): [fondo, texto]
    $colores = [
        1 => ['#fef3c7', '#92400e'],
        2 => ['#dbeafe', '#1e40af'],
        3 => ['#f3e8ff', '#6b21a8'],
        4 => ['#d1fae5', '#065f46'],
        5 => ['#fee2e2', '#991b1b'],
    ];
    [$fondo, $letra] = $colores[$ticket->estado_id] ?? ['#f3f4f6', '#374151'];

    $filas = ['Ticket' => '#' . $ticket->id, 'Asunto' => $ticket->asunto];
    if ($paraAgente ?? false) {
        $filas['Cliente'] = $ticket->cliente?->email;
        $filas['Departamento'] = $ticket->departamento?->nombre;
        $filas['Creado'] = $ticket->created_at?->format('d/m/Y H:i');
    }
@endphp
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f9fafb"
    style="margin:20px 0; background-color:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; font-size:14px;">
    @foreach (array_filter($filas) as $nombre => $valor)
        <tr>
            <td width="110" valign="top" style="padding:10px 0 0 16px; color:#6b7280;">{{ $nombre }}</td>
            <td valign="top" style="padding:10px 16px 0 8px; color:#111827; font-weight:bold; word-break:break-word;">{{ $valor }}</td>
        </tr>
    @endforeach
    <tr>
        <td width="110" style="padding:10px 0 12px 16px; color:#6b7280;">Estado</td>
        <td style="padding:10px 16px 12px 8px;">
            <span style="background-color:{{ $fondo }}; color:{{ $letra }}; padding:3px 10px; border-radius:12px; font-size:12px; font-weight:bold;">{{ $ticket->estado?->nombre }}</span>
        </td>
    </tr>
</table>
