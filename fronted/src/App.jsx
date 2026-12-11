import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import './App.css'

// CAMBIAR: configura las entidades, rutas y campos de esta aplicación.

const entidades = [
  // CAMBIAR: reemplaza el título y endpoint por los de la entidad cliente.
  {
    titulo: 'Clientes',
    endpoint: '/clientes',
    // CAMBIAR: reemplaza nombre por el campo de la API y etiqueta por el texto mostrado.
    campos: [
      { nombre: 'cedula', etiqueta: 'Cédula' },
      { nombre: 'direccion', etiqueta: 'Dirección' },
      { nombre: 'telefono', etiqueta: 'Teléfono' },
    ],
  },
  {
    titulo: 'Coches',
    endpoint: '/coches',
    // CAMBIAR: agrega, quita o reemplaza campos; usa tipo para definir el tipo de entrada.
    campos: [
      { nombre: 'marca', etiqueta: 'Marca' },
      { nombre: 'modelo', etiqueta: 'Modelo' },
      { nombre: 'color', etiqueta: 'Color' },
      { nombre: 'precio', etiqueta: 'Precio', tipo: 'number' },
      {
        nombre: 'cliente_id',
        etiqueta: 'Cliente',
        tipo: 'select',
        // CAMBIAR: reemplaza esta ruta por la lista usada por el selector.
        endpoint: '/clientes',
        // CAMBIAR: reemplaza esta función por el texto que debe mostrar cada opción.
        opcion: (cliente) => cliente.cedula,
      },
      { nombre: 'foto', etiqueta: 'Foto', tipo: 'file', aceptar: 'image/*' },
    ],
    // CAMBIAR: reemplaza estas columnas por los datos que deben mostrarse en la tabla.
    columnas: [
      { etiqueta: 'Foto', valor: (coche) => coche.foto && <img src={coche.foto} alt={`${coche.marca} ${coche.modelo}`} /> },
      { nombre: 'marca', etiqueta: 'Marca' },
      { nombre: 'modelo', etiqueta: 'Modelo' },
      { nombre: 'color', etiqueta: 'Color' },
      { nombre: 'precio', etiqueta: 'Precio' },
      { etiqueta: 'Cliente', valor: (coche) => coche.cliente?.cedula || '' },
    ],
    // CAMBIAR: reemplaza esta función si la API recibe archivos con otro formato.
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
    // CAMBIAR: reemplaza estos campos por los datos que guarda la revisión.
    campos: [
      { nombre: 'codigo', etiqueta: 'Código' },
      { nombre: 'aceite', etiqueta: 'Aceite', tipo: 'checkbox' },
      { nombre: 'filtro', etiqueta: 'Filtro', tipo: 'checkbox' },
      { nombre: 'frenos', etiqueta: 'Frenos', tipo: 'checkbox' },
      {
        nombre: 'coche_id',
        etiqueta: 'Coche',
        tipo: 'select',
        // CAMBIAR: reemplaza esta ruta por la lista usada por el selector.
        endpoint: '/coches',
        // CAMBIAR: reemplaza esta función por el texto que debe mostrar cada opción.
        opcion: (coche) => `${coche.marca} ${coche.modelo}`,
      },
    ],
    // CAMBIAR: reemplaza estas columnas por los datos que deben mostrarse en la tabla.
    columnas: [
      { nombre: 'codigo', etiqueta: 'Código' },
      { nombre: 'aceite', etiqueta: 'Aceite', valor: (revision) => revision.aceite ? 'Sí' : 'No' },
      { nombre: 'filtro', etiqueta: 'Filtro', valor: (revision) => revision.filtro ? 'Sí' : 'No' },
      { nombre: 'frenos', etiqueta: 'Frenos', valor: (revision) => revision.frenos ? 'Sí' : 'No' },
      { etiqueta: 'Coche', valor: (revision) => revision.coche ? `${revision.coche.marca} ${revision.coche.modelo}` : '' },
    ],
  },
]

// Estas funciones mantienen crear, editar, eliminar y cargar datos.

function Crud({ config }) {
  const [datos, setDatos] = useState([])
  const [opciones, setOpciones] = useState({})
  const [form, setForm] = useState(() => crearFormulario(config.campos))
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    // Carga los datos principales y las listas de los selectores.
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
    // Sincroniza la carga inicial con los datos de la API.
    // oxlint-disable-next-line react/set-state-in-effect
    cargar()
  }, [cargar])

  function cambiar(e) {
    // Guarda el valor escrito o seleccionado.
    const { name, type, checked, value, files } = e.target
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value,
    })
  }

  async function guardar(e) {
    // Crea un registro o actualiza el registro seleccionado.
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
    // Copia el registro seleccionado al formulario.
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

  // Muestra el formulario y la tabla.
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

// Muestra el componente correspondiente al tipo de campo.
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
      <select name={campo.nombre} value={valor} onChange={onChange}>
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
    />
  )
}

// Crea el formulario vacío usando la configuración de campos.
function crearFormulario(campos) {
  return Object.fromEntries(
    campos.map((campo) => [campo.nombre, campo.tipo === 'checkbox' ? false : '']),
  )
}

// CAMBIAR: reemplaza el título principal de la aplicación.
function App() {
  return (
    <main>
      <h1>Gestión de vehículos</h1>
      {/* Muestra automáticamente todas las entidades configuradas. */}
      {entidades.map((entidad) => <Crud key={entidad.endpoint} config={entidad} />)}
    </main>
  )
}

export default App
