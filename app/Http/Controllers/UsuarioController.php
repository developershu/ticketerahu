<?php

namespace App\Http\Controllers;

use App\Models\EspecialidadModel;
use Illuminate\Support\Facades\Hash;

use App\Models\RolModel;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class UsuarioController extends Controller
{
    //

    public function index()
    {
        $ticketera_id = Auth::user()->ticketera_id;
        $usuarios = User::where('ticketera_id', $ticketera_id)->get();
        $roles = RolModel::all();
        return view('usuarios', [
            'usuarios' => $usuarios,
            'roles' => $roles
        ]);
    }

    public function updateUser(Request $request, $id)
    {
        $usuario = User::find($id);
        if ($usuario) {
            $usuario->rol_id = $request->rol_id;
            $usuario->save();
            return response()->json(['success' => true]);
        }
    }
    public function validateUser(Request $request, $id)
    {
        $usuario = User::find($id);
        if ($usuario) {
            if ($usuario->validated) {
                $usuario->validated = 0;
                $usuario->save();
                return redirect()->route('usuario.dashboard')->with('success', 'Usuario invalidado correctamente.');
            } else {
                $usuario->validated = 1;
                $usuario->save();
                return redirect()->route('usuario.dashboard')->with('success', 'Usuario validado correctamente.');
            }
        }
    }

    public function recibeEmails(Request $request, $id)
    {
        $usuario = User::find($id);
        if ($usuario) {
            if ($usuario->recibe_emails) {
                $usuario->recibe_emails = 0;
                $usuario->save();
                return redirect()->route('usuario.dashboard')->with('success', 'Recibo de email desactivado.');
            } else {
                $usuario->recibe_emails = 1;
                $usuario->save();
                return redirect()->route('usuario.dashboard')->with('success', 'Recibo de email activado.');
            }
        }
    }
    /**
     * El administrador asigna una contraseña nueva a un usuario de su ticketera.
     * Ruta protegida (solo administradores). Los usuarios cambian su propia contraseña
     * con el sistema de Laravel con token (Auth\PasswordResetLinkController / NewPasswordController).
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

        // Solo usuarios de la misma ticketera que el administrador
        $usuario = User::where('id', $id)
            ->where('ticketera_id', Auth::user()->ticketera_id)
            ->firstOrFail();

        $usuario->password = Hash::make($request->input('password'));
        $usuario->requestsPassword = 0;
        $usuario->save();

        return redirect()->route('usuario.dashboard')->with('success', 'Contraseña de ' . $usuario->name_and_surname . ' actualizada.');
    }
}
