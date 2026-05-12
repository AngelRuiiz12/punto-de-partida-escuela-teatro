<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GrupoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id_grupo' => $this->id_grupo,
            'dia' => $this->dia,
            'hora' => $this->hora,
            'profesor' => $this->profesor,
            'nivel' => $this->nivel,
            'sala' => $this->sala,
            'num_max_alumnos' => $this->num_max_alumnos,
            'num_alumnos' => $this->asociaciones_con_alumnos_count ?? $this->asociacionesConAlumnos->count(),
            'alumnos' => $this->whenLoaded('asociacionesConAlumnos', function () {
                return $this->asociacionesConAlumnos->map(function ($asoc) {
                    return [
                        'id_alumno_grupo' => $asoc->id_alumno_grupo,
                        'id_alumno' => $asoc->id_alumno,
                        'nombre' => $asoc->alumno->nombre . ' ' . $asoc->alumno->apellidos,
                        'email' => $asoc->alumno->email,
                        'curso' => $asoc->curso
                    ];
                });
            })
        ];
    }
}
