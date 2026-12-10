<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\DashboardTicketModel;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;

class ProfileController extends Controller
{
    /** Mi perfil: datos de la cuenta y cambio de contraseña. */
    public function edit(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Profile/Edit', [
            'perfil' => [
                'nombre' => $user->name_and_surname,
                'email' => $user->email,
                'ticketera' => DashboardTicketModel::find($user->ticketera_id)?->titulo,
            ],
        ]);
    }

    /**
     * Actualiza el usuario (email con el que inicia sesión). El nombre lo cambia un administrador.
     * Antes también guardaba "especialidad_id", una columna que no existe en users, y el guardado fallaba.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->email = $request->validated('email');
        $user->save();

        return Redirect::route('profile.edit')->with('success', 'Perfil actualizado.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validateWithBag('userDeletion', [
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
