<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PasswordController extends Controller
{
    /**
     * Cambio de contraseña desde "Mi perfil" (pide la contraseña actual).
     * Los errores van en la bolsa 'updatePassword' para no mezclarse con los del formulario de datos.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validateWithBag(
            'updatePassword',
            [
                'current_password' => ['required', 'current_password'],
                // min:8 igual que Password::defaults(), pero así se pueden dar los mensajes en español
                'password' => ['required', 'string', 'min:8', 'confirmed'],
            ],
            [
                'current_password.required' => 'Ingresá tu contraseña actual.',
                'current_password.current_password' => 'La contraseña actual no es correcta.',
                'password.required' => 'Ingresá la contraseña nueva.',
                'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
                'password.confirmed' => 'Las contraseñas no coinciden.',
            ]
        );

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Contraseña actualizada.');
    }
}
