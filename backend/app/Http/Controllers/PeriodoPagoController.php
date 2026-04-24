<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreatePeriodoPagoRequest;
use App\Http\Requests\UpdatePeriodoPagoRequest;
use App\Http\Resources\PeriodoPagoCollection;
use App\Models\PeriodoPago;

class PeriodoPagoController extends Controller {

    public function create(CreatePeriodoPagoRequest $request) {

        $periodo = PeriodoPago::create([
            'fecha_inicio' => $request->fecha_inicio,
            'fecha_final' => $request->fecha_final,
        ]);

        return response()->json([
            "status" => "success",
            "periodo" => $periodo
        ]);

    }

    public function index() {

        $periodos = PeriodoPago::paginate();

        return new PeriodoPagoCollection($periodos);

    }

    public function update(UpdatePeriodoPagoRequest $request) {

        $periodo = PeriodoPago::findOrFail($request->id_periodo);

        $periodo->update([
            'fecha_inicio' => $request->fecha_inicio,
            'fecha_final' => $request->fecha_final
        ]);

        return response()->json([
            "status" => "success",
            "periodo" => $periodo
        ]);
    }

    public function delete(int $id) {

        $periodo = PeriodoPago::findOrFail($id);
        $periodo->delete();

        return response()->json([
            "status" => "success"
        ]);

    }


}
