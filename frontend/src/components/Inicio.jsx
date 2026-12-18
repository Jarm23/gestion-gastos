import { useCallback, useEffect, useState } from 'react'
import BarraMenu from './BarraMenu'
import Panel from './Panel'
import GraficoGastos from './GraficoGastos'
import Cuenta from './Cuenta'
import RegistroGastos from './RegistroGastos'
import Ajustes from './Ajustes'
import Importar from './Importar'
import Empresas from './Empresas'
import { useIdioma } from '../i18n/IdiomaContext'
import { listarEmpresas } from '../services/empresaService'

// Vistas que trabajan sobre el módulo activo (gastos personales o los de una empresa)
const VISTAS_DE_MODULO = ['grafico', 'registro', 'importar']

// Nombre de cada página (el mismo que en el menú), para el botón "Volver a …"
const NOMBRE_VISTA = {
  panel: 'menuInicio',
  grafico: 'menuGastos',
  registro: 'menuRegistro',
  importar: 'menuImportar',
  empresas: 'menuEmpresas',
  ajustes: 'menuAjustes',
  cuenta: 'menuCuenta',
}

// Páginas que se recuerdan para el botón Volver (las más antiguas se olvidan)
const MAXIMO_HISTORIAL = 50

export default function Inicio({ usuario, onLogout }) {
  const { t } = useIdioma()
  // moduloId null = gastos personales; un id = gastos de esa empresa
  const [pagina, setPagina] = useState({ vista: 'panel', moduloId: null })
  const [historial, setHistorial] = useState([])
  const [empresas, setEmpresas] = useState([])

  const { vista, moduloId } = pagina

  const recargarEmpresas = useCallback(async () => {
    const lista = await listarEmpresas()
    setEmpresas(lista)
    return lista
  }, [])

  useEffect(() => {
    recargarEmpresas().catch(() => {})
  }, [recargarEmpresas])

  // Cada página nueva empieza arriba, también al volver
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pagina])

  // Si la empresa elegida se borra, se vuelve al módulo personal
  const empresa = empresas.find((e) => e.id === moduloId) ?? null

  /** Cambia de página y guarda la actual para poder volver a ella. */
  function irA(nuevaVista, nuevoModuloId = moduloId) {
    if (nuevaVista === vista && nuevoModuloId === moduloId) return
    setHistorial([...historial, pagina].slice(-MAXIMO_HISTORIAL))
    setPagina({ vista: nuevaVista, moduloId: nuevoModuloId })
  }

  function volver() {
    if (!historial.length) return
    setPagina(historial[historial.length - 1])
    setHistorial(historial.slice(0, -1))
  }

  function cambiarModulo(id) {
    // Desde páginas que no son de un módulo, elegir uno lleva a sus gastos
    irA(VISTAS_DE_MODULO.includes(vista) ? vista : 'grafico', id)
  }

  function nombrePagina(p) {
    const nombre = t(NOMBRE_VISTA[p.vista])
    if (!VISTAS_DE_MODULO.includes(p.vista)) return nombre
    const empresaDePagina = empresas.find((e) => e.id === p.moduloId)
    return `${nombre} · ${empresaDePagina ? empresaDePagina.nombre : t('gastosPersonales')}`
  }

  const anterior = historial[historial.length - 1]

  // La key reinicia el estado de la página al cambiar de módulo
  const claveModulo = empresa ? `empresa-${empresa.id}` : 'personal'

  return (
    <div className="app">
      <BarraMenu
        vista={vista}
        onNavegar={(destino) => irA(destino)}
        onLogout={onLogout}
        empresas={empresas}
        empresa={empresa}
        onCambiarModulo={cambiarModulo}
      />
      <main className="contenido">
        {anterior && (
          <div className="navegacion-volver">
            <button type="button" className="boton-volver" onClick={volver}>
              <span aria-hidden="true">←</span> {t('volverA', { pagina: nombrePagina(anterior) })}
            </button>
          </div>
        )}
        {vista === 'panel' && (
          <Panel empresas={empresas} onAbrir={(id, destino) => irA(destino, id)} onIrAEmpresas={() => irA('empresas')} />
        )}
        {vista === 'grafico' && (
          <GraficoGastos key={claveModulo} empresa={empresa} onIrARegistro={() => irA('registro')} />
        )}
        {vista === 'registro' && (
          <RegistroGastos key={claveModulo} empresa={empresa} onIrAAjustes={() => irA('ajustes')} />
        )}
        {vista === 'importar' && (
          <Importar key={claveModulo} empresa={empresa} onIrAGrafico={() => irA('grafico')} />
        )}
        {vista === 'empresas' && (
          <Empresas empresas={empresas} onCambio={recargarEmpresas} onAbrir={(id) => irA('grafico', id)} />
        )}
        {vista === 'cuenta' && <Cuenta usuario={usuario} />}
        {vista === 'ajustes' && <Ajustes />}
      </main>
    </div>
  )
}
