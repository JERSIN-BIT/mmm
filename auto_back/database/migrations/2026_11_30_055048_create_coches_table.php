<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // CAMBIAR: nombre de la tabla, columnas y clave foránea.
        Schema::create('coches', function (Blueprint $table) {
            $table->id();
            $table->string('marca', 80);
            $table->string('modelo', 80);
            $table->string('color', 40);
            $table->decimal('precio', 12, 2);
            $table->string('foto', 255)->nullable();
            $table->foreignId('cliente_id')->constrained('clientes')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        // CAMBIAR: usa el mismo nombre de tabla que en up().
        Schema::dropIfExists('coches');
    }
};
