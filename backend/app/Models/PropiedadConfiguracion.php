<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PropiedadConfiguracion extends Model
{

    protected $table = 'app_config_properties';
    protected $primaryKey = 'id_propiedad';

    protected $fillable = [
      'nombre_propiedad',
      'descripcion_propiedad',
      'valor_propiedad'
    ];

    protected $hidden = [
        'created_at',
        'updated_at'
    ];
}
