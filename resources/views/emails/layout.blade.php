{{--
    Diseño común de todos los correos (colores del Manual de Marca HU).

    Los programas de correo no entienden el CSS moderno: por eso va con tablas, estilos dentro de cada
    etiqueta y Arial. El logo va incrustado en el mensaje (embed), así se ve también fuera de la red del hospital.

    Uso:
    @extends('emails.layout', ['titulo' => '...', 'resumen' => 'texto que se ve en la bandeja junto al asunto'])
    @section('contenido') ... @endsection
--}}
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $titulo }}</title>
</head>

<body style="margin:0; padding:0; background-color:#f3f4f6;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0;">{{ $resumen ?? $titulo }}</div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f4f6">
        <tr>
            <td align="center" style="padding:24px 12px;">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff"
                    style="width:100%; max-width:600px; background-color:#ffffff; border-radius:12px; overflow:hidden; font-family:Arial,Helvetica,sans-serif;">

                    {{-- Encabezado azul con línea dorada --}}
                    <tr>
                        <td bgcolor="#003764" style="background-color:#003764; border-bottom:4px solid #C7A36E; padding:20px 32px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="left">
                                        <img src="{{ $message->embed(public_path('images/hu_logo_blanco.png')) }}" width="134" height="44"
                                            alt="Hospital Universitario" style="display:block; border:0; color:#ffffff; font-size:16px;">
                                    </td>
                                    <td align="right" style="color:#ffffff; font-size:13px; font-weight:bold; letter-spacing:1px;">TICKETERA</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:32px; color:#374151; font-size:15px; line-height:1.6;">
                            <h1 style="margin:0 0 16px; color:#003764; font-size:22px; line-height:1.3; font-weight:bold;">{{ $titulo }}</h1>
                            @yield('contenido')
                        </td>
                    </tr>

                    <tr>
                        <td bgcolor="#f9fafb" style="background-color:#f9fafb; border-top:1px solid #e5e7eb; padding:20px 32px; color:#59595b; font-size:12px; line-height:1.6;">
                            <strong style="color:#003764;">Hospital Universitario</strong> &middot; Universidad Nacional de Cuyo<br>
                            Este es un correo automático. Por favor no lo responda: la casilla no es monitoreada.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>
