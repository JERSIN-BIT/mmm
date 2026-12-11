<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Coche;
use Illuminate\Http\Request;

class ClienteController extends Controller
{
    // CAMBIAR: agrega o elimina relaciones si el listado debe mostrar otros datos.
    public function index()
    {
        $clientes = Cliente::with('coches.revisiones')->get();

        return response()->json($clientes, 200);
    }

    public function store(Request $request)
    {
        // CAMBIAR: reemplaza estos nombres por los campos permitidos del cliente.
        $cliente = Cliente::create($request->only([
            'cedula',
            'direccion',
            'telefono',
        ]));

        return response()->json($cliente->load('coches.revisiones'), 201);
    }

    public function show($id)
    {
        // CAMBIAR: agrega o elimina relaciones si la consulta individual debe mostrar otros datos.
        $cliente = Cliente::with('coches.revisiones')->findOrFail($id);

        return response()->json($cliente, 200);
    }

    public function update(Request $request, $id)
    {
        $cliente = Cliente::findOrFail($id);

        // CAMBIAR: reemplaza estos nombres por los campos editables del cliente.
        $cliente->update($request->only([
            'cedula',
            'direccion',
            'telefono',
        ]));

        return response()->json($cliente->load('coches.revisiones'), 200);
    }

    public function destroy($id)
    {
        $cliente = Cliente::findOrFail($id);
        $cliente->delete();

        return response()->json(['mensaje' => 'Cliente eliminado correctamente'], 200);
    }

    public function asignarCoche(Request $request, $id)
    {
        $cliente = Cliente::findOrFail($id);

        // CAMBIAR: reemplaza coche_id si el campo de relación usa otro nombre.
        $coche = Coche::findOrFail($request->input('coche_id'));

        // CAMBIAR: reemplaza cliente() si la relación de Coche usa otro nombre.
        $coche->cliente()->associate($cliente);
        $coche->save();

        return response()->json($cliente->load('coches.revisiones'), 200);
    }
}
