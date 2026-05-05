<?php

namespace App\Http\Controllers;

use App\Http\Resources\GrupoResource;
use App\Models\Grupo;

class GrupoController extends Controller
{

    public function index() {

        $grupos = Grupo::with('asociacionesConAlumnos.alumno')->get();

        return GrupoResource::collection($grupos);

    }

}
