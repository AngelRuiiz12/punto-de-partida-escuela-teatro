<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CambiarEstadoPagoRequest extends FormRequest
{
    public function rules(): array {
        return [
            'estado' => 'required|in:VALIDADO,RECHAZADO', // Valores permitidos: VALIDADO o RECHAZADO
            'id_pago' => 'required',
        ];
    }
}
