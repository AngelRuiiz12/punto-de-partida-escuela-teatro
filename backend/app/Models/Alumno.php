<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Alumno extends Authenticatable
{

    // Propiedad que permite autenticación con sanctum.
    use hasApiTokens;

    // Nombre de la tabla
    protected $table = "alumnos";

    // Nombre de la clave primaria, por defecto eloquent espera el nombre 'id', por eso lo especificamos.
    protected $primaryKey = "id_alumno";

    // Propiedades que se pueden asignar con 'mass assignment'.
    protected $fillable = [
        'nombre',
        "apellidos",
        'email',
        'password',
        "telefono",
        'titular_cuenta',
        'iban',
        'entidad_bancaria',
        'certificado_bancario',
    ];

    // Propiedades que no se incluyen en el json si se devuelve el objeto al usuario final.
    protected $hidden = [
        'password'
    ];

    // Conversiones que se hacen al crear el objeto.
    // 1. Al asignar la contraseña al objeto se hashea.
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function asociacionesConGrupos(): HasMany {
        return $this->hasMany(RelacionAlumnoGrupo::class, 'id_alumno', 'id_alumno');
    }
}
