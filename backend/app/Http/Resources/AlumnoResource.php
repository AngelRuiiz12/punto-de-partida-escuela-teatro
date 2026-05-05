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
            'matriculaciones' => $this->asociacionesConGrupos->map(function ($asoc) {
                return [
                    'id_alumno_grupo' => $asoc->id_alumno_grupo,
                    'id_grupo' => $asoc->id_grupo,
                    'nombre_grupo' => $asoc->grupo->nombre ?? 'N/A',
                    'curso' => $asoc->curso,
                ];
            })
        ];
    }
}
