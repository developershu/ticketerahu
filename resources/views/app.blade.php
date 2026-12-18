<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    {{-- Nombre de la cookie del token CSRF; resources/js/bootstrap.js se lo pasa a axios --}}
    <meta name="xsrf-cookie" content="{{ config('session.xsrf_cookie') }}">

    <title inertia>Ticketera HU</title>
    <link rel="icon" href="{{ asset('images/favicon_color.png') }}" type="image/png">

    <!-- Tipografía institucional (Manual de Marca HU): Montserrat regular, medium, semibold, bold y black -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;900&display=swap">

    <!-- Íconos (se mantienen los mismos que usaba el sistema en Blade) -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    {{-- @routes (Ziggy) publica las rutas con nombre de Laravel para usar route('...') desde React --}}
    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>

<body class="font-sans antialiased bg-gray-50 text-gray-800">
    @inertia
</body>

</html>
