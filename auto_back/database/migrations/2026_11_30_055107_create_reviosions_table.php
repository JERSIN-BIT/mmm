<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // CAMBIAR: nombre de la tabla, columnas y clave foránea.
        Schema::create('revisiones', function (Blueprint $table) {
            $table->id();
            $table->string('codigo', 20)->unique();
            $table->boolean('aceite');
            $table->boolean('filtro');
            $table->boolean('frenos');
            $table->foreignId('coche_id')->constrained('coches')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        // CAMBIAR: usa el mismo nombre de tabla que en up().
        Schema::dropIfExists('revisiones');
    }
};
