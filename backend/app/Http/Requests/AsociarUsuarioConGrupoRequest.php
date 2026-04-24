<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AsociarUsuarioConGrupoRequest extends FormRequest
{

    public function rules() {
        return [
            'id_alumno' => 'required|numeric',
            'id_grupo' => 'required|numeric',
            'curso' => 'required',
        ];
    }

}
