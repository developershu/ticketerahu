<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Inertia: agrega a cada respuesta los datos compartidos (usuario, mensajes flash)
        // y maneja las visitas que hace React sin recargar la página.
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ], replace: [
            // Cookie CSRF con nombre propio para no chocar con los otros sistemas del servidor
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class => \App\Http\Middleware\ValidateCsrfToken::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
