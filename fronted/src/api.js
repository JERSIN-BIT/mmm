// CAMBIAR: reemplaza esta dirección por la URL base de tu API.
// Ejemplo: 'http://localhost/api'
export const API_URL = 'http://api.auto.test/api'

// Envía las peticiones y muestra los errores devueltos por la API.
export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Error al conectar con la API')
  }

  return data
}
