<?php

namespace App\Http\Controllers;

use App\Http\Requests\AsociarUsuarioConGrupoRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\UpdateAlumnoRequest;
use App\Http\Resources\AlumnoCollection;
use App\Http\Resources\AlumnoResource;
use App\Models\Alumno;
use App\Models\Grupo;
use App\Models\RelacionAlumnoGrupo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AlumnoController extends Controller
{

    /**
     * Iniciar sesión como usuario tipo alumno.
     * @param LoginRequest $request La petición con el email y contraseña.
     * @return JsonResponse Contiene el token de acceso y los datos de usuario.
     */
    public function logAlumnoIn(LoginRequest $request)
    {

        // Buscar un alumno con el correo proporcionado.
        $user = Alumno::where('email', $request->email)->first();

        // Si el usuario no existe o la contraseña hasheada no coincide, devuelve una respuesta de fallo.
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials'
            ], 401);
        }

        // Esto lo utilizamos para eliminar todas sesiones existentes cuando el usuario inicia sesión.
        // $user->tokens()->delete();

        // Crear el token con el permiso (ability) de alumno.
        $token = $user->createToken('alumno-token', ['alumno'])->plainTextToken;

        return response()->json([
            'alumno' => $user,
            'token' => $token
        ]);

    }

    /**
     * Listar todos los alumnos (acceso de administrador).
     * @return AlumnoCollection Contiene una lista paginada de alumnos.
     */
    public function index(\Illuminate\Http\Request $request): AlumnoCollection
    {
        $query = Alumno::with('asociacionesConGrupos.grupo');

        // Filtro de búsqueda (Nombre, Apellidos o Email - Insensible a mayúsculas y tildes)
        $query->when($request->search, function ($q, $search) {
            $q->where(function ($sub) use ($search) {
                $sub->whereRaw('unaccent(nombre) ilike unaccent(?)', ["%{$search}%"])
                    ->orWhereRaw('unaccent(apellidos) ilike unaccent(?)', ["%{$search}%"])
                    ->orWhereRaw('unaccent(email) ilike unaccent(?)', ["%{$search}%"]);
            });
        });

        // Filtro por Grupo específico
        $query->when($request->id_grupo, function ($q, $idGrupo) {
            $q->whereHas('asociacionesConGrupos', function ($sub) use ($idGrupo) {
                $sub->where('id_grupo', $idGrupo);
            });
        });

        // Filtro especial: Alumnos sin grupo asignado
        $query->when($request->sin_grupo == 'true', function ($q) {
            $q->doesntHave('asociacionesConGrupos');
        });

        $alumnos = $query->paginate(10);

        return new AlumnoCollection($alumnos);

    }

    /**
     * Asociar un alumno a un grupo (acceso de administrador).
     * @param AsociarUsuarioConGrupoRequest $req La petición con la información necesaria.
     * @return JsonResponse La respuesta con la relación creada.
     */
    public function asociarAlumnoConGrupo(AsociarUsuarioConGrupoRequest $req) {

        $alumno = Alumno::findOrFail($req->id_alumno);
        $grupo = Grupo::findOrFail($req->id_grupo);


        $asoc = RelacionAlumnoGrupo::create([
            'id_alumno' => $req->id_alumno,
            'id_grupo' => $req->id_grupo,
            'curso' => $grupo->curso,
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $asoc
        ]);
    }

    /**
     * Consultar los datos del alumno autenticado actualmente.
     * @return JsonResource Los datos del alumno sin la contraseña.
     */
    public function consultarDatosUsuarioActual(): JsonResource
    {
        $alumno = Alumno::findOrFail(Auth::id());

        return new AlumnoResource($alumno);
    }

    public function actualizarDatosAlumnoActual(UpdateAlumnoRequest $req): JsonResource {

        $alumno = Alumno::findOrFail(Auth::id());

        $alumno->update($req->all());

        return new AlumnoResource($alumno);

    }

    /**
     * Actualizar los datos de cualquier alumno (acceso de administrador).
     */
    public function update(UpdateAlumnoRequest $req, $id): JsonResource
    {
        $alumno = Alumno::findOrFail($id);
        $alumno->update($req->all());

        return new AlumnoResource($alumno);
    }

    /**
     * Eliminar una asociación específica entre alumno y grupo.
     */
    public function eliminarAsociacion($id): JsonResponse
    {
        $asoc = RelacionAlumnoGrupo::findOrFail($id);
        $asoc->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Asociación eliminada correctamente'
        ]);
    }

}
