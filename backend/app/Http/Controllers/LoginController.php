<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Admin;

class LoginController extends Controller
{
    public function login(Request $request)
    {
        try {
            $credentials = $request->validate([
                'email' => 'required|email',
                'password' => 'required',
            ]);

            // TEST 1: ¿Llegan los datos?
            // return response()->json($credentials); 

            if (Auth::guard('admin')->attempt($credentials)) {
                $user = Auth::guard('admin')->user();
                return response()->json(['role' => 'admin', 'user' => $user]);
            }

            if (Auth::guard('alumno')->attempt($credentials)) {
                $user = Auth::guard('alumno')->user();
                return response()->json(['role' => 'alumno', 'user' => $user]);
            }

            return response()->json(['message' => 'No autorizado'], 401);
        } catch (\Exception $e) {
            // Esto nos devolverá el error real en la respuesta de React
            return response()->json([
                'error' => $e->getMessage(),
                'line' => $e->getLine()
            ], 500);
        }
    }
}
