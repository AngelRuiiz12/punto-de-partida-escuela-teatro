<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PeriodoPago extends Model {

    protected $table = "periodos_pago";
    protected $primaryKey = "id_periodo";

    protected $fillable = [
        'fecha_inicio',
        'fecha_final'
    ];

    protected $hidden = [
        'created_at',
        'updated_at'
    ];
}
