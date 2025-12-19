<?php

namespace App\Http\Controllers;

use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required'
        ]);

        // 1️⃣ Buscar usuario
        $usuario = Usuario::where('email', $request->email)->first();

        if (!$usuario) {
            return response()->json([
                'message' => 'Usuario no encontrado'
            ], 404);
        }

        // 2️⃣ Verificar si está activo
        if (!$usuario->activo) {
            return response()->json([
                'message' => 'Usuario desactivado. Contacta al administrador.'
            ], 403);
        }

        // 3️⃣ Verificar contraseña
        if (!Hash::check($request->password, $usuario->password)) {
            return response()->json([
                'message' => 'Credenciales incorrectas'
            ], 401);
        }

        // 4️⃣ Crear token (Sanctum)
        $token = $usuario->createToken('api-token')->plainTextToken;

        return response()->json([
            'message' => 'Login exitoso',
            'token'   => $token,
            'usuario' => $usuario
        ], 200);
    }
}
