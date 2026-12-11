<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cliente extends Model
{
    // CAMBIAR: nombre de la tabla.
    protected $table = 'clientes';

    // CAMBIAR: campos que se pueden guardar.
    protected $fillable = [
        'cedula',
        'direccion',
        'telefono',
    ];

    // CAMBIAR: nombre de la relación si el modelo relacionado cambia.
    public function coches()
    {
        return $this->hasMany(Coche::class);
    }
}
