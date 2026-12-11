<?php

use App\Http\Controllers\ClienteController;
use App\Http\Controllers\CocheController;
use App\Http\Controllers\RevisionController;
use Illuminate\Support\Facades\Route;

// CAMBIAR: nombre de la ruta y controlador.
Route::apiResource('revisiones', RevisionController::class);
// CAMBIAR: nombre de la ruta y controlador.
Route::apiResource('clientes', ClienteController::class);
// CAMBIAR: ruta, parámetro y método del controlador.
Route::post('clientes/{id}/asignar-coche', [ClienteController::class, 'asignarCoche']);
// CAMBIAR: nombre de la ruta y controlador.
Route::apiResource('coches', CocheController::class);
