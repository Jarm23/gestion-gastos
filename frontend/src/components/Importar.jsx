import { useRef, useState } from 'react'
import { listarCategorias } from '../services/categoriaService'
import { importarGastos, listarGastos } from '../services/gastoService'
import { MAXIMO_GASTOS, leerFilasExcel, nombresColumnas, validarFilas } from '../utils/importarExcel'
import { formatoEuros, formatoFecha, hoyISO } from '../utils/formato'
import { useIdioma } from '../i18n/IdiomaContext'
import EtiquetaModulo from './EtiquetaModulo'

// Los gastos del Excel se guardan en el módulo activo: personales o de la empresa elegida
export default function Importar({ empresa, onIrAGrafico }) {
  const { t } = useIdioma()
  const empresaId = empresa?.id ?? null
  const inputRef = useRef(null)
  const [nombreArchivo, setNombreArchivo] = useState('')
  const [filas, setFilas] = useState([])
  const [incluirDuplicados, setIncluirDuplicados] = useState(false)
  const [leyendo, setLeyendo] = useState(false)
  const [importando, setImportando] = useState(false)
  const [error, setError] = useState('')
  const [importados, setImportados] = useState(null)

  function reiniciar() {
    setNombreArchivo('')
    setFilas([])
    setIncluirDuplicados(false)
    setError('')
    setImportados(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  async function handleArchivo(e) {
    const archivo = e.target.files?.[0]
    setError('')
    setImportados(null)
    setFilas([])
    setIncluirDuplicados(false)
    if (!archivo) return
    setNombreArchivo(archivo.name)
    setLeyendo(true)
    try {
      const [tabla, categorias] = await Promise.all([leerFilasExcel(archivo), listarCategorias()])
      // Primera pasada sin gastos existentes, solo para saber qué años trae el archivo
      const anios = [...new Set(
        validarFilas(tabla, { categorias, hoy: hoyISO() })
          .map((f) => f.gasto.fecha?.slice(0, 4))
          .filter(Boolean),
      )]
      const gastosExistentes = (await Promise.all(anios.map((anio) => listarGastos(anio, empresaId)))).flat()
      const resultado = validarFilas(tabla, { categorias, gastosExistentes, hoy: hoyISO() })
      if (!resultado.length) throw new Error(t('importarSinGastos'))
      setFilas(resultado)
    } catch (err) {
      setError(err.message)
    } finally {
      setLeyendo(false)
    }
  }

  const correctas = filas.filter((f) => f.errores.length === 0)
  const duplicadas = correctas.filter((f) => f.duplicado)
  const conErrores = filas.length - correctas.length
  const aImportar = incluirDuplicados ? correctas : correctas.filter((f) => !f.duplicado)
  const totalAImportar = aImportar.reduce((suma, f) => suma + Math.round(f.gasto.monto * 100), 0) / 100
  const demasiados = aImportar.length > MAXIMO_GASTOS

  async function handleImportar() {
    setError('')
    setImportando(true)
    try {
      const guardados = await importarGastos(
        aImportar.map(({ gasto: { descripcion, monto, categoriaId, fecha } }) => ({
          descripcion,
          monto,
          categoriaId,
          fecha,
          empresaId,
        })),
      )
      setImportados(guardados.length)
      setFilas([])
      if (inputRef.current) inputRef.current.value = ''
    } catch (err) {
      setError(err.message)
    } finally {
      setImportando(false)
    }
  }

  function estadoDe(fila) {
    if (fila.errores.length) return { clase: 'error', texto: fila.errores.join(' · ') }
    if (fila.duplicado) {
      return { clase: 'aviso', texto: incluirDuplicados ? t('duplicadoSeImportara') : t('duplicadoSeOmitira') }
    }
    return { clase: 'ok', texto: t('listaParaImportar') }
  }

  return (
    <>
      <section className="tarjeta">
        <div className="titulo-grafico">
          <h1>{t('importarTitulo')}</h1>
          <EtiquetaModulo empresa={empresa} />
        </div>
        <p className="subtitle">
          {t('importarAyuda1')} <strong>{nombresColumnas().join(', ')}</strong>. {t('importarAyuda2')}
        </p>

        {error && <div className="alert error" role="alert">{error}</div>}

        {importados !== null && (
          <div className="alert success" role="status">
            {importados === 1 ? t('importadoUno') : t('importadosVarios', { n: importados })}{' '}
            <button type="button" className="link" onClick={onIrAGrafico}>{t('verGrafico')}</button>
          </div>
        )}

        <label htmlFor="archivo-excel">{t('archivo')}</label>
        <input
          id="archivo-excel"
          ref={inputRef}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={handleArchivo}
          disabled={leyendo || importando}
        />
        {leyendo && <p className="ayuda">{t('leyendo', { archivo: nombreArchivo })}</p>}
      </section>

      {filas.length > 0 && (
        <section className="tarjeta">
          <div className="cabecera-lista">
            <h2>{t('vistaPrevia')}</h2>
            <button type="button" className="link" onClick={reiniciar}>{t('elegirOtroArchivo')}</button>
          </div>

          <p className="resumen-importacion">
            <span><strong>{correctas.length - duplicadas.length}</strong> {t('listos')}</span>
            {duplicadas.length > 0 && <span className="aviso"><strong>{duplicadas.length}</strong> {t('posiblesDuplicados')}</span>}
            {conErrores > 0 && <span className="error"><strong>{conErrores}</strong> {t('conErrores')}</span>}
          </p>

          {duplicadas.length > 0 && (
            <label className="casilla">
              <input
                type="checkbox"
                checked={incluirDuplicados}
                onChange={(e) => setIncluirDuplicados(e.target.checked)}
              />
              {t('importarDuplicados')}
            </label>
          )}

          <ul className="lista lista-importacion">
            {filas.map((fila) => {
              const estado = estadoDe(fila)
              return (
                <li key={fila.numeroFila} className={`fila-${estado.clase}`}>
                  <span className="numero-fila" title={t('filaExcel')}>{fila.numeroFila}</span>
                  <span className="lista-fecha">{fila.gasto.fecha ? formatoFecha(fila.gasto.fecha) : '—'}</span>
                  <span className="lista-texto">
                    <span>{fila.gasto.descripcion || '—'}</span>
                    <small>{fila.gasto.categoria || '—'}</small>
                    <small className={`estado-${estado.clase}`}>{estado.texto}</small>
                  </span>
                  <span className="lista-importe">
                    {Number.isNaN(fila.gasto.monto) ? '—' : formatoEuros(fila.gasto.monto)}
                  </span>
                </li>
              )
            })}
          </ul>

          {demasiados && (
            <div className="alert error" role="alert">
              {t('importarMaximo', { n: MAXIMO_GASTOS })}
            </div>
          )}

          <button
            type="button"
            className="primary"
            onClick={handleImportar}
            disabled={importando || aImportar.length === 0 || demasiados}
          >
            {importando
              ? t('importando')
              : aImportar.length === 0
                ? t('nadaQueImportar')
                : t(aImportar.length === 1 ? 'importarUno' : 'importarVarios', {
                    n: aImportar.length,
                    total: formatoEuros(totalAImportar),
                  })}
          </button>
        </section>
      )}
    </>
  )
}
