<?php

namespace App\Http\Controllers;

use App\Models\Revision;
use Illuminate\Http\Request;

class RevisionController extends Controller
{
    // CAMBIAR: relación que quieres cargar al listar revisiones.
    public function index()
    {
        $revisiones = Revision::with('coche')->get();

        return response()->json($revisiones, 200);
    }

    public function store(Request $request)
    {
        // CAMBIAR: nombres y validaciones de los campos de la revisión.
        $validated = $request->validate([
            'codigo' => 'required|string|max:20|unique:revisiones,codigo',
            'aceite' => 'required|boolean',
            'filtro' => 'required|boolean',
            'frenos' => 'required|boolean',
            'coche_id' => 'required|exists:coches,id',
        ]);

        $revision = Revision::create($validated);

        return response()->json($revision->load('coche'), 201);
    }

    public function show($id)
    {
        // CAMBIAR: relación que quieres mostrar al buscar una revisión.
        $revision = Revision::with('coche')->findOrFail($id);

        return response()->json($revision, 200);
    }

    public function update(Request $request, $id)
    {
        $revision = Revision::findOrFail($id);

        // CAMBIAR: usa los mismos campos y validaciones que en store().
        $validated = $request->validate([
            'codigo' => 'required|string|max:20|unique:revisiones,codigo,' . $id,
            'aceite' => 'required|boolean',
            'filtro' => 'required|boolean',
            'frenos' => 'required|boolean',
            'coche_id' => 'required|exists:coches,id',
        ]);

        $revision->update($validated);

        return response()->json($revision->load('coche'), 200);
    }

    public function destroy($id)
    {
        $revision = Revision::findOrFail($id);
        $revision->delete();

        return response()->json(['mensaje' => 'Revision eliminada correctamente'], 200);
    }
}
