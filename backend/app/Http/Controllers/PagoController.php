<?php

namespace App\Http\Controllers;

use App\Http\Requests\CambiarEstadoPagoRequest;
use App\Http\Requests\CreatePagoRequest;
use App\Http\Resources\PagoResource;
use App\Models\Alumno;
use App\Models\Pago;
use App\Models\PeriodoPago;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PagoController extends Controller
{

    public function guardarNuevoPago(CreatePagoRequest $request) {

        // Verificar que existe el periodo de pago especificado.
        $periodoPago = PeriodoPago::findOrFail($request->id_periodo);

        $pago = Pago::create([
            'id_periodo' => $request->id_periodo,
            'id_alumno' => Auth::id(), // Esto solo puede ser ejecutado cuando está autenticado como un alumno, no como un admin.
            'fecha' => now()->toDateString(),
            'importe' => $request->importe,
            'estado' => 'PENDIENTE', // Como pendiente para empezar, luego un admin lo cambia.
            'metodo_pago' => $request->metodo_pago,
            'tipo_pago' => $request->tipo_pago,
            'id_grupo' => $request->id_grupo,
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $pago
        ]);

    }

    /**
     * Listar todos los pagos realizados por alumnos.
     * Solo accesible por administradores.
     */
    public function listarTodosLosPagos(Request $req)
    {
        $ids_alumnos = [];

        if ($req->apellido) {
            $ids_alumnos = Alumno::whereRaw('unaccent(apellidos) ilike unaccent(?)', ["%{$req->apellido}%"])
                ->pluck('id_alumno')
                ->toArray();

            if (count($ids_alumnos) == 0) {
                return PagoResource::collection([]);
            }
        }

        $pagos = Pago::query()
            ->when($req->id_grupo, function ($query, $id_grupo) {
                $query->where('id_grupo', $id_grupo);
            })
            ->when($req->id_alumno, function ($query, $id_alumno) {
                $query->where('id_alumno', $id_alumno);
            })
            ->when($req->id_periodo, function ($query, $id_periodo) {
                $query->where('id_periodo', $id_periodo);
            })
            ->when($req->estado, function ($query, $estado) {
                $query->where('estado', strtoupper($estado));
            })
            ->when($req->metodo_pago, function ($query, $metodo_pago) {
                $query->where('metodo_pago', strtoupper($metodo_pago));
            })
            ->when(!empty($ids_alumnos), function ($query) use ($ids_alumnos) {
                $query->whereIn('id_alumno', $ids_alumnos);
            })
            ->with('alumno:id_alumno,nombre,apellidos')
            ->orderBy('fecha', 'desc')
            ->paginate(10);

        return PagoResource::collection($pagos);
    }

    /**
     * Listar todos los pagos asociados con el alumno actual.
     * Solo accesible por alumnos.
     */
    public function consultarPagosUsuarioActual()
    {

        $pagos = Pago::with(['periodoPago'])
            ->orderBy('fecha', 'desc')
            ->where('id_alumno', Auth::id())
            ->paginate(15);

        return PagoResource::collection($pagos);

    }

    public function cambiarEstadoPago(CambiarEstadoPagoRequest $req) {

        $pago = Pago::findOrFail($req->id_pago);

        $pago->update([
            'estado' => $req->estado
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $pago
        ]);

    }

}
