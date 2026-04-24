<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreatePeriodoPagoRequest extends FormRequest {

    public function rules(): array {

        return [
            'fecha_inicio' => 'required|date',
            'fecha_final' => 'required|date',
        ];
    }

}
