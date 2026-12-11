import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import './App.css'

// ============================================
// CAMBIOS PARA USAR ESTE PROYECTO EN OTRO
// ============================================
// Aquí se cambia la información de cada sección.
// No necesitas cambiar las funciones de abajo si tus datos usan
// crear, editar, eliminar y tablas normales.

const entidades = [
  // CAMBIAR: el título y la ruta de esta sección.
  // El endpoint debe coincidir con una ruta de tu API.
  {
    titulo: 'Clientes',
    endpoint: '/clientes',
    // CAMBIAR: los campos que quieres guardar.
    // nombre: nombre exacto que usa tu API.
    // etiqueta: texto que verá el usuario.
    // requerido: true obliga a llenar el campo.
    campos: [
      { nombre: 'cedula', etiqueta: 'Cédula', requerido: true },
      { nombre: 'direccion', etiqueta: 'Dirección', requerido: true },
      { nombre: 'telefono', etiqueta: 'Teléfono', requerido: true },
    ],
  },
  {
    titulo: 'Coches',
    endpoint: '/coches',
    // CAMBIAR: agrega, quita o reemplaza estos campos.
    // tipo 'number' crea un campo numérico.
    // tipo 'file' permite elegir un archivo.
    campos: [
      { nombre: 'marca', etiqueta: 'Marca', requerido: true },
      { nombre: 'modelo', etiqueta: 'Modelo', requerido: true },
      { nombre: 'color', etiqueta: 'Color', requerido: true },
      { nombre: 'precio', etiqueta: 'Precio', tipo: 'number', requerido: true },
      {
        nombre: 'cliente_id',
        etiqueta: 'Cliente',
        tipo: 'select',
        requerido: true,
        // CAMBIAR: ruta que entrega la lista para este selector.
        endpoint: '/clientes',
        // CAMBIAR: qué información se mostrará en el selector.
        opcion: (cliente) => cliente.cedula,
      },
      { nombre: 'foto', etiqueta: 'Foto', tipo: 'file', aceptar: 'image/*' },
    ],
    // CAMBIAR: columnas que aparecerán en la tabla.
    // Si solo quieres mostrar un campo, usa nombre y etiqueta.
    // Usa valor cuando necesites mostrar información diferente.
    columnas: [
      { etiqueta: 'Foto', valor: (coche) => coche.foto && <img src={coche.foto} alt={`${coche.marca} ${coche.modelo}`} /> },
      { nombre: 'marca', etiqueta: 'Marca' },
      { nombre: 'modelo', etiqueta: 'Modelo' },
      { nombre: 'color', etiqueta: 'Color' },
      { nombre: 'precio', etiqueta: 'Precio' },
      { etiqueta: 'Cliente', valor: (coche) => coche.cliente?.cedula || '' },
    ],
    // NO CAMBIAR: esta parte prepara archivos para enviarlos a la API.
    // Solo cambia esta parte si tu API recibe archivos de otra forma.
    enviar: (form, editId) => {
      const datos = new FormData()
      for (const [nombre, valor] of Object.entries(form)) {
        if (valor !== null && valor !== '') datos.append(nombre, valor)
      }
      if (editId) datos.append('_method', 'PUT')
      return datos
    },
  },
  {
    titulo: 'Revisiones',
    endpoint: '/revisiones',
    // CAMBIAR: estos campos representan la información de esta sección.
    // tipo 'checkbox' crea una opción de sí/no.
    campos: [
      { nombre: 'codigo', etiqueta: 'Código', requerido: true },
      { nombre: 'aceite', etiqueta: 'Aceite', tipo: 'checkbox' },
      { nombre: 'filtro', etiqueta: 'Filtro', tipo: 'checkbox' },
      { nombre: 'frenos', etiqueta: 'Frenos', tipo: 'checkbox' },
      {
        nombre: 'coche_id',
        etiqueta: 'Coche',
        tipo: 'select',
        requerido: true,
        // CAMBIAR: ruta de la lista relacionada.
        endpoint: '/coches',
        // CAMBIAR: texto que aparecerá para cada opción.
        opcion: (coche) => `${coche.marca} ${coche.modelo}`,
      },
    ],
    // CAMBIAR: columnas visibles en la tabla.
    columnas: [
      { nombre: 'codigo', etiqueta: 'Código' },
      { nombre: 'aceite', etiqueta: 'Aceite', valor: (revision) => revision.aceite ? 'Sí' : 'No' },
      { nombre: 'filtro', etiqueta: 'Filtro', valor: (revision) => revision.filtro ? 'Sí' : 'No' },
      { nombre: 'frenos', etiqueta: 'Frenos', valor: (revision) => revision.frenos ? 'Sí' : 'No' },
      { etiqueta: 'Coche', valor: (revision) => revision.coche ? `${revision.coche.marca} ${revision.coche.modelo}` : '' },
    ],
  },
]

// ============================================
// FUNCIONES PRINCIPALES: NO CAMBIAR
// ============================================
// Estas funciones hacen funcionar el crear, editar, eliminar y cargar datos.
// Solo deben cambiarse si la API funciona de manera diferente.

function Crud({ config }) {
  const [datos, setDatos] = useState([])
  const [opciones, setOpciones] = useState({})
  const [form, setForm] = useState(() => crearFormulario(config.campos))
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    // Busca los datos principales y las listas de los selectores.
    const consultas = config.campos
      .filter((campo) => campo.endpoint)
      .map((campo) => api(campo.endpoint).then((items) => [campo.nombre, items]))

    try {
      const [items, ...opcionesData] = await Promise.all([
        api(config.endpoint),
        ...consultas,
      ])
      setDatos(items)
      setOpciones(Object.fromEntries(opcionesData))
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }, [config])

  useEffect(() => {
    // La carga inicial sincroniza el componente con los datos de la API.
    // oxlint-disable-next-line react/set-state-in-effect
    cargar()
  }, [cargar])

  function cambiar(e) {
    // Guarda lo que el usuario escribe o selecciona.
    const { name, type, checked, value, files } = e.target
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value,
    })
  }

  async function guardar(e) {
    // Guarda datos nuevos o actualiza uno existente.
    e.preventDefault()
    setError('')

    try {
      await api(editId ? `${config.endpoint}/${editId}` : config.endpoint, {
        method: editId && !config.enviar ? 'PUT' : 'POST',
        headers: config.enviar ? undefined : { 'Content-Type': 'application/json' },
        body: config.enviar ? config.enviar(form, editId) : JSON.stringify(form),
      })
      setForm(crearFormulario(config.campos))
      setEditId(null)
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  function editar(item) {
    // Copia los datos del registro seleccionado al formulario.
    setEditId(item.id)
    setForm(
      Object.fromEntries(
        config.campos.map((campo) => [
          campo.nombre,
          campo.tipo === 'checkbox'
            ? Boolean(item[campo.nombre])
            : campo.tipo === 'file'
              ? null
              : item[campo.nombre] ?? '',
        ]),
      ),
    )
  }

  async function eliminar(id) {
    // Elimina el registro seleccionado.
    setError('')
    try {
      await api(`${config.endpoint}/${id}`, { method: 'DELETE' })
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const columnas = config.columnas || config.campos

  // NO CAMBIAR: esta parte muestra el formulario y la tabla.
  return (
    <section>
      <h2>{config.titulo}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={guardar}>
        {config.campos.map((campo) => (
          <Campo key={campo.nombre} campo={campo} valor={form[campo.nombre]} opciones={opciones[campo.nombre]} onChange={cambiar} />
        ))}
        <button>{editId ? 'Actualizar' : 'Crear'}</button>
      </form>
      <table>
        <thead>
          <tr>
            {columnas.map((columna) => <th key={columna.nombre || columna.etiqueta}>{columna.etiqueta}</th>)}
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {datos.map((item) => (
            <tr key={item.id}>
              {columnas.map((columna) => (
                <td key={columna.nombre || columna.etiqueta}>
                  {columna.valor ? columna.valor(item) : item[columna.nombre]}
                </td>
              ))}
              <td>
                <button onClick={() => editar(item)}>Editar</button>
                <button onClick={() => eliminar(item.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

// NO CAMBIAR: este componente decide qué tipo de campo mostrar.
function Campo({ campo, valor, opciones = [], onChange }) {
  if (campo.tipo === 'checkbox') {
    return (
      <label>
        <input name={campo.nombre} checked={valor} onChange={onChange} type="checkbox" />
        {campo.etiqueta}
      </label>
    )
  }

  if (campo.tipo === 'select') {
    return (
      <select name={campo.nombre} value={valor} onChange={onChange} required={campo.requerido}>
        <option value="">Seleccione {campo.etiqueta.toLowerCase()}</option>
        {opciones.map((opcion) => (
          <option key={opcion.id} value={opcion.id}>{campo.opcion(opcion)}</option>
        ))}
      </select>
    )
  }

  return (
    <input
      name={campo.nombre}
      value={campo.tipo === 'file' ? undefined : valor}
      onChange={onChange}
      placeholder={campo.etiqueta}
      type={campo.tipo || 'text'}
      accept={campo.aceptar}
      required={campo.requerido}
    />
  )
}

// NO CAMBIAR: crea el formulario vacío usando la configuración anterior.
function crearFormulario(campos) {
  return Object.fromEntries(
    campos.map((campo) => [campo.nombre, campo.tipo === 'checkbox' ? false : '']),
  )
}

// CAMBIAR: el título principal de tu aplicación.
function App() {
  return (
    <main>
      <h1>Gestión de vehículos</h1>
      {/* NO CAMBIAR: muestra automáticamente todas las entidades configuradas. */}
      {entidades.map((entidad) => <Crud key={entidad.endpoint} config={entidad} />)}
    </main>
  )
}

export default App
