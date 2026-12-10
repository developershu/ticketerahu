<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use App\Models\DashboardTicketModel;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\ValidationException; // Asegúrate de tener esta línea


class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register', [
            'ticketeras' => DashboardTicketModel::orderBy('titulo')->get(['id', 'titulo']),
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */

    public function store(Request $request): RedirectResponse
    {
        // Validaciones iniciales
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'ticketera' => ['required', 'int', 'exists:dashboard_tickets,id'],
            'email' => ['required', 'string', 'email', 'lowercase', 'max:255', 'unique:' . User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ], [
            'name.required' => 'Ingresá tu nombre y apellido.',
            'ticketera.required' => 'Elegí una ticketera.',
            'ticketera.exists' => 'La ticketera elegida no es válida.',
            'email.required' => 'Ingresá tu email.',
            'email.email' => 'El email no es válido.',
            'email.lowercase' => 'El email debe estar en minúsculas.',
            'email.unique' => 'Ya existe una cuenta con ese email.',
            'password.required' => 'Ingresá una contraseña.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
            'password.min' => 'La contraseña debe tener al menos :min caracteres.',
        ]);

        // Crear el usuario
        $user = User::create([
            'name_and_surname' => $request->name,
            'email' => $request->email,
            'ticketera_id' => $request->ticketera,
            'password' => Hash::make($request->password),
            'validated' => false, // Asegúrate de que la cuenta no esté validada de entrada
        ]);

        // Verifica si el usuario fue creado sin validación
        if (!$user->validated) {
            // Antes se lanzaba como error de validación; es un aviso, así que se muestra como mensaje en el login
            return redirect()->route('login')->with(
                'warning',
                'Tu cuenta fue creada y debe ser validada. Comunicate con el administrador de la ticketera de tu área para solicitar la validación con los siguientes datos: (' . $user->name_and_surname . ', ' . $user->email . ').'
            );
        }

        // Dispara el evento de registro del usuario
        event(new Registered($user));

        // Redirige al login
        return redirect(route('login', [], false));
    }
}
