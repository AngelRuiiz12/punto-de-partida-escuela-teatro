<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreatePagoRequest extends FormRequest
{

    public function rules(): array {
        return [
            'id_periodo' => 'required',
            'importe' => 'required',
            'metodo_pago' => 'required',
            'tipo_pago' => 'required',
            'id_grupo' => 'required|numeric'
        ];
    }

}
