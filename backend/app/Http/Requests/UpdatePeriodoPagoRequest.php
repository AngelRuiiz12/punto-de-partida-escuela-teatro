<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePeriodoPagoRequest extends FormRequest
{

    public function rules(): array {
        return [
            'id_periodo' => 'required|integer',
            'fecha_inicio' => 'required|date',
            'fecha_final' => 'required|date',
        ];
    }
}
