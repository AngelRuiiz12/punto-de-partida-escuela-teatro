<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlumnoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id_alumno' => $this->id_alumno,
            'nombre' => $this->nombre,
            'apellidos' => $this->apellidos,
            'email' => $this->email,
            'telefono' => $this->telefono,
            'titular_cuenta' => $this->titular_cuenta,
            'iban' => $this->iban,
            'entidad_bancaria' => $this->entidad_bancaria,
            'certificado_bancario' => $this->certificado_bancario,
            'matriculaciones' => $this->asociacionesConGrupos->map(function ($asoc) {
                $g = $asoc->grupo;
                return [
                    'id_alumno_grupo' => $asoc->id_alumno_grupo,
                    'id_grupo' => $asoc->id_grupo,
                    'nombre_grupo' => $g ? "{$g->nivel} - {$g->dia} ({$g->hora})" : 'Grupo Desconocido',
                    'curso' => $asoc->grupo->curso,
                ];
            })
        ];
    }
}
