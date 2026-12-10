<?php

namespace App\Http\Middleware;

use App\Models\DashboardTicketModel;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * Plantilla Blade raíz que se carga en la primera visita: resources/views/app.blade.php
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Datos que reciben TODAS las páginas de React como props (usePage().props).
     * Los errores de validación ($errors) los comparte Inertia automáticamente.
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),

            // fn () => ... : se calcula solo cuando se responde una página de React,
            // así las vistas Blade que quedan no hacen esta consulta de más.
            'auth' => fn () => [
                'user' => ($user = $request->user()) ? [
                    'id' => $user->id,
                    'name' => $user->name_and_surname,
                    'email' => $user->email,
                    'rol_id' => (int) $user->rol_id,
                    'is_admin' => (int) $user->rol_id === 2,
                    'ticketera_id' => $user->ticketera_id,
                    'ticketera' => DashboardTicketModel::find($user->ticketera_id)?->titulo,
                ] : null,
            ],

            // Mensajes de los redirect()->with('success'|'error'|'warning'|'status', '...')
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }
}
