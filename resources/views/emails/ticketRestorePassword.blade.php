@extends('emails.layout', ['titulo' => 'Restablecer contraseña', 'resumen' => 'El enlace vence en 60 minutos'])

@section('contenido')
    <p style="margin:0;">Recibimos un pedido para restablecer la contraseña de <strong>{{ $email }}</strong>.</p>
    @include('emails.partes.boton', ['url' => $url, 'texto' => 'Restablecer contraseña'])
    <p style="margin:20px 0 0;">El enlace vence en 60 minutos y se puede usar una sola vez. Si usted no solicitó el cambio, desestime este correo: su contraseña sigue siendo la misma.</p>
@endsection
