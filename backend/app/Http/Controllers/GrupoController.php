<?php

namespace App\Http\Controllers;

use App\Http\Requests\CrearNuevoCursoAcademicoRequest;
use App\Http\Resources\GrupoResource;
use App\Models\Grupo;
use App\Http\Requests\CreateGrupoRequest;
use App\Models\PropiedadConfiguracion;
use Illuminate\Http\JsonResponse;

class GrupoController extends Controller
{

    public function index(\Illuminate\Http\Request $request) {

        $query = Grupo::withCount('asociacionesConAlumnos')->orderBy('curso', 'desc');

        // Filtro por Profesor (Insensible a mayúsculas y tildes - para PostgreSQL)
        $query->when($request->profesor, function ($q, $profesor) {
            $q->whereRaw('unaccent(profesor) ilike unaccent(?)', ["%" . $profesor . "%"]);
        });

        // Filtro por Nivel (Insensible a mayúsculas y tildes - para PostgreSQL)
        $query->when($request->nivel, function ($q, $nivel) {
            $q->whereRaw('unaccent(nivel) ilike unaccent(?)', ["%" . $nivel . "%"]);
        });

        // Filtrar por curso si está especificado en la petición.
        $query->when($request->curso, function ($q, $curso) {
            $q->where('curso', $curso);
        });

        $cursoActual = PropiedadConfiguracion::where('nombre_propiedad', 'curso_actual')->first();

        // En caso de que no se indique curso para filtrar, pero si hay uno presente en las configuraciones, úsalo.
        if ($cursoActual && !$request->curso) {
            $query->where('curso', $cursoActual->valor_propiedad);
        }

        $grupos = $query->paginate($request->input('per_page', 10));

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

    public function update(CreateGrupoRequest $request, $id): GrupoResource {

        $grupo = Grupo::findOrFail($id);

        $grupo->update($request->validated());

        return new GrupoResource($grupo->load('asociacionesConAlumnos.alumno'));

    }

    public function crearNuevoCursoAcademico(CrearNuevoCursoAcademicoRequest $req)
    {
        $grupos = Grupo::whereIn('id_grupo', $req->ids_grupos)->get();

        // Copiar cada grupo existente seleccionado pero con el curso nuevo indicado.
        $dataToInsert = $grupos->map(function ($grupo) use ($req) {
            return [
                'dia'             => $grupo->dia,
                'hora'            => $grupo->hora,
                'profesor'        => $grupo->profesor,
                'nivel'           => $grupo->nivel,
                'sala'            => $grupo->sala,
                'num_max_alumnos' => $grupo->num_max_alumnos,
                'curso'           => $req->curso,
                'created_at'      => now(), // Insertar varios registros de una con ::insert no crea los timestamps automáticamente.
                'updated_at'      => now(),
            ];
        })->toArray();

        // Insertar todos de una con un solo request.
        Grupo::insert($dataToInsert);

        // Tenemos que volver a consultar los registros insertados, porque `Grupo::insert` no devuelve registros.
        $nuevos_grupos = Grupo::where('curso', $req->curso)
            ->get();

        return GrupoResource::collection($nuevos_grupos);
    }

}
