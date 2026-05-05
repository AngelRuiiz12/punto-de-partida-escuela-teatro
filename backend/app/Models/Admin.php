<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Admin extends Authenticatable
{

    // Propiedad que permite autenticación con sanctum.
    use hasApiTokens;

    // Nombre de la tabla
    protected $table = "administradores";

    // Nombre de la clave primaria, por defecto eloquent espera el nombre 'id', por eso lo especificamos.
    protected $primaryKey = "id_administrador";

    // Desactivamos los timestamps porque la tabla no los tiene.
    public $timestamps = false;

    // Propiedades que se pueden asignar con 'mass assignment'.
    protected $fillable = [
        'nombre_usuario',
        'email',
        'password'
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
}
