<?php

namespace App\Http\Controllers;

use App\Http\Resources\GrupoResource;
use App\Models\Grupo;
use App\Http\Requests\CreateGrupoRequest;
use Illuminate\Http\JsonResponse;

class GrupoController extends Controller
{

    public function index(\Illuminate\Http\Request $request) {

        $query = Grupo::withCount('asociacionesConAlumnos');

        // Filtro por Profesor (Insensible a mayúsculas y tildes - para PostgreSQL)
        $query->when($request->profesor, function ($q, $profesor) {
            $q->whereRaw('unaccent(profesor) ilike unaccent(?)', ["%" . $profesor . "%"]);
        });

        // Filtro por Nivel (Insensible a mayúsculas y tildes - para PostgreSQL)
        $query->when($request->nivel, function ($q, $nivel) {
            $q->whereRaw('unaccent(nivel) ilike unaccent(?)', ["%" . $nivel . "%"]);
        });

        $grupos = $query->get();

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
