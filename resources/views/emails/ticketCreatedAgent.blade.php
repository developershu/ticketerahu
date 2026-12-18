@extends('emails.layout', ['titulo' => 'Nuevo ticket', 'resumen' => "#{$ticket->id}: {$ticket->asunto}"])

@section('contenido')
    <p style="margin:0;">Se creó un nuevo ticket en su ticketera.</p>
    @include('emails.partes.datos', ['paraAgente' => true])
    @include('emails.partes.detalle')
    @include('emails.partes.boton', ['url' => route('ticket.gest', ['id' => $ticket->id]), 'texto' => 'Ver y responder'])
@endsection
