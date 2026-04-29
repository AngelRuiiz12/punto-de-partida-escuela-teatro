<?php

namespace App\Http\Controllers;

use App\Http\Resources\GrupoResource;
use App\Models\Grupo;

class GrupoController extends Controller
{

    public function index() {

        $grupos = Grupo::paginate(10);

        return GrupoResource::collection($grupos);

    }

}
