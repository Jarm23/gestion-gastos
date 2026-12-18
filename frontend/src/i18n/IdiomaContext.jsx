import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { getIdioma, setIdioma, t as traducir } from './idioma'

const IdiomaContext = createContext(null)

export function IdiomaProvider({ children }) {
  const [idioma, setEstado] = useState(getIdioma)

  const cambiarIdioma = useCallback((nuevo) => {
    setIdioma(nuevo)
    setEstado(getIdioma())
  }, [])

  // `t` cambia de identidad con el idioma para que los componentes se vuelvan a pintar traducidos
  const valor = useMemo(
    () => ({ idioma, cambiarIdioma, t: (clave, params) => traducir(clave, params) }),
    [idioma, cambiarIdioma],
  )

  return <IdiomaContext.Provider value={valor}>{children}</IdiomaContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useIdioma() {
  return useContext(IdiomaContext)
}
