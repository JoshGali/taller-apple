<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\OrdenDetalle;

class Orden extends Model
{
    use HasFactory;

    protected $table = 'ordens';

    protected $fillable = [
        'cliente_id',
        'vendedor_id',
        'total',
        'estado',
    ];

    // Cliente que realiza la compra
    public function cliente()
    {
        return $this->belongsTo(Cliente::class, 'cliente_id');
    }

    // Usuario que atiende la venta (admin o ventas)
    public function vendedor()
    {
        return $this->belongsTo(Usuario::class, 'vendedor_id');
    }
    public function detalles()
    {
    return $this->hasMany(OrdenDetalle::class, 'orden_id');
    }

    public function puedeCambiarEstado(string $nuevoEstado, $usuario): bool
    {
        $estadosValidos = ['pendiente', 'pagada', 'entregada', 'cancelada'];

        if (!in_array($nuevoEstado, $estadosValidos)) {
            return false;
        }

        // Orden cancelada no puede cambiar
        if ($this->estado === 'cancelada') {
            return false;
        }

        // Admin puede cambiar a cualquier estado
        if ($usuario->rol === 'admin') {
            return true;
        }

        // Ventas solo puede marcar como pagada
        if ($usuario->rol === 'ventas' && $nuevoEstado === 'pagada') {
            return true;
        }

        return false;
    }


}
