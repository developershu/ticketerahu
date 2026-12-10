<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Correo para restablecer la contraseña.
 * $url es el link firmado con el token de Laravel (vence a los 60 minutos y sirve una sola vez).
 */
class ticketRestorePassword extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public string $email, public string $url)
    {
    }

    public function build()
    {
        return $this->view('emails.ticketRestorePassword')
            ->subject('Restaurar Contraseña');
    }
}
