@extends('emails.layout', ['titulo' => 'Su ticket ha sido cerrado', 'resumen' => "Se cerró el ticket #{$ticket->id}: {$ticket->asunto}"])

@section('contenido')
    <p style="margin:0;">Damos por finalizado su pedido.</p>
    @include('emails.partes.datos')
    <p style="margin:0;">Si el problema continúa, puede reabrir el ticket desde acá:</p>
    @include('emails.partes.boton', ['url' => route('ticket.gest', ['id' => $ticket->id]), 'texto' => "Ver ticket #{$ticket->id}"])
@endsection
