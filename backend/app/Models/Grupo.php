<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Grupo extends Model
{

    protected $table = 'grupos';
    protected $primaryKey = 'id_grupo';

    protected $fillable = [
        'id_grupo',
        'dia',
        'hora',
        'profesor',
        'nivel',
        'sala',
        'num_max_alumnos',
        'curso'
    ];

    protected $hidden = [
        'updated_at',
        'created_at',
    ];

    public function asociacionesConAlumnos(): HasMany {
        return $this->hasMany(RelacionAlumnoGrupo::class, 'id_grupo', 'id_grupo');
    }

}
