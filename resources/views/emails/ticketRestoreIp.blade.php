@extends('emails.layout', ['titulo' => 'Acceso a su ticket', 'resumen' => "Enlace de acceso al ticket #{$ticket->id}"])

@section('contenido')
    <p style="margin:0;">Se solicitó acceso al ticket <strong>#{{ $ticket->id }}</strong> desde otro dispositivo.</p>
    {{-- Link firmado: vence en 24 horas y no se puede armar a mano --}}
    @include('emails.partes.boton', [
        'url' => url()->temporarySignedRoute('restore.ticket_access', now()->addDay(), ['id' => $ticket->id]),
        'texto' => 'Obtener acceso al ticket',
    ])
    <p style="margin:20px 0 0;">El enlace vence en 24 horas. Si usted no solicitó el acceso, desestime este correo.</p>
@endsection
