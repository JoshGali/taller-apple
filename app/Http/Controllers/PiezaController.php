<?php

namespace App\Http\Controllers;

use App\Models\Pieza;
use Illuminate\Http\Request;

class PiezaController extends Controller
{
    // Listar todas las piezas
    public function index()
    {
        return response()->json(Pieza::all());
    }

    // Crear pieza
    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'precio' => 'required|numeric|min:0',
            'stock'  => 'required|integer|min:0',
        ]);

        $pieza = Pieza::create($request->all());

        return response()->json($pieza, 201);
    }

    // Mostrar una pieza
    public function show($id)
    {
        $pieza = Pieza::find($id);

        if (!$pieza) {
            return response()->json(['error' => 'Pieza no encontrada'], 404);
        }

        return response()->json($pieza);
    }

    // Actualizar pieza
    public function update(Request $request, $id)
    {
        $pieza = Pieza::find($id);

        if (!$pieza) {
            return response()->json(['error' => 'Pieza no encontrada'], 404);
        }

        $request->validate([
            'nombre' => 'sometimes|string|max:255',
            'precio' => 'sometimes|numeric|min:0',
            'stock'  => 'sometimes|integer|min:0',
        ]);

        $pieza->update($request->all());

        return response()->json($pieza);
    }

    // Eliminar pieza
    public function destroy($id)
    {
        $pieza = Pieza::find($id);

        if (!$pieza) {
            return response()->json(['error' => 'Pieza no encontrada'], 404);
        }

        $pieza->delete();

        return response()->json(['message' => 'Pieza eliminada']);
    }
}
