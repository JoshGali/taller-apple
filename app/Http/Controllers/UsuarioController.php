<?php

namespace App\Http\Controllers;

use App\Models\Usuario;
use Illuminate\Http\Request;

class UsuarioController extends Controller
{
    // Obtener todos los usuarios
    public function index()
    {
        return response()->json(Usuario::all());
    }

    // Crear un usuario (con rol y hash)
    public function store(Request $request)
    {
        $request->validate([
            'nombre'   => 'required|string|max:255',
            'email'    => 'required|email|unique:usuarios,email',
            'password' => 'required|string|max:255',
            'rol'      => 'sometimes|in:admin,ventas,cliente',
        ]);

        $usuario = Usuario::create([
            'nombre'   => $request->nombre,
            'email'    => $request->email,
            'password' => bcrypt($request->password),
            'rol'      => $request->rol ?? 'cliente',
        ]);

        return response()->json($usuario, 201);
    }

    // Mostrar un usuario
    public function show($id)
    {
        $usuario = Usuario::find($id);

        if (!$usuario) {
            return response()->json(['error' => 'Usuario no encontrado'], 404);
        }

        return response()->json($usuario);
    }

    // Actualizar usuario
    public function update(Request $request, $id)
    {
        $usuario = Usuario::find($id);

        if (!$usuario) {
            return response()->json(['error' => 'Usuario no encontrado'], 404);
        }

        $request->validate([
            'nombre'   => 'sometimes|string|max:255',
            'email'    => 'sometimes|email|unique:usuarios,email,' . $usuario->id,
            'password' => 'sometimes|string|max:255',
            'rol'      => 'sometimes|in:admin,ventas,cliente',
            'activo'   => 'sometimes|boolean',
        ]);

        $usuario->update([
            'nombre'   => $request->nombre ?? $usuario->nombre,
            'email'    => $request->email ?? $usuario->email,
            'password' => $request->password
                ? bcrypt($request->password)
                : $usuario->password,
            'rol'      => $request->rol ?? $usuario->rol,
            'activo'   => $request->activo ?? $usuario->activo,
        ]);

        return response()->json($usuario);
    }

        // 🔥 ELIMINAR USUARIO (SOFT DELETE + PROTECCIÓN)
    public function destroy($id)
    {
        $usuario = Usuario::find($id);

        if (!$usuario) {
            return response()->json([
                'message' => 'Usuario no encontrado'
            ], 404);
        }

        // 🔒 Evitar que un admin se elimine a sí mismo
        if (auth()->id() === $usuario->id) {
            return response()->json([
                'message' => 'No puedes eliminar tu propio usuario'
            ], 403);
        }

        // ✅ Eliminación lógica
        $usuario->activo = false;
        $usuario->save();

        return response()->json([
            'message' => 'Usuario desactivado correctamente'
        ]);
    }

}
