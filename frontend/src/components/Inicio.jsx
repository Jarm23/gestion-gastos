import { useCallback, useEffect, useState } from 'react'
import BarraMenu from './BarraMenu'
import Panel from './Panel'
import GraficoGastos from './GraficoGastos'
import Cuenta from './Cuenta'
import RegistroGastos from './RegistroGastos'
import Ajustes from './Ajustes'
import Importar from './Importar'
import Empresas from './Empresas'
import { listarEmpresas } from '../services/empresaService'

// Vistas que trabajan sobre el módulo activo (gastos personales o los de una empresa)
const VISTAS_DE_MODULO = ['grafico', 'registro', 'importar']

export default function Inicio({ usuario, onLogout }) {
  const [vista, setVista] = useState('panel')
  const [empresas, setEmpresas] = useState([])
  // null = módulo de gastos personales; un id = módulo de esa empresa
  const [moduloId, setModuloId] = useState(null)

  const recargarEmpresas = useCallback(async () => {
    const lista = await listarEmpresas()
    setEmpresas(lista)
    return lista
  }, [])

  useEffect(() => {
    recargarEmpresas().catch(() => {})
  }, [recargarEmpresas])

  // Si la empresa elegida se borra, se vuelve al módulo personal
  const empresa = empresas.find((e) => e.id === moduloId) ?? null

  function abrirModulo(id, destino = 'grafico') {
    setModuloId(id)
    setVista(destino)
  }

  function cambiarModulo(id) {
    setModuloId(id)
    // Desde páginas que no son de un módulo, elegir uno lleva a sus gastos
    if (!VISTAS_DE_MODULO.includes(vista)) setVista('grafico')
  }

  // La key reinicia el estado de la página al cambiar de módulo
  const claveModulo = empresa ? `empresa-${empresa.id}` : 'personal'

  return (
    <div className="app">
      <BarraMenu
        vista={vista}
        onNavegar={setVista}
        onLogout={onLogout}
        empresas={empresas}
        empresa={empresa}
        onCambiarModulo={cambiarModulo}
      />
      <main className="contenido">
        {vista === 'panel' && (
          <Panel empresas={empresas} onAbrir={abrirModulo} onIrAEmpresas={() => setVista('empresas')} />
        )}
        {vista === 'grafico' && (
          <GraficoGastos key={claveModulo} empresa={empresa} onIrARegistro={() => setVista('registro')} />
        )}
        {vista === 'registro' && (
          <RegistroGastos key={claveModulo} empresa={empresa} onIrAAjustes={() => setVista('ajustes')} />
        )}
        {vista === 'importar' && (
          <Importar key={claveModulo} empresa={empresa} onIrAGrafico={() => setVista('grafico')} />
        )}
        {vista === 'empresas' && (
          <Empresas empresas={empresas} onCambio={recargarEmpresas} onAbrir={abrirModulo} />
        )}
        {vista === 'cuenta' && <Cuenta usuario={usuario} />}
        {vista === 'ajustes' && <Ajustes />}
      </main>
    </div>
  )
}
