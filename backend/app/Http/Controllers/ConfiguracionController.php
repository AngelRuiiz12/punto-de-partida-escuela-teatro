<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\EstablecerCursoActualRequest;
use App\Models\PropiedadConfiguracion;
use Illuminate\Http\Request;

class ConfiguracionController extends Controller
{
    // Uso de constantes para evitar errores.
    private const DESCRIPCION_PROPIEDAD_CURSO_ACTUAL = "Esta propiedad hace referencia al curso académico actual, usado como filtro por defecto en algunas consultas importantes cuando no se indica otro curso manualmente.";
    private const NOMBRE_PROPIEDAD_CURSO_ACTUAL = "curso_actual";

    public function establecerCursoActual(EstablecerCursoActualRequest $request) {

        $propiedad = PropiedadConfiguracion::where('nombre_propiedad', 'curso_actual')->first();

        if (!$propiedad) {
            $propiedad = new PropiedadConfiguracion([
                'nombre_propiedad' => self::NOMBRE_PROPIEDAD_CURSO_ACTUAL,
                'descripcion_propiedad' => self::DESCRIPCION_PROPIEDAD_CURSO_ACTUAL,
                'valor_propiedad' => $request->curso_actual,
            ]);
            $propiedad->save();

            return response()->json([
                'success' => true,
                'data' => $propiedad
            ]);
        }

        $propiedad->valor_propiedad = $request->curso_actual;
        $propiedad->save();

        return response()->json([
            'success' => true,
            'data' => $propiedad
        ]);

    }

    public function consultarCursoActual() {

        $propiedad = PropiedadConfiguracion::where('nombre_propiedad', 'curso_actual')->first();

        if (!$propiedad) {
            return response()->json([
                'success' => false,
                'message' => 'No hay curso actual especificado.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'curso' => $propiedad->valor_propiedad
        ]);
    }
}
