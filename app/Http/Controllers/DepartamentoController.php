<?php

namespace App\Http\Controllers;

use App\Models\DepartamentoModel;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/** Departamentos del hospital (compartidos por todas las ticketeras). */
class DepartamentoController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Departamentos', [
            'departamentos' => DepartamentoModel::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function store(Request $request)
    {
        $datos = $this->validar($request);
        DepartamentoModel::create(['nombre' => $datos['nombre']]);

        return back()->with('success', 'Departamento agregado correctamente.');
    }

    public function edit(Request $request)
    {
        $departamento = DepartamentoModel::findOrFail($request->input('id'));
        $datos = $this->validar($request, $departamento->id);

        $departamento->nombre = $datos['nombre'];
        $departamento->save();

        return back()->with('success', 'Departamento editado correctamente.');
    }

    private function validar(Request $request, $ignorarId = null): array
    {
        return $request->validate(
            ['nombre' => ['required', 'string', 'max:255', Rule::unique('departamento', 'nombre')->ignore($ignorarId)]],
            [
                'nombre.required' => 'Ingresá el nombre del departamento.',
                'nombre.unique' => 'El departamento ' . $request->input('nombre') . ' ya existe.',
            ]
        );
    }
}
