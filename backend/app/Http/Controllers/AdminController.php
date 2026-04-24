<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Models\Admin;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller {

    /**
     * Iniciar sesión como usuario tipo admin.
     * @param LoginRequest $request La petición con el email y contraseña.
     * @return JsonResponse Contiene el token de acceso y los datos de usuario.
     */
    public function logAdminIn(LoginRequest $request) {

        // Buscar un admin con el correo proporcionado.
        $admin = Admin::where('email', $request->email)->first();

        // Si el usuario no existe o la contraseña hasheada no coincide, devuelve una respuesta de fallo.
        if (!$admin || !Hash::check($request->password, $admin->password)) {
            return response()->json([
                'message' => 'Invalid credentials'
            ], 401);
        }

        // Esto lo utilizamos para eliminar todas sesiones existentes cuando el usuario inicia sesión.
        // $user->tokens()->delete();

        // Crear el token con el permiso (ability) de admin.
        $token = $admin->createToken('admin-token', ['admin'])->plainTextToken;

        return response()->json([
            'admin' => $admin,
            'token' => $token
        ]);

    }

}
