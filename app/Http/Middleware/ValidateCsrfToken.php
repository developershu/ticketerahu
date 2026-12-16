<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken as Middleware;
use Symfony\Component\HttpFoundation\Cookie;

/**
 * Igual que la protección CSRF de Laravel, pero la cookie del token tiene un nombre propio
 * (config session.xsrf_cookie) en lugar de "XSRF-TOKEN".
 *
 * Por qué: los navegadores no separan las cookies por puerto. Todos los sistemas Laravel del
 * servidor (172.22.112.22:10001, :10002...) comparten las cookies, y cada uno pisaba el
 * "XSRF-TOKEN" de los demás con un token cifrado con otra clave. Al volver a la Ticketera,
 * el siguiente envío fallaba con "419 Page Expired" y parecía que la sesión había vencido.
 *
 * El frontend lee la cookie con el mismo nombre (meta "xsrf-cookie" en app.blade.php y
 * resources/js/bootstrap.js) y la devuelve en el encabezado X-XSRF-TOKEN, que no cambia.
 */
class ValidateCsrfToken extends Middleware
{
    protected function newCookie($request, $config)
    {
        return new Cookie(
            // ?? : si la configuración en caché es anterior a este cambio (falta correr config:cache)
            $config['xsrf_cookie'] ?? 'XSRF-TOKEN',
            $request->session()->token(),
            $this->availableAt(60 * $config['lifetime']),
            $config['path'],
            $config['domain'],
            $config['secure'],
            false, // httpOnly: false, el JavaScript tiene que poder leerla
            false,
            $config['same_site'] ?? null,
            $config['partitioned'] ?? false
        );
    }
}
