<?php

namespace App\Http\Controllers;

use App\Models\GuideModel;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

/**
 * Manual de usuario. Las guías se cargan directamente en la tabla "guides":
 * - type: 0 = guía completa, 1 = guía rápida
 * - admin: 1 = solo para el staff (usuarios con sesión), 0 = para todos
 * - icon: HTML del ícono (ej. <i class="fa-solid fa-ticket"></i>), body: HTML del editor
 */
class UserGuideController extends Controller
{
    public function index()
    {
        $staff = Auth::check();

        $guias = GuideModel::orderBy('id')
            ->get(['id', 'title', 'description', 'icon', 'type', 'admin'])
            // Antes el chequeo era if (Auth()), que siempre da verdadero; la vista ocultaba las de staff
            // a los visitantes, pero acá se filtran en el servidor para no enviarlas.
            ->filter(fn ($g) => $staff || !$this->flag($g->admin))
            ->map(fn ($g) => [
                'id' => $g->id,
                'titulo' => $g->title,
                'descripcion' => $g->description,
                'icono' => $g->icon,
                'rapida' => $this->flag($g->type),
                'staff' => $this->flag($g->admin),
            ])
            ->values();

        return Inertia::render('Guides/Index', ['guias' => $guias]);
    }

    public function guide($id)
    {
        $guia = GuideModel::findOrFail($id);

        // Las guías para el staff no se pueden abrir sin sesión (antes bastaba con conocer el id)
        if ($this->flag($guia->admin) && !Auth::check()) {
            return redirect()->route('login');
        }

        return Inertia::render('Guides/Show', [
            'guia' => [
                'id' => $guia->id,
                'titulo' => $guia->title,
                'descripcion' => $guia->description,
                'icono' => $guia->icon,
                'cuerpo' => $guia->body,
                'rapida' => $this->flag($guia->type),
                'actualizada' => $guia->updated_at?->toIso8601String(),
            ],
        ]);
    }

    /** type y admin son binary(1): pueden venir como '0'/'1' o como bytes 0x00/0x01. */
    private function flag($valor): bool
    {
        return in_array($valor, ['1', "\x01", 1, true], true);
    }
}
