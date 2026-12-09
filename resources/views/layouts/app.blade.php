<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>Ticketera HU</title>
    <link rel="icon" href="{{ asset('images/hu_icon.png') }}" type="image/x-icon">

    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <!-- Bootstrap CSS: se mantiene la 4.5.2 porque los estilos actuales dependen de ella (revisar en el rediseño) -->
    <link href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">

    <!-- jQuery completo (no "slim": usuarios.blade.php usa $.ajax) y Bootstrap 5 JS (las vistas usan data-bs-toggle y bootstrap.Modal).
         Van en el <head> porque los scripts de las vistas se ejecutan antes del final del <body>. -->
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>

    <!-- Custom Styles -->
    <style>
        .search_input {
            margin-left: 5% !important;
            border: 1px solid gray !important;
            border-radius: 8px !important;
            padding: 0.375rem 0.75rem !important;
            font-size: 1rem !important;
            background-color: #F8F9FA;
        }

        .form-group .input-group {
            max-width: 165px;
            /* Ajusta el ancho máximo del input */
        }

        .form-group input {
            border: 1px solid gray;
            border-top-left-radius: 5px;
            /* Bordes redondeados superior izquierdo */
            border-bottom-left-radius: 5px;
            /* Bordes redondeados inferior izquierdo */
        }

        .input-group-append {
            border-top-right-radius: 5px;
            /* Bordes redondeados superior derecho */
            border-bottom-right-radius: 5px;
            /* Bordes redondeados inferior derecho */
        }

        .grid {
            display: grid;
            grid-template-columns: repeat(2, 240px);
            grid-gap: 32px;
            position: relative;
            z-index: 1;
        }

        html {
            box-sizing: border-box;
            -webkit-font-smoothing: antialiased;
        }

        * {
            box-sizing: inherit;

            &:before,
            &:after {
                box-sizing: inherit;
            }
        }

        a {
            text-decoration: none !important;
        }

        
    </style>

    <!-- Scripts -->
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body class="font-sans antialiased">
    <div class="min-h-screen bg-gray-100">
        @include('layouts.navigation')

        <!-- Page Heading -->
        @isset($header)
            <header class="bg-gray-100 shadow">
                <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    {{ $header }}
                </div>
            </header>
        @endisset

        <!-- Page Content -->
        <main>
            {{ $slot }}
        </main>
    </div>
</body>

</html>
