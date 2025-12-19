<?php

namespace App\Http\Controllers;

use App\Models\Orden;
use App\Models\OrdenDetalle;
use App\Models\Pieza;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf;

class OrdenController extends Controller
{
    // =============================
    // LISTAR ÓRDENES
    // =============================
    public function index(Request $request)
    {
        $usuario = $request->user();

        $query = Orden::with([
            'cliente',
            'vendedor',
            'detalles.pieza'
        ]);

        // Admin y ventas ven todas las órdenes
        if (!in_array($usuario->rol, ['admin', 'ventas'])) {
            return response()->json(['message' => 'No tienes permisos para ver esta orden'
            ], 403);
        }

        return response()->json($query->get());
    }

    // =============================
    // CREAR ORDEN (STOCK AUTOMÁTICO)
    // =============================
    public function store(Request $request)
    {
        $usuario = $request->user();

        if (!in_array($usuario->rol, ['admin', 'ventas'])) {
            return response()->json([
                'message' => 'No tienes permisos para crear órdenes'
            ], 403);
        }

        $request->validate([
            'cliente_id' => 'required|exists:clientes,id',
            'detalles' => 'required|array|min:1',
            'detalles.*.pieza_id' => 'required|exists:piezas,id',
            'detalles.*.cantidad' => 'required|integer|min:1',
        ]);

        try {
            $orden = DB::transaction(function () use ($request, $usuario) {

                foreach ($request->detalles as $item) {
                    $pieza = Pieza::findOrFail($item['pieza_id']);

                    if (!$pieza->tieneStockSuficiente($item['cantidad'])) {
                        throw new \Exception(
                            "Stock insuficiente para la pieza: {$pieza->nombre}"
                        );
                    }
                }

                $orden = Orden::create([
                    'cliente_id'  => $request->cliente_id,
                    'vendedor_id' => $usuario->id,
                    'total'       => 0,
                    'estado'      => 'pendiente',
                ]);

                $total = 0;

                foreach ($request->detalles as $item) {
                    $pieza = Pieza::findOrFail($item['pieza_id']);

                    $subtotal = $pieza->precio * $item['cantidad'];
                    $total += $subtotal;

                    OrdenDetalle::create([
                        'orden_id'        => $orden->id,
                        'pieza_id'        => $pieza->id,
                        'cantidad'        => $item['cantidad'],
                        'precio_unitario' => $pieza->precio,
                        'subtotal'        => $subtotal,
                    ]);

                    $pieza->decrement('stock', $item['cantidad']);
                }

                $orden->update(['total' => $total]);

                return $orden;
            });

            return response()->json(
                $orden->load(['cliente', 'vendedor', 'detalles.pieza']),
                201
            );

        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 422);
        }
    }


    // =============================
    // MOSTRAR ORDEN (🔥 CLAVE)
    // =============================
    public function show($id, Request $request)
    {
        $usuario = $request->user();

        $orden = Orden::with([
            'cliente',
            'vendedor',
            'detalles.pieza'
        ])->find($id);

        if (!$orden) {
            return response()->json(['message' => 'Orden no encontrada'], 404);
        }

        if (!in_array($usuario->rol, ['admin', 'ventas'])) {
            return response()->json(['message' => 'No tienes permisos 
            para ver esta orden'], 403);
        }
        return response()->json($orden);
    }

    // =============================
    // PDF (PREPARADO)
    // =============================
    public function pdf($id, Request $request)
    {
        $usuario = $request->user();

        $orden = Orden::with([
            'cliente',
            'vendedor',
            'detalles.pieza'
        ])->find($id);

        if (!$orden) {
            return response()->json(['message' => 'Orden no encontrada'], 404);
        }

        if (
            $usuario->rol !== 'admin' &&
            !($usuario->rol === 'ventas' && $orden->vendedor_id === $usuario->id)
        ) {
            return response()->json([
                'message' => 'No tienes permisos para descargar este PDF'
            ], 403);
        }

        $pdf = Pdf::loadView('pdf.orden', compact('orden'));

        return $pdf->download("orden_{$orden->id}.pdf");
    }

    // =============================
    // CAMBIAR ESTADO
    // =============================
    public function cambiarEstado(Request $request, $id)
    {
        $usuario = $request->user();

        $request->validate([
            'estado' => 'required|string'
        ]);

        $orden = Orden::find($id);

        if (!$orden) {
            return response()->json([
                'message' => 'Orden no encontrada'
            ], 404);
        }

        if (!$orden->puedeCambiarEstado($request->estado, $usuario)) {
            return response()->json([
                'message' => 'No tienes permiso o el cambio de estado no es válido'
            ], 403);
        }

        $orden->update([
            'estado' => $request->estado
        ]);

        return response()->json([
            'message' => 'Estado actualizado correctamente',
            'orden'   => $orden
        ]);
    }

    public function ticketPdf($id, Request $request)
    {
        $usuario = $request->user();

        $orden = Orden::with(['cliente', 'vendedor', 'detalles.pieza'])
            ->find($id);

        if (!$orden) {
            return response()->json([
                'message' => 'Orden no encontrada'
            ], 404);
        }

        // 🔐 Permisos (MISMA lógica que el PDF normal)
        if (
            $usuario->rol !== 'admin' &&
            !($usuario->rol === 'ventas' && $orden->vendedor_id === $usuario->id)
        ) {
            return response()->json([
                'message' => 'No tienes permisos para descargar este ticket'
            ], 403);
        }

        $pdf = Pdf::loadView('pdf.ticket', compact('orden'))
            ->setPaper([0, 0, 226.77, 600], 'portrait'); // formato ticket

        return $pdf->download("ticket_orden_{$orden->id}.pdf");
    }


}
