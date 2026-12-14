<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Base de todos los correos del sistema.
 * ShouldQueue: Mail::to(...)->send(...) no manda el correo en el momento, lo anota en la tabla "jobs"
 * y lo envía el proceso "php artisan queue:work" (el contenedor worker).
 * Si ese proceso no está corriendo, los correos quedan esperando en la tabla.
 */
abstract class CorreoEnCola extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /** Intentos antes de darlo por fallido (queda en la tabla failed_jobs). */
    public $tries = 3;

    /** Segundos de espera antes del segundo y del tercer intento. */
    public $backoff = [60, 300];
}
