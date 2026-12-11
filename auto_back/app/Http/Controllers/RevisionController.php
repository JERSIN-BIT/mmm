<?php

namespace App\Http\Controllers;

use App\Models\Revision;
use Illuminate\Http\Request;

class RevisionController extends Controller
{
    // CAMBIAR: agrega o elimina relaciones si el listado debe mostrar otros datos.
    public function index()
    {
        $revisiones = Revision::with('coche')->get();

        return response()->json($revisiones, 200);
    }

    public function store(Request $request)
    {
        // CAMBIAR: reemplaza estos nombres por los campos permitidos de la revisión.
        $revision = Revision::create($request->only([
            'codigo',
            'aceite',
            'filtro',
            'frenos',
            'coche_id',
        ]));

        return response()->json($revision->load('coche'), 201);
    }

    public function show($id)
    {
        // CAMBIAR: agrega o elimina relaciones si la consulta individual debe mostrar otros datos.
        $revision = Revision::with('coche')->findOrFail($id);

        return response()->json($revision, 200);
    }

    public function update(Request $request, $id)
    {
        $revision = Revision::findOrFail($id);

        // CAMBIAR: reemplaza estos nombres por los campos editables de la revisión.
        $revision->update($request->only([
            'codigo',
            'aceite',
            'filtro',
            'frenos',
            'coche_id',
        ]));

        return response()->json($revision->load('coche'), 200);
    }

    public function destroy($id)
    {
        $revision = Revision::findOrFail($id);
        $revision->delete();

        return response()->json(['mensaje' => 'Revision eliminada correctamente'], 200);
    }
}
