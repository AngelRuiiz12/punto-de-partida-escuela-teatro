<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CambiarEstadoPagoRequest extends FormRequest
{
    public function rules(): array {
        return [
            'estado' => 'required|in:VALIDADO,RECHAZADO,PENDIENTE', // Valores permitidos: VALIDADO, RECHAZADO o PENDIENTE
            'id_pago' => 'required',
        ];
    }
}
