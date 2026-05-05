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
    public function index(): AlumnoCollection
    {
        $alumnos = Alumno::with('asociacionesConGrupos.grupo')->paginate(10);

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

        $asoc = RelacionAlumnoGrupo::create($req->all());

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

}
