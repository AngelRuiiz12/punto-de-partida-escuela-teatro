<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CrearNuevoCursoAcademicoRequest extends FormRequest
{
    public function rules(): array {
        return [
            'ids_grupos' => 'required|array', // Array de IDs de grupos existentes, las cuales se van a clonar para un nuevo curso.
            'curso' => 'required', // El curso que se va a crear, Ej. "2026" o "2026-2027" u otro formato parecido.
        ];
    }
}
