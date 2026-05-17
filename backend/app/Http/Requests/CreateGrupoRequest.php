<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateGrupoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'dia' => 'required|string',
            'hora' => 'required|string',
            'profesor' => 'required|string',
            'nivel' => 'required|string',
            'sala' => 'required|string',
            'num_max_alumnos' => 'required|integer|min:1',
            'curso' => 'required|string'
        ];
    }
}
