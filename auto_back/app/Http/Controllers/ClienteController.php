<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Coche;
use Illuminate\Http\Request;

class ClienteController extends Controller
{
    // CAMBIAR: relación que quieres cargar al listar clientes.
    public function index()
    {
        $clientes = Cliente::with('coches.revisiones')->get();

        return response()->json($clientes, 200);
    }

    public function store(Request $request)
    {
        // CAMBIAR: nombres y validaciones de los campos del cliente.
        $validated = $request->validate([
            'cedula' => 'required|string|unique:clientes,cedula',
            'direccion' => 'required|string|max:150',
            'telefono' => 'required|string',
        ]);

        $cliente = Cliente::create($validated);

        return response()->json($cliente->load('coches.revisiones'), 201);
    }

    public function show($id)
    {
        // CAMBIAR: relaciones que quieres mostrar al buscar un cliente.
        $cliente = Cliente::with('coches.revisiones')->findOrFail($id);

        return response()->json($cliente, 200);
    }

    public function update(Request $request, $id)
    {
        $cliente = Cliente::findOrFail($id);

        // CAMBIAR: usa los mismos campos y validaciones que en store().
        $validated = $request->validate([
            'cedula' => 'required|string|unique:clientes,cedula,' . $id,
            'direccion' => 'required|string|max:150',
            'telefono' => 'required|string',
        ]);

        $cliente->update($validated);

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

        // CAMBIAR: nombre del campo y tabla del coche relacionado.
        $validated = $request->validate([
            'coche_id' => 'required|exists:coches,id',
        ]);

        $coche = Coche::findOrFail($validated['coche_id']);
        // CAMBIAR: nombre de la relación definida en Coche.php.
        $coche->cliente()->associate($cliente);
        $coche->save();

        return response()->json($cliente->load('coches.revisiones'), 200);
    }
}
