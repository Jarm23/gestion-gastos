import { useEffect, useRef, useState } from 'react'
import SelectorIdioma from './SelectorIdioma'
import { useIdioma } from '../i18n/IdiomaContext'
import { estaActiva } from '../services/empresaService'

const OPCIONES = [
  { vista: 'panel', texto: 'menuInicio' },
  { vista: 'grafico', texto: 'menuGastos' },
  { vista: 'registro', texto: 'menuRegistro' },
  { vista: 'importar', texto: 'menuImportar' },
  { vista: 'empresas', texto: 'menuEmpresas' },
  { vista: 'ajustes', texto: 'menuAjustes' },
  { vista: 'cuenta', texto: 'menuCuenta' },
]

export default function BarraMenu({ vista, onNavegar, onLogout, empresas, empresa, onCambiarModulo }) {
  const { t } = useIdioma()
  const [abierto, setAbierto] = useState(false)
  const menuRef = useRef(null)
  const botonRef = useRef(null)

  useEffect(() => {
    if (!abierto) return undefined

    function alPulsarFuera(e) {
      if (!menuRef.current.contains(e.target)) setAbierto(false)
    }
    function alPulsarTecla(e) {
      if (e.key === 'Escape') {
        setAbierto(false)
        botonRef.current.focus()
      }
    }
    document.addEventListener('mousedown', alPulsarFuera)
    document.addEventListener('keydown', alPulsarTecla)
    return () => {
      document.removeEventListener('mousedown', alPulsarFuera)
      document.removeEventListener('keydown', alPulsarTecla)
    }
  }, [abierto])

  function navegar(destino) {
    setAbierto(false)
    onNavegar(destino)
  }

  return (
    <header className="barra">
      <button type="button" className="barra-titulo" onClick={() => navegar('panel')}>
        {t('appNombre')}
      </button>

      <div className="barra-acciones">
        {empresas.length > 0 && (
          <select
            className="selector-modulo"
            aria-label={t('modulo')}
            value={empresa ? empresa.id : ''}
            onChange={(e) => onCambiarModulo(e.target.value === '' ? null : Number(e.target.value))}
          >
            <option value="">{t('gastosPersonales')}</option>
            <optgroup label={t('gastosEmpresa')}>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>
                  {estaActiva(e) ? e.nombre : `${e.nombre} (${t('finalizada')})`}
                </option>
              ))}
            </optgroup>
          </select>
        )}

        <SelectorIdioma />

        <nav className="menu" ref={menuRef}>
          <button
            type="button"
            className="menu-boton"
            ref={botonRef}
            aria-expanded={abierto}
            aria-controls="menu-opciones"
            onClick={() => setAbierto(!abierto)}
          >
            {t('menu')} <span aria-hidden="true">▾</span>
          </button>

          {abierto && (
            <ul className="menu-lista" id="menu-opciones">
              {OPCIONES.map((opcion) => (
                <li key={opcion.vista}>
                  <button
                    type="button"
                    aria-current={vista === opcion.vista ? 'page' : undefined}
                    onClick={() => navegar(opcion.vista)}
                  >
                    {t(opcion.texto)}
                  </button>
                </li>
              ))}
              <li className="menu-separador">
                <button type="button" onClick={onLogout}>
                  {t('cerrarSesion')}
                </button>
              </li>
            </ul>
          )}
        </nav>
      </div>
    </header>
  )
}
