<?php

use App\Http\Controllers\ConfiguracionController;
use App\Http\Controllers\GrupoController;
use App\Http\Controllers\PeriodoPagoController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\PagoController;


// Rutas individuales, no protegidas por autenticación.

Route::post('/login', [AlumnoController::class, 'logAlumnoIn']); // Ruta para alumnos
Route::post('/admin/login', [AdminController::class, 'logAdminIn']); // Ruta para admins
Route::get('/health', function () {
   return response()->json([
       'message' => 'The application is running.'
   ]);
});

// Rutas accesibles a cualquier usuario autenticado, sea alumno o admin.
Route::middleware(['auth:sanctum'])->group(function () {

    Route::get('/periodos-pago', [PeriodoPagoController::class, 'index']); // Listar los periodos de pago existentes con paginación.

    Route::get('/grupos', [GrupoController::class, 'index']);
});

/**
 * Grupo de rutas solo accesibles a los alumnos.
 * El permiso (ability) se asigna a la hora de inicio de sesión.
 */
Route::middleware(['auth:sanctum', 'ability:alumno'])->group(function () {

    Route::get('/alumnotest', function () {
       return response()->json([
           "status" => "success"
       ], 200);
    });

    // Donde los alumnos introducen pagos (manualmente para fase 1)
    Route::post('/pagos/nuevo-pago', [PagoController::class, 'guardarNuevoPago']);

    // Obtener pagos del alumno actual.
    Route::get('/pagos/mis-pagos', [PagoController::class, 'consultarPagosUsuarioActual']);

    // Consultar los datos del alumno actual.
    Route::get('/alumno/datos', [AlumnoController::class, 'consultarDatosUsuarioActual']);
    Route::put('/alumno/datos', [AlumnoController::class, 'actualizarDatosAlumnoActual']);
    Route::put('/alumno/password', [AlumnoController::class, 'cambiarPasswordAlumnoActual']);
    Route::post('/alumno/datos-pago', [AlumnoController::class, 'actualizarDatosPagoAlumnoActual']);

});

/**
 * Grupo de rutas solo accesibles a los administradores.
 * El permiso (ability) se asigna a la hora de inicio de sesión.
 */
Route::middleware(['auth:sanctum', 'ability:admin'])->group(function () {

    // Añade el prefijo /periodos-pago a la URI de todas las rutas del grupo.
    Route::group(['prefix' => 'periodos-pago'], function () {

        Route::post('/', [PeriodoPagoController::class, 'create']); // Crear un nuevo periodo de pago.
        Route::put('/', [PeriodoPagoController::class, 'update']); // Actualizar periodos de pago existentes
        Route::delete('/{id}', [PeriodoPagoController::class, 'delete']);

    });

    Route::get('/alumnos', [AlumnoController::class, 'index']); // Listar todos los alumnos con paginación.
    Route::put('/alumnos/{id}', [AlumnoController::class, 'update']); // Actualizar un alumno
    Route::post('/alumnos/grupos/asociar', [AlumnoController::class, 'asociarAlumnoConGrupo']);
    Route::delete('/alumnos/grupos/asociar/{id}', [AlumnoController::class, 'eliminarAsociacion']); // Eliminar asociación

    Route::post('/grupos', [GrupoController::class, 'store']); // Crear grupo
    Route::put('/grupos/{id}', [GrupoController::class, 'update']);
    Route::delete('/grupos/{id}', [GrupoController::class, 'destroy']); // Eliminar grupo
    Route::post('/grupos/nuevo-curso', [GrupoController::class, 'crearNuevoCursoAcademico']);

    // Rutas para gestión de pagos
    Route::get('/pagos', [PagoController::class, 'listarTodosLosPagos']); // Listar todos los pagos realizados por alumnos.

    // Ruta para cambiar estado (PENDIENTE, VALIDADO, RECHAZADO) de los pagos.
    Route::post('/pagos/cambiar-estado', [PagoController::class, 'cambiarEstadoPago']);

    Route::group(['prefix' => 'config'], function () {

        Route::get('/curso-actual', [ConfiguracionController::class, 'consultarCursoActual']);
        Route::post('/curso-actual', [ConfiguracionController::class, 'establecerCursoActual']);
    });

    Route::get('/admintest', function () {
        return response()->json([
            "status" => "success"
        ]);
    });

});
