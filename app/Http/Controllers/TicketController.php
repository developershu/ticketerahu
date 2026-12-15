<?php

namespace App\Http\Controllers;

use App\Mail\ticketResponsed;
use App\Mail\ticketClosed;
use App\Mail\ticketCreatedAgent;
use App\Mail\ticketCreated;
use App\Mail\ticketReopen;
use App\Mail\ticketRestoreIp;
use App\Models\AreaModel;
use App\Models\ClienteModel;
use App\Models\DashboardTicketModel;
use App\Models\DepartamentoModel;
use App\Models\PrioridadModel;
use App\Models\TipoProblemaModel;
use App\Models\TicketModel;
use App\Models\AdjuntoModel;
use App\Models\AdjuntoTicketModel;
use App\Models\AdjuntoTicketResponseModel;
use App\Models\EstadoModel;
use App\Models\User;
use App\Models\TicketeraTicketModel;
use App\Models\TicketRespuestaModel;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;

class TicketController extends Controller
{
    // Ticketera que pide "Tipo de problema" al crear un ticket (antes estaba fijo en la vista: $data['id'] == 4)
    private const TICKETERA_CON_TIPO_PROBLEMA = 4;

    // Adjuntos permitidos. La lista también está en resources/js/Components/FileUpload.jsx (aviso al usuario).
    // No agregar php, html, svg ni similares: la carpeta de adjuntos es pública y el servidor podría ejecutarlos.
    private const ADJUNTO_EXTENSIONES = [
        'jpg', 'jpeg', 'png', 'gif', 'webp',
        'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt', 'zip',
        'mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v', '3gp',
    ];
    private const ADJUNTO_MAX_MB = 50;

    public function index()
    {
        return Inertia::render('Ticketeras/Index', [
            'ticketeras' => DashboardTicketModel::orderBy('id')->get(['id', 'titulo', 'descripcion', 'icono']),
        ]);
    }

    public function load_create_view(Request $request)
    {
        // Antes la tarjeta mandaba título, detalle y pretext por la URL; ahora solo el id y se busca en la base
        $ticketera = DashboardTicketModel::findOrFail($request->query('id'));

        return Inertia::render('Tickets/Create', [
            'ticketera' => $ticketera->only(['id', 'titulo', 'detalle', 'pretext']),
            'departamentos' => DepartamentoModel::orderBy('nombre')->get(['id', 'nombre']),
            'tiposProblema' => TipoProblemaModel::orderBy('nombre')->get(['id', 'nombre']),
            'pideTipoProblema' => (int) $ticketera->id === self::TICKETERA_CON_TIPO_PROBLEMA,
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'ticketera_id' => 'required|exists:dashboard_tickets,id',
            'asunto' => 'required|string|max:75',
            'detalle' => 'required|string',
            'departamento_id' => 'required|exists:departamento,id',
            'email' => 'required|exists:cliente,email',
            ...$this->reglasAdjuntos(),
        ], [
            ...$this->mensajesAdjuntos(),
            'ticketera_id.required' => 'No se indicó la ticketera.',
            'asunto.required' => 'Debe ingresar un asunto.',
            'asunto.max' => 'El asunto puede tener como máximo 75 caracteres.',
            'detalle.required' => 'Debe proporcionar un detalle del ticket.',
            'departamento_id.required' => 'Debe seleccionar un departamento.',
            'departamento_id.exists' => 'El departamento seleccionado no es válido.',
            'email.required' => 'Debe proporcionar un correo institucional.',
            'email.exists' => 'El correo institucional no existe.'
        ]);

        $email = $request->input('email');
        $cliente = ClienteModel::where('email', $email)->first();

        $ticket = TicketModel::create([
            'asunto' => $request->input('asunto'),
            'cliente_id' => $cliente->id,
            'departamento_id' => $request->input('departamento_id'),
            'tipo_problema_id' => $request->input('tipo_de_problema') ? $request->input('tipo_de_problema') : 7,
            'cuerpo' => $request->input('detalle'),
            'estado_id' => 1,
            'device_ip' => $request->ip()
        ]);

        // Manejo de archivos subidos desde el campo "files"
        if ($request->hasFile('files')) {
            foreach ($request->file('files') as $file) {
                $adjunto = $this->guardarAdjunto($file);

                // Vincula el adjunto al ticket
                AdjuntoTicketModel::create([
                    'adjunto_id' => $adjunto->id,
                    'ticket_id' => $ticket->id
                ]);
            }
        }

        TicketeraTicketModel::create([
            'ticketera_id' => $request->input('ticketera_id'),
            'ticket_id' => $ticket->id,
            'type' => "ticket"
        ]);

        if ($email == 'direccion.administrativa@hospital.uncu.edu.ar') {
            Mail::to('direccionadministrativa@hospital.uncu.edu.ar')->send(new ticketCreated($ticket));
        } else {
            Mail::to($email)->send(new ticketCreated($ticket));
        }



        $emailsAgents = User::where('ticketera_id', $request->input('ticketera_id'))->where('recibe_emails', 1)->get()->pluck('email')->toArray();
        // Un solo envío con todos los agentes en copia oculta, en lugar de un correo por agente
        if (!empty($emailsAgents)) {
            Mail::to(config('mail.from.address'))->bcc($emailsAgents)->send(new ticketCreatedAgent($ticket));
        }

        return redirect()->route('ticket.gest', ['id' => $ticket->id])->with('success', 'Ticket enviado correctamente.');
    }

    public function show_own_tickets(Request $request)
    {
        $email = trim((string) $request->query('email', ''));
        $tickets = collect();
        if ($email !== '') {
            $cliente = ClienteModel::where('email', $email)->first();
            if ($cliente) {
                $tickets = TicketModel::paraListado()
                    ->where('cliente_id', $cliente->id)
                    ->where(fn ($q) => $this->cerradosSoloDelAnio($q, now()->year))
                    ->orderByDesc('created_at')
                    ->get();
            }
        }

        return Inertia::render('Tickets/MyTickets', [
            'email' => $email,
            'buscado' => $email !== '',
            'tickets' => $tickets->map->toListItem()->values(),
            'filtros' => $this->opcionesFiltrosTickets(),
        ]);
    }

    public function gest_ticket($id, Request $request)
    {
        $ticket = TicketModel::with(['cliente', 'tipoProblema', 'departamento', 'area', 'estado'])->findOrFail($id);
        $ticketera = $ticket->ticketera()->first();

        // Cualquiera que tenga el link puede ver el ticket. Antes un visitante solo entraba desde la IP
        // con la que se creó; se quitó por decisión del área (además, en Docker la IP puede no ser la real).

        $user = Auth::user();
        // Los botones de gestión (cerrar, detener, reasignar...) solo para el staff de la ticketera del ticket
        $puedeGestionar = $user && $ticketera && (int) $ticketera->id === (int) $user->ticketera_id;

        return Inertia::render('Tickets/Show', [
            'ticket' => [
                'id' => $ticket->id,
                'asunto' => $ticket->asunto,
                'cuerpo' => $ticket->cuerpo,
                'created_at' => $ticket->created_at?->toIso8601String(),
                'updated_at' => $ticket->updated_at?->toIso8601String(),
                'estado' => $ticket->estado ? $ticket->estado->only(['id', 'nombre']) : null,
                'cliente_email' => $ticket->cliente?->email,
                'departamento' => $ticket->departamento?->nombre,
                'tipo_problema' => $ticket->tipoProblema?->nombre,
                'area' => $ticket->area ? $ticket->area->only(['id', 'nombre']) : null,
                'reopenMotivo' => $ticket->reopenMotivo,
                'cerrado_por' => $ticket->cerrado_por ? User::find($ticket->cerrado_por)?->name_and_surname : null,
                'ticketera' => $ticketera ? $ticketera->only(['id', 'titulo']) : null,
                'adjuntos' => $this->adjuntosDe(AdjuntoTicketModel::class, [$ticket->id])->get($ticket->id, []),
            ],
            'respuestas' => fn () => $this->respuestasDe($ticket),
            'puedeGestionar' => $puedeGestionar,
            // Para los modales de reasignar ticketera y asignar sub área
            'ticketeras' => $puedeGestionar ? DashboardTicketModel::orderBy('titulo')->get(['id', 'titulo']) : [],
            'areas' => $puedeGestionar && $ticketera ? AreaModel::where('ticketera_id', $ticketera->id)->orderBy('nombre')->get(['id', 'nombre']) : [],
        ]);
    }

    /**
     * Respuestas de un ticket, ordenadas, con autor y adjuntos (3 consultas en total, sin importar la cantidad).
     * personal_id guarda el id del usuario del staff, o el email del cliente cuando responde el cliente.
     */
    private function respuestasDe(TicketModel $ticket): array
    {
        $respuestas = TicketRespuestaModel::where('ticket_id', $ticket->id)->orderBy('created_at')->orderBy('id')->get();

        $staffIds = $respuestas->pluck('personal_id')->filter(fn ($p) => is_numeric($p))->unique();
        $staff = User::whereIn('id', $staffIds)->get(['id', 'name_and_surname', 'email'])->keyBy('id');
        $adjuntos = $this->adjuntosDe(AdjuntoTicketResponseModel::class, $respuestas->pluck('id'));

        return $respuestas->map(function ($r) use ($staff, $adjuntos) {
            $esStaff = is_numeric($r->personal_id);
            $usuario = $esStaff ? $staff->get((int) $r->personal_id) : null;

            return [
                'id' => $r->id,
                'cuerpo' => $r->cuerpo,
                'created_at' => $r->created_at?->toIso8601String(),
                'es_staff' => $esStaff,
                'autor' => $esStaff ? ($usuario?->name_and_surname ?? 'Staff') : $r->personal_id,
                'autor_email' => $esStaff ? $usuario?->email : $r->personal_id,
                'adjuntos' => $adjuntos->get($r->id, []),
            ];
        })->values()->all();
    }

    /**
     * Adjuntos agrupados por id de ticket (o de respuesta), a partir de la tabla intermedia indicada
     * (adjunto_ticket o adjunto_ticket_respuesta, que usan la columna ticket_id).
     */
    private function adjuntosDe(string $tablaIntermedia, $ids)
    {
        $vinculos = $tablaIntermedia::whereIn('ticket_id', $ids)->get(['adjunto_id', 'ticket_id']);
        $archivos = AdjuntoModel::whereIn('id', $vinculos->pluck('adjunto_id'))->get()->keyBy('id');

        return $vinculos->groupBy('ticket_id')->map(fn ($grupo) => $grupo->map(function ($v) use ($archivos) {
            $archivo = $archivos->get($v->adjunto_id);
            if (!$archivo) {
                return null;
            }

            return [
                'id' => $archivo->id,
                'nombre' => $archivo->nombre,
                'url' => asset($archivo->path),
                'extension' => strtolower(pathinfo($archivo->path, PATHINFO_EXTENSION)),
            ];
        })->filter()->values()->all());
    }

    public function ticket_response_store(Request $request)
    {
        $request->validate(
            ['ticket_id' => 'required|exists:ticket,id', 'detalle' => 'required|string', ...$this->reglasAdjuntos()],
            ['detalle.required' => 'La respuesta no puede estar vacía.', ...$this->mensajesAdjuntos()]
        );

        $ticket = TicketModel::where('id', $request->input('ticket_id'))->first();
        if ($ticket->estado_id != 4) {
            $cliente_id = TicketModel::where('id', $request->input('ticket_id'))->first()->cliente_id;
            $email = ClienteModel::find($cliente_id)->email;
            // Responde el cliente si no hay sesión, o si un usuario del staff contesta un ticket que pidió él mismo
            // (el email de su cuenta es el del ticket). Antes se decidía comparando la IP.
            if (!Auth::check() || strcasecmp(Auth::user()->email, $email) === 0) {
                $personal_id = $email;
                $ticket->estado_id = 2; //Respondido por cliente
                $ticket->save();
            } else {
                $personal_id = Auth::id();
                $ticket->estado_id = 3; //Respondido por staff
                // Se guarda antes de encolar el correo, que muestra el estado leyéndolo de la base
                $ticket->save();
                if ($email == 'direccion.administrativa@hospital.uncu.edu.ar') { //se redireccionan los tickets provenientes de direccion.administrativa@hospital.uncu.edu.ar
                    Mail::to('direccionadministrativa@hospital.uncu.edu.ar')->send(new ticketResponsed($ticket));
                } else {
                    Mail::to($email)->send(new ticketResponsed($ticket));
                }
            }
            $ticket_response = TicketRespuestaModel::create([
                'ticket_id' => $request->input('ticket_id'),
                'cuerpo' => $request->input('detalle'),
                'personal_id' => $personal_id
            ]);

            // Manejo de archivos subidos desde el campo "files"
            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $file) {
                    $adjunto = $this->guardarAdjunto($file);

                    // Vincula el adjunto al ticket
                    AdjuntoTicketResponseModel::create([
                        'adjunto_id' => $adjunto->id,
                        'ticket_id' => $ticket_response->id
                    ]);
                }
            }
            return redirect()->back()->with('success', 'Respuesta enviada correctamente.');
        } else {
            return redirect()->back();
        }
    }

    /**
     * Consulta liviana que hace la pantalla del ticket cada 5 segundos.
     * Recibe el id de la última respuesta que ya tiene la página (lastId) y el estado actual (estadoId).
     * Antes comparaba fechas restando 3 horas a mano por la zona horaria; ahora compara ids.
     */
    public function checkNewMessages($ticketId)
    {
        $lastId = (int) request()->query('lastId', 0);
        $estadoId = (int) request()->query('estadoId', 0);

        $hayNuevas = TicketRespuestaModel::where('ticket_id', $ticketId)->where('id', '>', $lastId)->exists();
        // También avisa si otro usuario cambió el estado (cerró, detuvo o reabrió el ticket)
        $cambioEstado = $estadoId && (int) TicketModel::where('id', $ticketId)->value('estado_id') !== $estadoId;

        return response()->json(['newMessages' => $hayNuevas || $cambioEstado]);
    }

    public function tickets_dashboard($typeSort = null, $id = null)
    {
        $ticketera_id = Auth::user()->ticketera_id;

        // Obtén y normaliza los IDs
        $tickets_id = TicketeraTicketModel::where('ticketera_id', $ticketera_id)
            ->pluck('ticket_id')
            ->unique()
            ->map(function ($id) {
                return (int) $id; // Asegúrate de que sean enteros
            });

        // Los cerrados se muestran por año de creación (por defecto el actual), igual que en producción
        $anio = (int) request('anio', now()->year);
        if ($anio < 2000 || $anio > now()->year) {
            $anio = now()->year; // valor escrito a mano en la URL fuera de rango
        }

        // Verifica si hay IDs antes de consultar
        if ($tickets_id->isEmpty()) {
            $tickets = collect(); // Colección vacía si no hay IDs
        } else {
            // Inicia la consulta para obtener los tickets
            // with(): trae cliente, tipo de problema, etc. en una consulta por tabla, en vez de una por ticket
            $query = TicketModel::paraListado()
                ->whereIn('id', $tickets_id)
                ->where(fn ($q) => $this->cerradosSoloDelAnio($q, $anio));

            // Si sortArea no es 0, filtra por area_id
            if ($typeSort === 'area') {
                $query->where('area_id', $id)->where('estado_id', '!=', 4);
            }

            // Si sortEstado no es 0, filtra por estado_id
            if ($typeSort === 'estado') {
                if ($id == 1) {
                    $query->where('estado_id', $id)->where('area_id', null);
                } else {
                    $query->where('estado_id', $id);
                }
            }

            // Ejecuta la consulta y obtiene los tickets
            $tickets = $query->orderByDesc('created_at')->get();
        }

        // Título según el atajo con el que se llegó (tarjeta de estado o de sub área del inicio)
        $filtroActivo = null;
        if ($typeSort === 'estado' && $id) {
            $nombre = EstadoModel::find($id)?->nombre;
            $filtroActivo = $nombre ? ($id == 1 ? "$nombre (sin sub área)" : $nombre) : null;
        } elseif ($typeSort === 'area' && $id) {
            $nombre = AreaModel::find($id)?->nombre;
            $filtroActivo = $nombre ? "Sub área: $nombre (abiertos)" : null;
        }

        // Años para el selector: desde el primer ticket cerrado de la ticketera hasta el actual
        $primerAnio = $tickets_id->isEmpty() ? null : TicketModel::whereIn('id', $tickets_id)
            ->where('estado_id', 4)
            ->min(DB::raw('YEAR(created_at)'));
        $anios = range(now()->year, min((int) ($primerAnio ?: now()->year), $anio));

        return Inertia::render('Tickets/Index', [
            'tickets' => $tickets->map->toListItem()->values(),
            'filtros' => $this->opcionesFiltrosTickets(),
            'filtroActivo' => $filtroActivo,
            'anio' => $anio,
            'anios' => $anios,
            // El selector solo tiene sentido donde puede haber cerrados (no en sub áreas ni en otros estados)
            'mostrarAnio' => $typeSort === null || ($typeSort === 'estado' && (int) $id === 4),
        ]);
    }



    public function area_estados_dashboard()
    {
        $ticketeraId = Auth::user()->ticketera_id;

        // Tickets de la ticketera del usuario (ticketera_ticket une ticket con ticketera)
        $base = fn () => TicketModel::join('ticketera_ticket', 'ticket.id', '=', 'ticketera_ticket.ticket_id')
            ->where('ticketera_ticket.ticketera_id', $ticketeraId);

        // Una consulta agrupada por estado en lugar de un count() por tarjeta.
        // Los "Pendientes" (estado 1) solo cuentan los que todavía no tienen sub área.
        $porEstado = $base()
            ->where(fn ($q) => $q->where('ticket.estado_id', '!=', 1)->orWhereNull('ticket.area_id'))
            // "Cerrado" cuenta solo los tickets creados en el año actual (igual que en producción)
            ->where(fn ($q) => $this->cerradosSoloDelAnio($q, now()->year, 'ticket.'))
            ->groupBy('ticket.estado_id')
            ->selectRaw('ticket.estado_id, COUNT(*) as total')
            ->pluck('total', 'estado_id');

        // Tickets abiertos (no cerrados) por sub área
        $porArea = $base()
            ->whereNotNull('ticket.area_id')
            ->where('ticket.estado_id', '!=', 4)
            ->groupBy('ticket.area_id')
            ->selectRaw('ticket.area_id, COUNT(*) as total')
            ->pluck('total', 'area_id');

        $estados = EstadoModel::orderBy('id')->get()->map(fn ($estado) => [
            'id' => $estado->id,
            'nombre' => $estado->nombre,
            'icon' => $estado->icon,
            'description' => $estado->description,
            'count' => (int) ($porEstado[$estado->id] ?? 0),
        ]);

        $areas = AreaModel::where('ticketera_id', $ticketeraId)->orderBy('nombre')->get()->map(fn ($area) => [
            'id' => $area->id,
            'nombre' => $area->nombre,
            'icon' => $area->icon,
            'pendientes' => (int) ($porArea[$area->id] ?? 0),
        ]);

        return Inertia::render('Dashboard/Home', [
            'estados' => $estados,
            'areas' => $areas,
            'anio' => now()->year,
        ]);
    }

    public function close_ticket(Request $request, $id = null)
    {
        if (!$id) {
            $id = $request->input('ticket_id');
        }

        $ticket = TicketModel::find($id);

        if ($request->input('detalle') != '<p><br></p>' && $request->input('detalle') != null) {
            $this->ticket_response_store($request);
        }

        $ticket->estado_id = 4; //Cerrado
        $ticket->cerrado_por = Auth::user()->id;
        $ticket->reopenMotivo = null;
        $ticket->save();
        $email = ClienteModel::find($ticket->cliente_id)->email;

        if ($email == 'direccion.administrativa@hospital.uncu.edu.ar') {
            Mail::to('direccionadministrativa@hospital.uncu.edu.ar')->send(new ticketClosed($ticket));
        } else {
            Mail::to($email)->send(new ticketClosed($ticket));
        }

        if ($ticket->area_id) {
            $typeSort = "area";
            $area_id = $ticket->area_id;

            return redirect()->route('ticket.dashboard', ["typeSort" => $typeSort, "id" => $area_id])->with('success', 'Ticket #' . $id . ' cerrado con exito.');
        } else {
            return redirect()->route('ticket_sorting.dashboard')->with('success', 'Ticket #' . $id . ' cerrado con exito.');
        }
    }

    public function reassign(Request $request)
    {
        $ticketeraTicket = TicketeraTicketModel::where('ticket_id', $request->input('id'))->first();

        if ($request->input('ticketera_id')) {
            $ticketeraTicket->ticketera_id = $request->input('ticketera_id'); //Cerrado
            $ticket = TicketModel::find($ticketeraTicket->ticket_id);
            $ticket->area_id = null;
            $ticket->estado_id = 1;
            $ticket->save();
        } else if ($request->input('area_id')) {
            $ticket = TicketModel::find($request->input('id'));
            $ticket->area_id = $request->input('area_id'); //Cerrado
            $ticket->estado_id = 1;
            $ticket->save();
        }
        $ticketeraTicket->save();
        return redirect()->route('ticket.gest', ['id' => $ticket->id])->with('success', 'Ticket #' . $request->input('id') . ' reasignado con exito.');
    }

    public function reopen_ticket(Request $request, $id = null)
    {
        if (!$id) {
            $id = $request->input('ticket_id');
        }

        $ticket = TicketModel::find($id);

        $request->validate(
            ['reopenMotivo' => 'required|string|max:50'],
            ['reopenMotivo.required' => 'Indicá el motivo para reabrir el ticket.', 'reopenMotivo.max' => 'El motivo puede tener como máximo 50 caracteres.']
        );

        $ticket->estado_id = 1; //Pendiente
        $ticket->reopenMotivo = $request->input('reopenMotivo');
        $ticket->save();

        // La ticketera se toma del ticket. Antes se leía de un campo 'ticketera_id' que el formulario
        // no enviaba, así que el aviso de reapertura no le llegaba a ningún agente.
        $ticketeraId = $ticket->ticketera()->first()?->id;
        $emailsAgents = User::where('ticketera_id', $ticketeraId)->where('recibe_emails', 1)->get()->pluck('email')->toArray();
        // Un solo envío con todos los agentes en copia oculta, en lugar de un correo por agente
        if (!empty($emailsAgents)) {
            Mail::to(config('mail.from.address'))->bcc($emailsAgents)->send(new ticketReopen($ticket));
        }

        return redirect()->route('ticket.gest', ['id' => $ticket->id])->with('success', 'Ticket reabierto.');
    }

    public function send_restore_email(Request $request)
    {
        $ticket = TicketModel::find($request->input('id'));
        $email = ClienteModel::find($ticket->cliente_id)->email;

        if ($email == 'direccion.administrativa@hospital.uncu.edu.ar') {
            Mail::to('direccionadministrativa@hospital.uncu.edu.ar')->send(new ticketRestoreIp($ticket));
        } else {
            Mail::to($email)->send(new ticketRestoreIp($ticket));
        }


        return redirect()->route('ticketera.dashboard')->with('success', 'Correo de acceso enviado a ' . $email . ', revise su bandeja de entrada.');
    }

    public function restore_ticket_access(Request $request, $id = null)
    {
        $ticket = TicketModel::find($id);

        $ticket->device_ip = $request->ip();
        $ticket->save();

        return redirect()->route('ticket.gest', ['id' => $ticket->id])->with('success', 'Acceso validado correctamente, solo se podra acceder a este ticket desde este dispositivo.');
    }

    public function stop_ticket(Request $request, $id = null)
    {
        if (!$id) {
            $id = $request->input('ticket_id');
        }

        $ticket = TicketModel::find($id);

        $ticket->estado_id = 5; //Cerrado
        $ticket->reopenMotivo = null;
        $ticket->save();

        return redirect()->route('ticket.gest', ['id' => $ticket->id])->with('success', 'Ticket detenido exitosamente.');
    }

    public function unstop_ticket(Request $request, $id = null)
    {
        if (!$id) {
            $id = $request->input('ticket_id');
        }

        $ticket = TicketModel::find($id);

        $ticket->estado_id = 1; //Cerrado
        $ticket->save();

        return redirect()->route('ticket.gest', ['id' => $ticket->id])->with('success', 'Ticket enviado a pendientes exitosamente.');
    }

    /**
     * Condición para las consultas de tickets: los que no están cerrados, o los cerrados creados en $anio.
     * Uso: ->where(fn ($q) => $this->cerradosSoloDelAnio($q, $anio)). $tabla = 'ticket.' cuando la consulta tiene join.
     */
    private function cerradosSoloDelAnio($query, int $anio, string $tabla = '')
    {
        return $query->where($tabla . 'estado_id', '!=', 4)->orWhereYear($tabla . 'created_at', $anio);
    }

    private function reglasAdjuntos(): array
    {
        return [
            'files' => 'nullable|array',
            'files.*' => ['file', 'extensions:' . implode(',', self::ADJUNTO_EXTENSIONES), 'max:' . self::ADJUNTO_MAX_MB * 1024],
        ];
    }

    private function mensajesAdjuntos(): array
    {
        return [
            'files.*.extensions' => 'Hay un archivo de un tipo no permitido. Se aceptan imágenes, videos, PDF, Word, Excel, CSV, TXT y ZIP.',
            'files.*.max' => 'Cada archivo puede pesar hasta ' . self::ADJUNTO_MAX_MB . ' MB.',
            // "uploaded" y "file": PHP rechazó la subida (por ejemplo, supera upload_max_filesize del php.ini)
            'files.*.uploaded' => 'No se pudo subir uno de los archivos. Puede que sea demasiado pesado.',
            'files.*.file' => 'No se pudo subir uno de los archivos.',
        ];
    }

    /**
     * Guarda un archivo ya validado y crea su registro.
     * En el disco lleva un nombre al azar (no se puede adivinar el link ni elegir el nombre del archivo);
     * el nombre original queda en la base, para mostrarlo.
     */
    private function guardarAdjunto(UploadedFile $file): AdjuntoModel
    {
        $filename = Str::random(40) . '.' . strtolower($file->getClientOriginalExtension());
        $path = $file->storeAs('tickets_files', $filename, 'public');

        return AdjuntoModel::create([
            'nombre' => mb_substr($file->getClientOriginalName(), -255),
            'path' => 'storage/' . $path,
        ]);
    }

    /**
     * Opciones de los filtros de los listados de tickets (Mis tickets y listado del staff).
     */
    private function opcionesFiltrosTickets(): array
    {
        return [
            'tiposProblema' => TipoProblemaModel::orderBy('nombre')->pluck('nombre'),
            'departamentos' => DepartamentoModel::orderBy('nombre')->pluck('nombre'),
            'estados' => EstadoModel::orderBy('id')->get(['id', 'nombre']),
        ];
    }
}
