<?php

namespace App\Http\Controllers;

use App\Models\ClienteModel;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Correos institucionales habilitados para crear tickets (tabla cliente).
 * Compartidos por todas las ticketeras.
 */
class ClienteController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Clientes', [
            'clientes' => ClienteModel::orderBy('email')->get(['id', 'email', 'name', 'surname']),
        ]);
    }

    public function store(Request $request)
    {
        $datos = $request->validate(
            [
                'nombre' => 'required|string|max:50',
                'apellido' => 'required|string|max:50',
                // nombre.apellido@hospital.uncu.edu.ar (el formulario arma el email completo)
                'email' => ['required', 'max:255', 'regex:/^[a-zñáéíóúü]+\.[a-zñáéíóúü]+@hospital\.uncu\.edu\.ar$/iu', 'unique:cliente,email'],
            ],
            [
                'nombre.required' => 'Ingresá el nombre.',
                'apellido.required' => 'Ingresá el apellido.',
                'email.required' => 'Ingresá el email institucional.',
                'email.regex' => 'El email debe tener el formato nombre.apellido@hospital.uncu.edu.ar.',
                'email.unique' => 'El email ' . $request->input('email') . ' ya existe.',
            ]
        );

        ClienteModel::create([
            'email' => mb_strtolower($datos['email']),
            'name' => $datos['nombre'],
            'surname' => $datos['apellido'],
        ]);

        return back()->with('success', 'Correo institucional agregado correctamente.');
    }
}
