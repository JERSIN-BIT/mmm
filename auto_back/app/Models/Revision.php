<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Revision extends Model
{
    // CAMBIAR: nombre de la tabla.
    protected $table = 'revisiones';

    // CAMBIAR: campos que se pueden guardar.
    protected $fillable = [
        'codigo',
        'aceite',
        'filtro',
        'frenos',
        'coche_id',
    ];

    // CAMBIAR: nombre del modelo o relación si cambia el coche.
    public function coche()
    {
        return $this->belongsTo(Coche::class);
    }
}
