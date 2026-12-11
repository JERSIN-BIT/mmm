<?php

namespace App\Http\Controllers;

use App\Models\Coche;
use Cloudinary\Cloudinary;
use Illuminate\Http\Request;

class CocheController extends Controller
{
    // CAMBIAR: reemplaza esta lógica si las fotos se guardan en otro servicio.
    private function borrarFoto($urlFoto)
    {
        if (empty($urlFoto) || !str_contains($urlFoto, 'res.cloudinary.com')) {
            return;
        }

        $publicId = explode('/upload/', $urlFoto)[1] ?? '';
        $publicId = preg_replace('/^v\d+\//', '', $publicId);
        $publicId = preg_replace('/\.[^.]+$/', '', $publicId);

        if (empty($publicId)) {
            return;
        }

        $cloudinary = new Cloudinary([
            'cloud' => config('services.cloudinary'),
            'url' => ['secure' => true],
        ]);

        $cloudinary->uploadApi()->destroy($publicId, [
            'resource_type' => 'image',
        ]);
    }

    public function index()
    {
        // CAMBIAR: agrega o elimina relaciones si el listado debe mostrar otros datos.
        $coches = Coche::with(['cliente', 'revisiones'])->get();

        return response()->json($coches, 200);
    }

    public function store(Request $request)
    {
        // CAMBIAR: reemplaza estos nombres por los campos permitidos del coche.
        $datos = $request->only([
            'marca',
            'modelo',
            'color',
            'precio',
            'foto',
            'cliente_id',
        ]);

        $foto = $request->file('foto');
        unset($datos['foto']);

        if ($foto) {
            // CAMBIAR: configura las credenciales de Cloudinary en config/services.php.
            $cloudinary = new Cloudinary([
                'cloud' => config('services.cloudinary'),
                'url' => ['secure' => true],
            ]);

            $resultado = $cloudinary->uploadApi()->upload($foto->getRealPath(), [
                // CAMBIAR: reemplaza esta carpeta si las fotos deben guardarse en otra ubicación.
                'folder' => 'examen/fotos_coches',
                'resource_type' => 'image',
            ]);

            $datos['foto'] = $resultado['secure_url'];
        }

        $coche = Coche::create($datos);

        return response()->json($coche->load(['cliente', 'revisiones']), 201);
    }

    public function show($id)
    {
        // CAMBIAR: agrega o elimina relaciones si la consulta individual debe mostrar otros datos.
        $coche = Coche::with(['cliente', 'revisiones'])->findOrFail($id);

        return response()->json($coche, 200);
    }

    public function update(Request $request, $id)
    {
        $coche = Coche::findOrFail($id);

        // CAMBIAR: reemplaza estos nombres por los campos editables del coche.
        $datos = $request->only([
            'marca',
            'modelo',
            'color',
            'precio',
            'foto',
            'cliente_id',
        ]);

        $foto = $request->file('foto');
        unset($datos['foto']);

        if ($foto) {
            $this->borrarFoto($coche->foto);

            // CAMBIAR: configura las credenciales de Cloudinary en config/services.php.
            $cloudinary = new Cloudinary([
                'cloud' => config('services.cloudinary'),
                'url' => ['secure' => true],
            ]);

            $resultado = $cloudinary->uploadApi()->upload($foto->getRealPath(), [
                // CAMBIAR: reemplaza esta carpeta si las fotos deben guardarse en otra ubicación.
                'folder' => 'examen/fotos_coches',
                'resource_type' => 'image',
            ]);

            $datos['foto'] = $resultado['secure_url'];
        }

        $coche->update($datos);

        return response()->json($coche->load(['cliente', 'revisiones']), 200);
    }

    public function destroy($id)
    {
        $coche = Coche::findOrFail($id);
        $this->borrarFoto($coche->foto);
        $coche->delete();

        return response()->json(['mensaje' => 'Coche eliminado correctamente'], 200);
    }
}
