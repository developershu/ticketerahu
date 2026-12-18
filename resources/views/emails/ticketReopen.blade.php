@extends('emails.layout', ['titulo' => 'Un ticket ha sido reabierto', 'resumen' => "#{$ticket->id}: {$ticket->reopenMotivo}"])

@section('contenido')
    <p style="margin:0;"><strong>Motivo:</strong> {{ $ticket->reopenMotivo }}</p>
    @include('emails.partes.datos', ['paraAgente' => true])
    @include('emails.partes.detalle')
    @include('emails.partes.boton', ['url' => route('ticket.gest', ['id' => $ticket->id]), 'texto' => "Ver ticket #{$ticket->id}"])
@endsection
