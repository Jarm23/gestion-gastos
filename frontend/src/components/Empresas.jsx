import { useState } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'
import { actualizarEmpresa, crearEmpresa, eliminarEmpresa, estaActiva } from '../services/empresaService'
import { formatoFecha, hoyISO } from '../utils/formato'

const VACIA = { nombre: '', categoria: '', direccion: '', fechaFin: '' }

export default function Empresas({ empresas, onCambio, onAbrir }) {
  const { t } = useIdioma()
  const [editando, setEditando] = useState(null)
  const [datos, setDatos] = useState(VACIA)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [cargando, setCargando] = useState(false)

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value })

  function prepararNueva() {
    setEditando(null)
    setDatos(VACIA)
  }

  function handleEditar(empresa) {
    setError('')
    setExito('')
    setEditando(empresa)
    setDatos({
      nombre: empresa.nombre,
      categoria: empresa.categoria ?? '',
      direccion: empresa.direccion ?? '',
      fechaFin: empresa.fechaFin ?? '',
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setExito('')
    setCargando(true)
    try {
      const cuerpo = { ...datos, fechaFin: datos.fechaFin || null }
      if (editando) {
        await actualizarEmpresa(editando.id, cuerpo)
        setExito(t('empresaGuardada'))
      } else {
        await crearEmpresa(cuerpo)
        setExito(t('empresaRegistrada', { nombre: datos.nombre.trim() }))
      }
      prepararNueva()
      await onCambio()
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function handleEliminar(empresa) {
    if (!window.confirm(t('confirmarEliminarEmpresa', { nombre: empresa.nombre }))) return
    setError('')
    setExito('')
    try {
      await eliminarEmpresa(empresa.id)
      if (editando?.id === empresa.id) prepararNueva()
      await onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <section className="tarjeta">
        <h1>{t('empresasTitulo')}</h1>
        <p className="subtitle">{t('empresasSubtitulo')}</p>
        <h2>{editando ? t('editarEmpresa') : t('registrarEmpresa')}</h2>

        {exito && <div className="alert success">{exito}</div>}
        {error && <div className="alert error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="empresa-nombre">{t('empresaNombreCampo')}</label>
          <input id="empresa-nombre" maxLength={100} value={datos.nombre} onChange={cambiar('nombre')} required />

          <div className="campos-fila">
            <div>
              <label htmlFor="empresa-categoria">{t('empresaCategoria')}</label>
              <input
                id="empresa-categoria"
                maxLength={50}
                placeholder={t('empresaCategoriaEjemplo')}
                value={datos.categoria}
                onChange={cambiar('categoria')}
              />
            </div>
            <div>
              <label htmlFor="empresa-direccion">{t('empresaDireccion')}</label>
              <input id="empresa-direccion" maxLength={255} value={datos.direccion} onChange={cambiar('direccion')} />
            </div>
          </div>

          {editando && (
            <>
              <label htmlFor="empresa-fin">{t('empresaFechaFin')}</label>
              <input
                id="empresa-fin"
                type="date"
                min={editando.fechaAlta}
                value={datos.fechaFin}
                onChange={cambiar('fechaFin')}
              />
              <p className="ayuda ayuda-campo">
                {t('empresaFechaFinAyuda')}{' '}
                {datos.fechaFin ? (
                  <button type="button" className="link" onClick={() => setDatos({ ...datos, fechaFin: '' })}>
                    {t('reactivarEmpresa')}
                  </button>
                ) : (
                  <button type="button" className="link" onClick={() => setDatos({ ...datos, fechaFin: hoyISO() })}>
                    {t('finalizarHoy')}
                  </button>
                )}
              </p>
            </>
          )}

          <button type="submit" className="primary" disabled={cargando}>
            {cargando ? t('guardando') : editando ? t('guardarCambios') : t('registrarEmpresa')}
          </button>
          {editando && (
            <button type="button" className="link cancelar" onClick={prepararNueva}>
              {t('cancelar')}
            </button>
          )}
        </form>
      </section>

      <section className="tarjeta">
        <h2>{t('tusEmpresas')}</h2>
        {empresas.length === 0 ? (
          <p className="subtitle">{t('sinEmpresas')}</p>
        ) : (
          <ul className="lista">
            {empresas.map((empresa) => {
              const activa = estaActiva(empresa)
              const detalle = [empresa.categoria, empresa.direccion].filter(Boolean).join(' · ')
              return (
                <li key={empresa.id}>
                  <span className="lista-texto">
                    <span>
                      {empresa.nombre}{' '}
                      <span className={`estado-empresa ${activa ? 'activa' : 'finalizada'}`}>
                        {activa ? t('activa') : t('finalizadaEl', { fecha: formatoFecha(empresa.fechaFin) })}
                      </span>
                    </span>
                    {detalle && <small>{detalle}</small>}
                    <small>{t('fechaAlta', { fecha: formatoFecha(empresa.fechaAlta) })}</small>
                  </span>
                  <button type="button" className="link" onClick={() => onAbrir(empresa.id)}>
                    {t('verGastos')}
                  </button>
                  <button type="button" className="link" onClick={() => handleEditar(empresa)}>
                    {t('editar')}
                  </button>
                  <button type="button" className="link peligro" onClick={() => handleEliminar(empresa)}>
                    {t('eliminar')}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}
