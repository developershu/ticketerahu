<?php

namespace App\Http\Controllers;

use App\Models\RolModel;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

/**
 * Administración del staff de la ticketera del administrador logueado.
 * Todas las acciones se limitan a usuarios de esa ticketera (antes un administrador podía
 * modificar usuarios de otras ticketeras cambiando el id en la URL).
 */
class UsuarioController extends Controller
{
    public function index()
    {
        $usuarios = User::where('ticketera_id', Auth::user()->ticketera_id)
            ->orderBy('name_and_surname')
            ->get()
            ->map(fn ($u) => [
                'id' => $u->id,
                'nombre' => $u->name_and_surname,
                'email' => $u->email,
                'rol_id' => (int) $u->rol_id,
                'validado' => (bool) $u->validated,
                'recibe_emails' => (bool) $u->recibe_emails,
                'pidio_contrasena' => (bool) $u->requestsPassword,
            ]);

        return Inertia::render('Admin/Usuarios', [
            'usuarios' => $usuarios,
            'roles' => RolModel::orderBy('id')->get(['id', 'nombre']),
        ]);
    }

    /** Cambia el rol (Staff / Administrador). */
    public function updateUser(Request $request, $id)
    {
        $request->validate(['rol_id' => 'required|exists:rol,id'], ['rol_id.*' => 'Elegí un rol válido.']);

        $usuario = $this->usuarioDeMiTicketera($id);
        $this->noEsUnoMismo($usuario);
        $usuario->rol_id = $request->input('rol_id');
        $usuario->save();

        return back()->with('success', 'Rol de ' . $usuario->name_and_surname . ' actualizado.');
    }

    /** Valida o invalida la cuenta (una cuenta sin validar no puede iniciar sesión). */
    public function validateUser($id)
    {
        $usuario = $this->usuarioDeMiTicketera($id);
        $this->noEsUnoMismo($usuario);
        $validado = (bool) $usuario->validated;

        $usuario->validated = $validado ? '0' : '1';
        $usuario->save();

        return back()->with('success', $validado ? 'Usuario invalidado correctamente.' : 'Usuario validado correctamente.');
    }

    /** Activa o desactiva los avisos por correo de tickets nuevos y reabiertos. */
    public function recibeEmails($id)
    {
        $usuario = $this->usuarioDeMiTicketera($id);
        $usuario->recibe_emails = $usuario->recibe_emails ? 0 : 1;
        $usuario->save();

        return back()->with('success', $usuario->recibe_emails ? 'Recibo de email activado.' : 'Recibo de email desactivado.');
    }

    /**
     * El administrador asigna una contraseña nueva a un usuario de su ticketera.
     * Los usuarios también pueden cambiarla solos con "¿Olvidaste tu contraseña?" (correo con token).
     */
    public function passwordUser(Request $request, $id)
    {
        $request->validate(
            ['password' => ['required', 'string', 'min:8']],
            [
                'password.required' => 'Ingresá la contraseña nueva.',
                'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            ]
        );

        $usuario = $this->usuarioDeMiTicketera($id);
        $usuario->password = Hash::make($request->input('password'));
        $usuario->requestsPassword = '0';
        $usuario->save();

        return back()->with('success', 'Contraseña de ' . $usuario->name_and_surname . ' actualizada.');
    }

    private function usuarioDeMiTicketera($id): User
    {
        return User::where('id', $id)->where('ticketera_id', Auth::user()->ticketera_id)->firstOrFail();
    }

    /** Evita que el administrador se quite el rol o se invalide a sí mismo y quede sin acceso. */
    private function noEsUnoMismo(User $usuario): void
    {
        abort_if($usuario->id === Auth::id(), 403, 'No podés cambiar tu propio rol ni invalidar tu propia cuenta.');
    }
}
