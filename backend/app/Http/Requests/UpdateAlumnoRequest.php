<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAlumnoRequest extends FormRequest
{

    public function rules(): array {
        return [
            'nombre' => 'required',
            'apellidos' => 'required',
            'telefono' => 'required',
        ];
    }
}
