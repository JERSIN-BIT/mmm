<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coche extends Model
{
    // CAMBIAR: nombre de la tabla.
    protected $table = 'coches';

    // CAMBIAR: campos que se pueden guardar.
    protected $fillable = [
        'marca',
        'modelo',
        'color',
        'precio',
        'foto',
        'cliente_id',
    ];

    // CAMBIAR: nombre del modelo o relación si cambia el cliente.
    public function cliente()
    {
        return $this->belongsTo(Cliente::class);
    }

    // CAMBIAR: nombre del modelo o relación si cambian las revisiones.
    public function revisiones()
    {
        return $this->hasMany(Revision::class);
    }
}
