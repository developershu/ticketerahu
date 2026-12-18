{{-- Botón: @include('emails.partes.boton', ['url' => ..., 'texto' => ...]). Debajo va el link escrito, por si el botón no funciona. --}}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 16px;">
    <tr>
        <td align="center" bgcolor="#003764" style="background-color:#003764; border-radius:24px; mso-padding-alt:12px 28px;">
            <a href="{{ $url }}" style="display:inline-block; padding:12px 28px; color:#ffffff; font-size:15px; font-weight:bold; text-decoration:none;">{{ $texto }}</a>
        </td>
    </tr>
</table>
<p style="margin:0; color:#6b7280; font-size:12px;">
    Si el botón no funciona, copie este enlace en el navegador:<br>
    <a href="{{ $url }}" style="color:#003764; word-break:break-all;">{{ $url }}</a>
</p>
