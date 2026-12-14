<?php

namespace App\Mail;

use App\Models\TicketModel;

class ticketResponsed extends CorreoEnCola
{
    public $ticket;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct(TicketModel $ticket)
    {
        $this->ticket = $ticket;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->view('emails.ticketResponsed')
                    ->subject('Su Ticket ha sido Respondido');
    }
}
