<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pago extends Model {

    protected $table = "pagos";
    protected $primaryKey = "id_pago";

    protected $fillable = [
        'id_alumno',
        'id_periodo',
        'importe',
        'fecha',
        'metodo_pago',
        'tipo_pago',
        'estado',
        'id_grupo'
    ];

    protected $hidden = [
        'created_at',
        'updated_at'
    ];

    /**
     * Relación con el modelo Alumno.
     */
    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'id_alumno', 'id_alumno');
    }

    /**
     * Relación con el modelo PeriodoPago.
     */
    public function periodoPago(): BelongsTo
    {
        return $this->belongsTo(PeriodoPago::class, 'id_periodo', 'id_periodo');
    }
}
