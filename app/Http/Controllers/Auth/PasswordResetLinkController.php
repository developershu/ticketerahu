<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Pantalla "Olvidé mi contraseña".
     */
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    /**
     * Envía el correo con el link (con token) para restablecer la contraseña.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate(
            ['email' => ['required', 'email']],
            ['email.required' => 'Ingresá tu email.', 'email.email' => 'El email no es válido.']
        );

        $status = Password::sendResetLink($request->only('email'));

        if ($status === Password::RESET_THROTTLED) {
            return back()->withErrors(['email' => 'Ya se envió un correo hace instantes. Esperá un minuto antes de pedir otro.']);
        }

        if ($status === Password::RESET_LINK_SENT) {
            // Se sigue marcando el pedido para que el administrador vea quién solicitó el cambio (pantalla Staff)
            User::where('email', $request->input('email'))->update(['requestsPassword' => 1]);
        }

        // Mismo mensaje exista o no la cuenta, para no revelar qué emails están registrados
        return redirect()->route('login')
            ->with('status', 'Si el correo corresponde a una cuenta, vas a recibir un mail con un enlace para restablecer la contraseña.');
    }
}
