<?php

namespace App\Models;

use Carbon\Traits\Timestamp;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;

class TicketModel extends Model
{
    protected $table = 'ticket';

    public $timestamps = true;

    protected $fillable = [
        'asunto',
        'cuerpo',
        'estado_id',
        'departamento_id',
        'cliente_id',
        'prioridad_id',
        'tipo_problema_id',
        'area_id',
        'cerrado_por',
        'reopenMotivo',
        'device_ip'
    ];

    // Relaciones "pertenece a": permiten usar $ticket->cliente->email en lugar de
    // ClienteModel::find($ticket->cliente_id)->email, y cargarlas todas juntas con with().
    public function cliente()
    {
        return $this->belongsTo(ClienteModel::class, 'cliente_id');
    }

    public function tipoProblema()
    {
        return $this->belongsTo(TipoProblemaModel::class, 'tipo_problema_id');
    }

    public function departamento()
    {
        return $this->belongsTo(DepartamentoModel::class, 'departamento_id');
    }

    public function area()
    {
        return $this->belongsTo(AreaModel::class, 'area_id');
    }

    public function estado()
    {
        return $this->belongsTo(EstadoModel::class, 'estado_id');
    }

    /**
     * Consulta para los listados: solo las columnas que usa toListItem() y sus relaciones.
     * No trae "cuerpo": las imágenes pegadas en el editor se guardan dentro de ese texto
     * y con miles de tickets se agotaba la memoria de PHP (error 500 en la lista de cerrados).
     * Uso: TicketModel::paraListado()->where(...)->get()
     */
    public function scopeParaListado($query)
    {
        return $query
            ->select(['id', 'asunto', 'created_at', 'cliente_id', 'tipo_problema_id', 'departamento_id', 'area_id', 'estado_id'])
            ->with(['cliente', 'tipoProblema', 'departamento', 'area', 'estado']);
    }

    /**
     * Datos de un ticket para los listados de React (Mis tickets y listado del staff).
     * Requiere haber armado la consulta con paraListado().
     */
    public function toListItem(): array
    {
        return [
            'id' => $this->id,
            'asunto' => $this->asunto,
            'created_at' => $this->created_at?->toIso8601String(),
            'cliente_email' => $this->cliente?->email,
            'tipo_problema' => $this->tipoProblema?->nombre,
            'departamento' => $this->departamento?->nombre,
            'area' => $this->area?->nombre,
            'estado' => $this->estado ? ['id' => $this->estado->id, 'nombre' => $this->estado->nombre] : null,
        ];
    }

    public function ticketera()
    {
        return $this->hasOneThrough(
            DashboardTicketModel::class,
            TicketeraTicketModel::class,
            'ticket_id',       // FK en ticketera_ticket hacia ticket
            'id',              // PK en ticketera (tabla final)
            'id',              // PK en ticket (modelo actual)
            'ticketera_id'     // FK en ticketera_ticket hacia ticketera
        );
    }
}
