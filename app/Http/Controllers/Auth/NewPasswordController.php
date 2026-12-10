<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class NewPasswordController extends Controller
{
    /**
     * Pantalla para escribir la contraseña nueva (link del correo: /reset-password/{token}?email=...).
     */
    public function create(Request $request): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $request->route('token'),
            'email' => $request->query('email', ''),
        ]);
    }

    /**
     * Cambia la contraseña si el token es válido (vence a los 60 minutos y sirve una sola vez).
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'token' => ['required'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ], [
            'password.required' => 'Ingresá la contraseña nueva.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
            'password.min' => 'La contraseña debe tener al menos :min caracteres.',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user) use ($request) {
                // Un mismo email puede tener usuarios en varias ticketeras: se actualizan todos,
                // ya que la persona demostró ser dueña del correo.
                User::where('email', $user->email)->update([
                    'password' => Hash::make($request->password),
                    'remember_token' => Str::random(60),
                    'requestsPassword' => 0,
                ]);

                event(new PasswordReset($user));
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return redirect()->route('login')->with('status', 'Contraseña cambiada correctamente. Ya podés iniciar sesión.');
        }

        $mensaje = $status === Password::INVALID_TOKEN
            ? 'El enlace venció o ya fue usado. Pedí uno nuevo desde "¿Olvidaste tu contraseña?".'
            : 'No se pudo cambiar la contraseña. Verificá el email.';

        return back()->withErrors(['email' => $mensaje]);
    }
}
