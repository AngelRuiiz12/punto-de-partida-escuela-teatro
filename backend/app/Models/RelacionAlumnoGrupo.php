<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RelacionAlumnoGrupo extends Model
{

    protected $table = "rel_alumnos_grupos";
    protected $primaryKey = "id_alumno_grupo";

    protected $fillable = [
        'id_alumno',
        'id_grupo',
        'curso'
    ];

    public function alumno(): BelongsTo {
        return $this->belongsTo(Alumno::class, 'id_alumno', 'id_alumno');
    }

    public function grupo(): BelongsTo {
        return $this->belongsTo(Grupo::class, 'id_grupo', 'id_grupo');
    }

    protected $hidden = [
        'created_at',
        'updated_at'
    ];

}
