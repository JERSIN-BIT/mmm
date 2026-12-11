// CAMBIAR: coloca aquí la dirección base de tu API.
// Ejemplo: 'http://localhost/api'
export const API_URL = 'http://api.auto.test/api'

// NO CAMBIAR: esta función envía las peticiones y muestra errores de la API.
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
