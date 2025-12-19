<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UsuarioController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\OrdenController;
use App\Http\Controllers\PiezaController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// =====================
// RUTAS PÚBLICAS
// =====================

// Ping de prueba
Route::get('/ping', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'API funcionando'
    ]);
});

// Login
Route::post('/login', [AuthController::class, 'login']);

// =====================
// RUTAS PROTEGIDAS (SANCTUM)
// =====================
Route::middleware('auth:sanctum')->group(function () {

    // Perfil del usuario autenticado
    Route::get('/perfil', function () {
        return response()->json(auth()->user());
    });

    // =====================
    // SOLO ADMIN
    // =====================
    Route::middleware('rol:admin')->group(function () {
        // Usuarios
        Route::apiResource('usuarios', UsuarioController::class);
        Route::patch('/usuarios/{id}/reset-password', [UsuarioController::class, 'resetPassword']);


        // Piezas (crear, editar, eliminar)
        Route::post('/piezas', [PiezaController::class, 'store']);
        Route::put('/piezas/{id}', [PiezaController::class, 'update']);
        Route::delete('/piezas/{id}', [PiezaController::class, 'destroy']);
    });

    // =====================
    // ADMIN Y VENTAS
    // =====================
    Route::middleware('rol:admin,ventas')->group(function () {

        // Cambiar estado de orden
        Route::put('/ordenes/{id}/estado', [OrdenController::class, 'cambiarEstado']);


        // Clientes
        Route::apiResource('clientes', ClienteController::class);

        // Órdenes / Ventas
        Route::get('/ordenes', [OrdenController::class, 'index']);
        Route::post('/ordenes', [OrdenController::class, 'store']);
        Route::get('/ordenes/{id}', [OrdenController::class, 'show']);

        // PDF de Orden
        Route::get('/ordenes/{id}/ticket', [OrdenController::class, 'ticketPdf']);


        // Piezas (solo lectura)
        Route::get('/piezas', [PiezaController::class, 'index']);
        Route::get('/piezas/{id}', [PiezaController::class, 'show']);
    });
});
