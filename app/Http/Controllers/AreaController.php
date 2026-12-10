<?php

namespace App\Http\Controllers;

use App\Models\AreaModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/** Sub áreas de la ticketera del administrador logueado. */
class AreaController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Areas', [
            'areas' => AreaModel::where('ticketera_id', Auth::user()->ticketera_id)->orderBy('nombre')->get(['id', 'nombre', 'icon']),
        ]);
    }

    public function store(Request $request)
    {
        $datos = $this->validar($request);

        AreaModel::create([
            'nombre' => $datos['nombre'],
            'ticketera_id' => Auth::user()->ticketera_id,
            'icon' => $this->icono($datos['icon'] ?? null),
        ]);

        return back()->with('success', 'Sub área agregada correctamente.');
    }

    public function edit(Request $request)
    {
        // Solo sub áreas de la propia ticketera
        $area = AreaModel::where('id', $request->input('id'))->where('ticketera_id', Auth::user()->ticketera_id)->firstOrFail();
        $datos = $this->validar($request, $area->id);

        $area->nombre = $datos['nombre'];
        $area->icon = $this->icono($datos['icon'] ?? null);
        $area->save();

        return back()->with('success', 'Sub área editada correctamente.');
    }

    /**
     * El nombre no se puede repetir dentro de la misma ticketera (antes no se podía repetir entre
     * ninguna ticketera). El ícono es el nombre de Font Awesome sin el "fa-" (ej. "house").
     */
    private function validar(Request $request, $ignorarId = null): array
    {
        return $request->validate(
            [
                'nombre' => [
                    'required', 'string', 'max:255',
                    Rule::unique('area', 'nombre')->where('ticketera_id', Auth::user()->ticketera_id)->ignore($ignorarId),
                ],
                'icon' => ['nullable', 'string', 'max:50', 'regex:/^[a-z0-9-]+$/'],
            ],
            [
                'nombre.required' => 'Ingresá el nombre de la sub área.',
                'nombre.unique' => 'Ya existe una sub área con ese nombre.',
                'icon.regex' => 'El ícono solo puede tener letras minúsculas, números y guiones (ej. house, user-doctor).',
            ]
        );
    }

    private function icono(?string $nombre): ?string
    {
        if (!$nombre) {
            return null;
        }

        return str_starts_with($nombre, 'fa-') ? $nombre : 'fa-' . $nombre;
    }
}
