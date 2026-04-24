<?php

namespace App\Http\Controllers;

use App\Http\Requests\CambiarEstadoPagoRequest;
use App\Http\Requests\CreatePagoRequest;
use App\Http\Resources\PagoResource;
use App\Models\Pago;
use App\Models\PeriodoPago;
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
    public function listarTodosLosPagos()
    {
        $pagos = Pago::with(['alumno', 'periodoPago'])
            ->orderBy('fecha', 'desc')
            ->paginate(15);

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
