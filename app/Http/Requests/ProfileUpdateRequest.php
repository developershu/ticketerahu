<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * El email (usuario) no se puede repetir dentro de la misma ticketera.
     * La misma persona puede tener una cuenta en varias ticketeras con el mismo email
     * (al iniciar sesión elige la ticketera), por eso no es único en toda la tabla.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'email' => [
                'required', 'string', 'lowercase', 'max:255',
                Rule::unique(User::class)->where('ticketera_id', $this->user()->ticketera_id)->ignore($this->user()->id),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'email.required' => 'Ingresá tu usuario.',
            'email.lowercase' => 'El usuario debe estar en minúsculas.',
            'email.unique' => 'Ya hay otra cuenta con ese usuario en tu ticketera.',
        ];
    }
}
