<?php

namespace App\Http\Controllers;

use App\Http\Requests\CambiarEstadoPagoRequest;
use App\Http\Requests\CreatePagoRequest;
use App\Http\Resources\PagoResource;
use App\Models\Pago;
use App\Models\PeriodoPago;
use Illuminate\Database\Eloquent\Builder;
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
        /*
        $pagos = Pago::with(['alumno', 'periodoPago'])
            ->orderBy('fecha', 'desc')
            ->paginate(15);

        return PagoResource::collection($pagos);*/

        $pagos = Pago::query()
            // Si hay filtro por id_grupo, aplícalo.
            ->when($req->id_grupo, function (Builder $query, $id_grupo) {
                $query->where('id_grupo', $id_grupo);
            })
            // Si hay filtro por id_alumno, aplícalo.
            ->when($req->id_alumno, function (Builder $query, $id_alumno) {
                $query->where('id_alumno', $id_alumno);
            })
            // Si hay filtro por periodo pago, aplícalo.
            ->when($req->id_periodo_pago, function (Builder $query, $id_periodo_pago) {
                $query->where('id_periodo', $id_periodo_pago);
            })
            // Si hay filtro por estado, aplícalo. (PENDIENTE, VALIDADO, RECHAZADO)
            ->when($req->estado, function (Builder $query, $estado) {
                $query->where('estado', strtoupper($estado));
            })
            // Si hay filtro por tipo de pago, aplícalo. (METALICO, TARJETA, BIZUM, TRANSFERENCIA)
            ->when($req->tipo_pago, function (Builder $query, $tipo_pago) {
                $query->where('tipo_pago', strtoupper($tipo_pago));
            })
            ->orderByDesc('fecha')
            ->orderByDesc('id_pago')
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
