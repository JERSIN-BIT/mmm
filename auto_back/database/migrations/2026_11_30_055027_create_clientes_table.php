<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // CAMBIAR: nombre de la tabla y columnas según el nuevo proyecto.
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->string('cedula', 20)->unique();
            $table->string('direccion', 150);
            $table->string('telefono', 20);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        // CAMBIAR: usa el mismo nombre de tabla que en up().
        Schema::dropIfExists('clientes');
    }
};
