<?php

namespace App\Http\Controllers;

use App\Models\Coche;
use Cloudinary\Cloudinary;
use Illuminate\Http\Request;

class CocheController extends Controller
{
    // CAMBIAR: si quieres borrar fotos de otra carpeta o servicio.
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
        // CAMBIAR: relaciones que quieres cargar al listar coches.
        $coches = Coche::with(['cliente', 'revisiones'])->get();

        return response()->json($coches, 200);
    }

    public function store(Request $request)
    {
        // CAMBIAR: nombres y validaciones de los campos del coche.
        $datos = $request->validate([
            'marca' => 'required|string|max:80',
            'modelo' => 'required|string|max:80',
            'color' => 'required|string|max:40',
            'precio' => 'required|numeric|min:0',
            'foto' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'cliente_id' => 'required|exists:clientes,id',
        ]);

        $foto = $request->file('foto');
        unset($datos['foto']);

        if ($foto) {
            // CAMBIAR: credenciales en config/services.php.
            $cloudinary = new Cloudinary([
                'cloud' => config('services.cloudinary'),
                'url' => ['secure' => true],
            ]);

            $resultado = $cloudinary->uploadApi()->upload($foto->getRealPath(), [
                // CAMBIAR: carpeta donde se guardan las fotos.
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
        // CAMBIAR: relaciones que quieres mostrar al buscar un coche.
        $coche = Coche::with(['cliente', 'revisiones'])->findOrFail($id);

        return response()->json($coche, 200);
    }

    public function update(Request $request, $id)
    {
        $coche = Coche::findOrFail($id);

        // CAMBIAR: usa los mismos campos y validaciones que en store().
        $datos = $request->validate([
            'marca' => 'required|string|max:80',
            'modelo' => 'required|string|max:80',
            'color' => 'required|string|max:40',
            'precio' => 'required|numeric|min:0',
            'foto' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'cliente_id' => 'required|exists:clientes,id',
        ]);

        $foto = $request->file('foto');
        unset($datos['foto']);

        if ($foto) {
            $this->borrarFoto($coche->foto);

            // CAMBIAR: credenciales en config/services.php.
            $cloudinary = new Cloudinary([
                'cloud' => config('services.cloudinary'),
                'url' => ['secure' => true],
            ]);

            $resultado = $cloudinary->uploadApi()->upload($foto->getRealPath(), [
                // CAMBIAR: carpeta donde se guardan las fotos.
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
