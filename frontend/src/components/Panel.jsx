import { useEffect, useMemo, useState } from 'react'
import GraficoCircular from './GraficoCircular'
import { useIdioma } from '../i18n/IdiomaContext'
import { listarCategorias } from '../services/categoriaService'
import { estaActiva } from '../services/empresaService'
import { listarGastos } from '../services/gastoService'
import { formatoEuros, nombreMes } from '../utils/formato'
import { resumirGastos } from '../utils/resumen'

const PERSONAL = 'personal'
const dosDigitos = (n) => String(n).padStart(2, '0')

/**
 * Página principal: un gráfico circular para los gastos personales y otro por cada empresa activa.
 * Las empresas con fecha de fin (date_end) no aparecen aquí; se siguen pudiendo abrir desde el menú.
 */
export default function Panel({ empresas, onAbrir, onIrAEmpresas }) {
  const { t } = useIdioma()
  const hoy = new Date()
  const anio = hoy.getFullYear()
  const mesActual = hoy.getMonth() + 1

  const [porMes, setPorMes] = useState(true)
  const [categorias, setCategorias] = useState([])
  // Gastos del año en curso de cada módulo: { personal: [...], [empresaId]: [...] }
  const [gastosPorModulo, setGastosPorModulo] = useState({})
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  const activas = useMemo(() => empresas.filter(estaActiva), [empresas])
  const finalizadas = empresas.length - activas.length
  const idsActivas = activas.map((e) => e.id).join(',')

  useEffect(() => {
    let vigente = true
    listarCategorias()
      .then((lista) => vigente && setCategorias(lista))
      .catch((err) => vigente && setError(err.message))
    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => {
    let vigente = true
    const ids = idsActivas ? idsActivas.split(',').map(Number) : []
    setCargando(true)
    Promise.all([listarGastos(anio), ...ids.map((id) => listarGastos(anio, id))])
      .then(([personales, ...deEmpresas]) => {
        if (!vigente) return
        setGastosPorModulo({
          [PERSONAL]: personales,
          ...Object.fromEntries(ids.map((id, i) => [id, deEmpresas[i]])),
        })
        setError('')
      })
      .catch((err) => vigente && setError(err.message))
      .finally(() => vigente && setCargando(false))
    return () => {
      vigente = false
    }
  }, [anio, idsActivas])

  const prefijo = porMes ? `${anio}-${dosDigitos(mesActual)}` : `${anio}-`
  const etiquetaPeriodo = porMes ? `${nombreMes(mesActual)} ${anio}` : `${anio}`

  const modulos = [
    { clave: PERSONAL, id: null, titulo: t('gastosPersonales'), detalle: t('gastosPersonalesDetalle') },
    ...activas.map((e) => ({
      clave: e.id,
      id: e.id,
      titulo: e.nombre,
      detalle: [e.categoria, e.direccion].filter(Boolean).join(' · '),
    })),
  ].map((modulo) => {
    const delPeriodo = (gastosPorModulo[modulo.clave] ?? []).filter((g) => g.fecha.startsWith(prefijo))
    const resumen = resumirGastos({ gastos: delPeriodo, categorias })
    return { ...modulo, resumen, total: resumen.reduce((suma, fila) => suma + fila.total, 0) }
  })

  const totalGeneral = modulos.reduce((suma, m) => suma + m.total, 0)

  return (
    <>
      <section className="tarjeta">
        <div className="cabecera-grafico">
          <div>
            <h1>{t('panelTitulo')}</h1>
            <p className="ayuda panel-total">
              {t('panelTotal', { periodo: etiquetaPeriodo })} <strong>{formatoEuros(totalGeneral)}</strong>
            </p>
          </div>
          <div className="modo-periodo" role="group" aria-label={t('periodo')}>
            <button type="button" aria-pressed={porMes} onClick={() => setPorMes(true)}>{t('mes')}</button>
            <button type="button" aria-pressed={!porMes} onClick={() => setPorMes(false)}>{t('anio')}</button>
          </div>
        </div>
        {error && <div className="alert error" role="alert">{error}</div>}
        {activas.length === 0 && (
          <p className="ayuda panel-aviso">
            {finalizadas > 0 ? t('panelSoloFinalizadas') : t('panelSinEmpresas')}{' '}
            <button type="button" className="link" onClick={onIrAEmpresas}>
              {t('registrarEmpresa')}
            </button>
          </p>
        )}
        {activas.length > 0 && finalizadas > 0 && (
          <p className="ayuda panel-aviso">{t('panelOcultas', { n: finalizadas })}</p>
        )}
      </section>

      {modulos.map((modulo) => (
        <section key={modulo.clave} className={`tarjeta modulo-panel ${modulo.id ? 'empresa' : 'personal'}`}>
          <div className="cabecera-lista">
            <div className="lista-texto">
              <h2>{modulo.titulo}</h2>
              {modulo.detalle && <small>{modulo.detalle}</small>}
            </div>
            <div className="acciones-modulo">
              <button type="button" className="boton-pequeno" onClick={() => onAbrir(modulo.id, 'registro')}>
                {t('anadirGasto')}
              </button>
              <button type="button" className="secundario" onClick={() => onAbrir(modulo.id, 'grafico')}>
                {t('verDetalle')}
              </button>
            </div>
          </div>

          {modulo.resumen.length > 0 ? (
            <GraficoCircular resumen={modulo.resumen} etiqueta={etiquetaPeriodo} atenuado={cargando} />
          ) : (
            !cargando && (
              <div className="vacio">
                <p>{t('sinGastosEn', { periodo: etiquetaPeriodo })}</p>
              </div>
            )
          )}
        </section>
      ))}
    </>
  )
}
