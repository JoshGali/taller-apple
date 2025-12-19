<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\OrdenDetalle;

class Pieza extends Model
{
    use HasFactory;

    protected $fillable = [
        'nombre',
        'precio',
        'stock',
    ];
        public function detalles()
    {
        return $this->hasMany(OrdenDetalle::class);
    }
        
        public function descontarStock(int $cantidad): void
    {
        if ($this->stock < $cantidad) {
            throw new \Exception(
                "Stock insuficiente para la pieza: {$this->nombre}"
            );
        }

        $this->stock -= $cantidad;
        $this->save();
    }
    public function tieneStockSuficiente(int $cantidad): bool
    {
        return $this->stock >= $cantidad;
    }
    
}
