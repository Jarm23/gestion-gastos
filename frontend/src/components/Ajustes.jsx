import { useEffect, useRef, useState } from 'react'
import {
  actualizarCategoria,
  asignarGrupo,
  crearCategoria,
  eliminarCategoria,
  listarCategorias,
} from '../services/categoriaService'
import { actualizarGrupo, crearGrupo, eliminarGrupo, listarGrupos } from '../services/grupoService'
import { useIdioma } from '../i18n/IdiomaContext'
import SelectorIdioma from './SelectorIdioma'

const COLOR_NUEVA = '#e34948'
const COLOR_GRUPO_NUEVO = '#475569'
const SIN_GRUPO = 'ninguno'

// Etiqueta con el color y el nombre del grupo en el que está (o entrará) una categoría
function EtiquetaGrupo({ grupo, texto }) {
  return (
    <span className="etiqueta-grupo" style={{ '--color-grupo': grupo.color }}>
      <span className="muestra" style={{ background: grupo.color }} />
      {texto}
    </span>
  )
}

/** Atajo para crear un grupo sin salir del formulario de categoría. Al crearlo, queda elegido. */
function GrupoRapido({ onCreado, onCancelar }) {
  const { t } = useIdioma()
  const [nombre, setNombre] = useState('')
  const [color, setColor] = useState(COLOR_GRUPO_NUEVO)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function crear() {
    if (!nombre.trim()) return
    setError('')
    setCargando(true)
    try {
      await onCreado(await crearGrupo({ nombre, color }))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  // Está dentro del formulario de categoría: Intro crea el grupo en vez de enviar la categoría
  function alPulsarTecla(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      crear()
    } else if (e.key === 'Escape') {
      onCancelar()
    }
  }

  return (
    <div className="grupo-rapido" role="group" aria-label={t('nuevoGrupo')}>
      {error && <div className="alert error" role="alert">{error}</div>}
      <div className="grupo-rapido-campos">
        <input
          aria-label={t('nombreGrupo')}
          placeholder={t('nombreGrupo')}
          maxLength={50}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={alPulsarTecla}
          autoFocus
        />
        <input
          type="color"
          aria-label={t('colorGrafico')}
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        <button type="button" className="boton-pequeno" onClick={crear} disabled={cargando || !nombre.trim()}>
          {t('crearGrupo')}
        </button>
        <button type="button" className="link" onClick={onCancelar}>
          {t('cancelar')}
        </button>
      </div>
    </div>
  )
}

function GruposAjustes({ grupos, categorias, onCambio, nombreRef }) {
  const { t } = useIdioma()
  const [editandoId, setEditandoId] = useState(null)
  const [nombre, setNombre] = useState('')
  const [color, setColor] = useState(COLOR_GRUPO_NUEVO)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function prepararNuevo() {
    setEditandoId(null)
    setNombre('')
    setColor(COLOR_GRUPO_NUEVO)
  }

  function handleEditar(grupo) {
    setError('')
    setEditandoId(grupo.id)
    setNombre(grupo.nombre)
    setColor(grupo.color)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const datos = { nombre, color }
      if (editandoId) {
        await actualizarGrupo(editandoId, datos)
      } else {
        await crearGrupo(datos)
      }
      prepararNuevo()
      await onCambio()
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(grupo) {
    if (!window.confirm(t('confirmarEliminarGrupo', { nombre: grupo.nombre }))) {
      return
    }
    setError('')
    try {
      await eliminarGrupo(grupo.id)
      if (editandoId === grupo.id) prepararNuevo()
      await onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  const categoriasDe = (grupo) => categorias.filter((c) => c.grupoId === grupo.id).map((c) => c.nombre)

  return (
    <section className="tarjeta" id="ajustes-grupos">
      <h2>{t('gruposTitulo')}</h2>
      <p className="ayuda">{t('gruposAyuda')}</p>

      {error && <div className="alert error" role="alert">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="campos-fila">
          <div>
            <label htmlFor="nombre-grupo">{editandoId ? t('nombreGrupo') : t('nuevoGrupo')}</label>
            <input
              id="nombre-grupo"
              ref={nombreRef}
              maxLength={50}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="color-grupo">{t('colorGrafico')}</label>
            <input id="color-grupo" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="primary" disabled={cargando}>
          {editandoId ? t('guardarGrupo') : t('crearGrupo')}
        </button>
        {editandoId && (
          <button type="button" className="link cancelar" onClick={prepararNuevo}>
            {t('cancelar')}
          </button>
        )}
      </form>

      {grupos.length > 0 && (
        <ul className="lista">
          {grupos.map((grupo) => {
            const incluidas = categoriasDe(grupo)
            return (
              <li key={grupo.id}>
                <span className="muestra" style={{ background: grupo.color }} />
                <span className="lista-texto">
                  <span>{grupo.nombre}</span>
                  <small>{incluidas.length ? incluidas.join(' · ') : t('sinCategoriasTodavia')}</small>
                </span>
                <button type="button" className="link" onClick={() => handleEditar(grupo)}>
                  {t('editar')}
                </button>
                <button type="button" className="link peligro" onClick={() => handleEliminar(grupo)}>
                  {t('eliminar')}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default function Ajustes() {
  const { t } = useIdioma()
  const [categorias, setCategorias] = useState([])
  const [grupos, setGrupos] = useState([])
  const [editandoId, setEditandoId] = useState(null)
  const [nombre, setNombre] = useState('')
  const [prioridad, setPrioridad] = useState(1)
  const [color, setColor] = useState(COLOR_NUEVA)
  const [grupoId, setGrupoId] = useState('')
  const [creandoGrupo, setCreandoGrupo] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  // Selección múltiple para meter varias categorías en un grupo de una vez
  const [seleccion, setSeleccion] = useState(() => new Set())
  const [grupoDestino, setGrupoDestino] = useState('')
  const [mensajeLote, setMensajeLote] = useState('')
  const [errorLote, setErrorLote] = useState('')
  const [asignando, setAsignando] = useState(false)

  const nombreCategoriaRef = useRef(null)
  const nombreGrupoRef = useRef(null)

  // Una categoría nueva se propone justo por encima de la última, para que Ocio siga siendo la menos prioritaria
  function prepararNueva(lista) {
    setEditandoId(null)
    setNombre('')
    setPrioridad(Math.max(lista.length, 1))
    setColor(COLOR_NUEVA)
    setGrupoId('')
    setCreandoGrupo(false)
  }

  async function recargar() {
    const [lista, listaGrupos] = await Promise.all([listarCategorias(), listarGrupos()])
    setCategorias(lista)
    setGrupos(listaGrupos)
    // Se descartan de la selección las categorías que ya no existen
    setSeleccion((actual) => new Set([...actual].filter((id) => lista.some((c) => c.id === id))))
    return lista
  }

  useEffect(() => {
    recargar()
      .then(prepararNueva)
      .catch((err) => setError(err.message))
  }, [])

  function irA(ref) {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    ref.current?.focus({ preventScroll: true })
  }

  function nuevaCategoria() {
    setError('')
    prepararNueva(categorias)
    irA(nombreCategoriaRef)
  }

  function handleEditar(categoria) {
    setError('')
    setEditandoId(categoria.id)
    setNombre(categoria.nombre)
    setPrioridad(categoria.prioridad)
    setColor(categoria.color)
    setGrupoId(categoria.grupoId ?? '')
    setCreandoGrupo(false)
    irA(nombreCategoriaRef)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const datos = { nombre, prioridad, color, grupoId: grupoId === '' ? null : Number(grupoId) }
      if (editandoId) {
        await actualizarCategoria(editandoId, datos)
      } else {
        await crearCategoria(datos)
      }
      prepararNueva(await recargar())
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(categoria) {
    if (!window.confirm(t('confirmarEliminarCategoria', { nombre: categoria.nombre }))) return
    setError('')
    try {
      await eliminarCategoria(categoria.id)
      prepararNueva(await recargar())
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleGrupoRapido(grupo) {
    await recargar()
    setGrupoId(grupo.id)
    setCreandoGrupo(false)
  }

  function alternar(id) {
    setMensajeLote('')
    setSeleccion((actual) => {
      const nueva = new Set(actual)
      if (nueva.has(id)) nueva.delete(id)
      else nueva.add(id)
      return nueva
    })
  }

  const todasMarcadas = categorias.length > 0 && seleccion.size === categorias.length

  function alternarTodas() {
    setMensajeLote('')
    setSeleccion(todasMarcadas ? new Set() : new Set(categorias.map((c) => c.id)))
  }

  async function handleAsignar() {
    setMensajeLote('')
    setErrorLote('')
    setAsignando(true)
    try {
      const destino = grupoDestino === SIN_GRUPO ? null : Number(grupoDestino)
      await asignarGrupo([...seleccion], destino)
      await recargar()
      setMensajeLote(
        destino
          ? t('loteAsignado', { n: seleccion.size, grupo: grupos.find((g) => g.id === destino)?.nombre })
          : t('loteSinGrupo', { n: seleccion.size }),
      )
      setSeleccion(new Set())
    } catch (err) {
      setErrorLote(err.message)
    } finally {
      setAsignando(false)
    }
  }

  // Al crear hay una posición más que categorías existentes
  const posiciones = categorias.length + (editandoId ? 0 : 1)
  const grupoPorId = Object.fromEntries(grupos.map((g) => [g.id, g]))
  const grupoElegido = grupoId === '' ? null : grupoPorId[Number(grupoId)]

  return (
    <>
      <section className="tarjeta">
        <h1>{t('ajustesTitulo')}</h1>
        <div className="atajos">
          <button type="button" className="secundario" onClick={nuevaCategoria}>
            {t('atajoNuevaCategoria')}
          </button>
          <button type="button" className="secundario" onClick={() => irA(nombreGrupoRef)}>
            {t('atajoNuevoGrupo')}
          </button>
        </div>
        <h2>{t('idioma')}</h2>
        <p className="ayuda">{t('idiomaAyuda')}</p>
        <SelectorIdioma />
      </section>

      <section className="tarjeta">
        <h2>{editandoId ? t('editarCategoria') : t('nuevaCategoria')}</h2>
        <p className="ayuda">{t('categoriasCompartidas')}</p>

        {error && <div className="alert error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="nombre-categoria">{t('nombre')}</label>
          <input
            id="nombre-categoria"
            ref={nombreCategoriaRef}
            maxLength={50}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />

          <div className="campos-fila">
            <div>
              <label htmlFor="prioridad-categoria">{t('prioridad')}</label>
              <select
                id="prioridad-categoria"
                value={prioridad}
                onChange={(e) => setPrioridad(Number(e.target.value))}
              >
                {Array.from({ length: posiciones }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="color-categoria">{t('colorGrafico')}</label>
              <input
                id="color-categoria"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
            <div>
              <div className="etiqueta-con-accion">
                <label htmlFor="grupo-categoria">{t('grupo')}</label>
                {!creandoGrupo && (
                  <button type="button" className="link" onClick={() => setCreandoGrupo(true)}>
                    {t('atajoNuevoGrupo')}
                  </button>
                )}
              </div>
              <select id="grupo-categoria" value={grupoId} onChange={(e) => setGrupoId(e.target.value)}>
                <option value="">{t('sinGrupo')}</option>
                {grupos.map((grupo) => (
                  <option key={grupo.id} value={grupo.id}>{grupo.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          {creandoGrupo && (
            <GrupoRapido onCreado={handleGrupoRapido} onCancelar={() => setCreandoGrupo(false)} />
          )}

          {grupoElegido && (
            <p className="aviso-grupo" role="status">
              <EtiquetaGrupo
                grupo={grupoElegido}
                texto={t(editandoId ? 'categoriaEnGrupo' : 'categoriaSeCreaEnGrupo', { grupo: grupoElegido.nombre })}
              />
            </p>
          )}

          <button type="submit" className="primary" disabled={cargando}>
            {editandoId
              ? t('guardarCambios')
              : grupoElegido
                ? t('crearCategoriaEnGrupo', { grupo: grupoElegido.nombre })
                : t('crearCategoria')}
          </button>
          {editandoId && (
            <button type="button" className="link cancelar" onClick={() => prepararNueva(categorias)}>
              {t('cancelar')}
            </button>
          )}
        </form>
      </section>

      <section className="tarjeta">
        <h2>{t('categoriasPorPrioridad')}</h2>
        <p className="ayuda">{t('seleccionAyuda')}</p>

        {mensajeLote && <div className="alert success" role="status">{mensajeLote}</div>}
        {errorLote && <div className="alert error" role="alert">{errorLote}</div>}

        <div className="barra-lote">
          <label className="casilla casilla-todas">
            <input type="checkbox" checked={todasMarcadas} onChange={alternarTodas} />
            {todasMarcadas ? t('quitarSeleccion') : t('seleccionarTodas')}
          </label>
          <span className="lote-contador">{t('seleccionadas', { n: seleccion.size })}</span>
          <select
            aria-label={t('grupoDestino')}
            value={grupoDestino}
            onChange={(e) => setGrupoDestino(e.target.value)}
          >
            <option value="" disabled>{t('elegirGrupo')}</option>
            {grupos.map((grupo) => (
              <option key={grupo.id} value={grupo.id}>{grupo.nombre}</option>
            ))}
            <option value={SIN_GRUPO}>{t('quitarDeGrupo')}</option>
          </select>
          <button
            type="button"
            className="boton-pequeno"
            onClick={handleAsignar}
            disabled={asignando || seleccion.size === 0 || grupoDestino === ''}
          >
            {t('aplicar')}
          </button>
          {grupos.length === 0 && (
            <button type="button" className="link" onClick={() => irA(nombreGrupoRef)}>
              {t('atajoNuevoGrupo')}
            </button>
          )}
        </div>

        <ul className="lista">
          {categorias.map((categoria) => {
            const grupo = grupoPorId[categoria.grupoId]
            return (
              <li key={categoria.id} className={seleccion.has(categoria.id) ? 'seleccionada' : undefined}>
                <input
                  type="checkbox"
                  className="casilla-categoria"
                  aria-label={t('seleccionarCategoria', { nombre: categoria.nombre })}
                  checked={seleccion.has(categoria.id)}
                  onChange={() => alternar(categoria.id)}
                />
                <span className="prioridad">{categoria.prioridad}</span>
                <span className="muestra" style={{ background: categoria.color }} />
                <span className="lista-texto">
                  <span>{categoria.nombre}</span>
                  {grupo && <small><EtiquetaGrupo grupo={grupo} texto={grupo.nombre} /></small>}
                </span>
                <button type="button" className="link" onClick={() => handleEditar(categoria)}>
                  {t('editar')}
                </button>
                <button type="button" className="link peligro" onClick={() => handleEliminar(categoria)}>
                  {t('eliminar')}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <GruposAjustes
        grupos={grupos}
        categorias={categorias}
        nombreRef={nombreGrupoRef}
        onCambio={async () => {
          await recargar()
        }}
      />
    </>
  )
}
