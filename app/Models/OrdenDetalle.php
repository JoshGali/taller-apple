<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Orden;
use App\Models\Pieza;

class OrdenDetalle extends Model
{
    use HasFactory;

    protected $table = 'orden_detalles';

    protected $fillable = [
        'orden_id',
        'pieza_id',
        'cantidad',
        'precio_unitario',
        'subtotal',
    ];

    public function orden()
    {
        return $this->belongsTo(Orden::class, 'orden_id');
    }
    public function pieza()
    {
        return $this->belongsTo(Pieza::class);
    }
}
