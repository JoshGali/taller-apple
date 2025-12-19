<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;
use App\Models\Orden;
use Illuminate\Database\Eloquent\SoftDeletes;


class Usuario extends Model
{
    use SoftDeletes;
    use HasApiTokens, HasFactory;

    protected $table = 'usuarios';

    protected $fillable = [
        'nombre',
        'email',
        'password',
        'rol', 
        'activo'
    ];

    protected $hidden = [
        'password',
    ];
    
    protected $casts = [
        'activo' => 'boolean',
    ];


        // Órdenes donde el usuario es cliente
    public function ordenesComoCliente()
    {
        return $this->hasMany(Orden::class, 'cliente_id');
    }

    // Órdenes donde el usuario es vendedor
    public function ordenesComoVendedor()
    {
        return $this->hasMany(Orden::class, 'vendedor_id');
    }
}

