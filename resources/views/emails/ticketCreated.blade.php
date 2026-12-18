@extends('emails.layout', ['titulo' => 'Su ticket ha sido creado', 'resumen' => "Recibimos su pedido. Ticket #{$ticket->id}: {$ticket->asunto}"])

@section('contenido')
    <p style="margin:0;">Recibimos su pedido. Le avisaremos por correo cuando haya una respuesta.</p>
    @include('emails.partes.datos')
    <p style="margin:0;">Puede ver el detalle de su ticket y agregar información adicional desde acá:</p>
    @include('emails.partes.boton', ['url' => route('ticket.gest', ['id' => $ticket->id]), 'texto' => "Ver ticket #{$ticket->id}"])
@endsection
