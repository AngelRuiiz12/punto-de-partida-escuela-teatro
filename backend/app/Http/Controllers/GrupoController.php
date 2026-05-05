<?php

namespace App\Http\Controllers;

use App\Http\Resources\GrupoResource;
use App\Models\Grupo;
use App\Http\Requests\CreateGrupoRequest;
use Illuminate\Http\JsonResponse;

class GrupoController extends Controller
{

    public function index() {

        $grupos = Grupo::with('asociacionesConAlumnos.alumno')->get();

        return GrupoResource::collection($grupos);

    }

    public function store(CreateGrupoRequest $request): GrupoResource
    {
        $grupo = Grupo::create($request->validated());
        return new GrupoResource($grupo->load('asociacionesConAlumnos.alumno'));
    }

    public function destroy($id): JsonResponse
    {
        $grupo = Grupo::findOrFail($id);
        $grupo->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Grupo eliminado correctamente'
        ]);
    }

}
