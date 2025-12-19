<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Usuario;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Usuario::create([
            'nombre'   => 'Administrador',
            'email'    => 'admin@tallerapple.com',
            'password' => Hash::make('admin123'),
            'rol'      => 'admin',
            'activo'   => true,
        ]);
    }
}
