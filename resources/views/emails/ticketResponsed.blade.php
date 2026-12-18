@extends('emails.layout', ['titulo' => 'Nuestro equipo ha respondido su ticket', 'resumen' => "Hay una respuesta en el ticket #{$ticket->id}: {$ticket->asunto}"])

@section('contenido')
    <p style="margin:0;">Hay una nueva respuesta en su ticket.</p>
    @include('emails.partes.datos')
    <p style="margin:0;">Puede ver la respuesta y agregar comentarios desde acá:</p>
    @include('emails.partes.boton', ['url' => route('ticket.gest', ['id' => $ticket->id]), 'texto' => 'Ver la respuesta'])
@endsection
