import { useEffect, useState } from 'react'
import Login from './components/Login'
import Registro from './components/Registro'
import RecuperarPassword from './components/RecuperarPassword'
import RestablecerPassword from './components/RestablecerPassword'
import Inicio from './components/Inicio'
import SelectorIdioma from './components/SelectorIdioma'
import { useIdioma } from './i18n/IdiomaContext'
import { getUsuarioActual, logout } from './services/authService'
import { onSesionExpirada } from './services/api'
import './App.css'

// El enlace de recuperación llega como /?token=...; se lee una vez y se quita de la URL
// para que no quede en el historial ni se comparta por error
function leerTokenDeLaUrl() {
  const token = new URLSearchParams(window.location.search).get('token')
  if (token) {
    window.history.replaceState(null, '', window.location.pathname)
  }
  return token
}

// Las pantallas sin sesión llevan arriba a la derecha el selector de idioma
function PaginaAuth({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-idioma">
        <SelectorIdioma />
      </div>
      {children}
    </div>
  )
}

function App() {
  const { t } = useIdioma()
  const [usuario, setUsuario] = useState(getUsuarioActual)
  const [tokenRecuperacion] = useState(leerTokenDeLaUrl)
  const [vista, setVista] = useState(() => (tokenRecuperacion ? 'restablecer' : 'login'))
  const [mensaje, setMensaje] = useState('')

  function cerrarSesion() {
    logout()
    setUsuario(null)
    setVista('login')
  }

  function irALogin() {
    setMensaje('')
    setVista('login')
  }

  useEffect(() => {
    onSesionExpirada(() => {
      cerrarSesion()
      setMensaje('mensajeSesionCaducada')
    })
  }, [])

  if (usuario && vista !== 'restablecer') {
    return <Inicio usuario={usuario} onLogout={cerrarSesion} />
  }

  if (vista === 'registro') {
    return (
      <PaginaAuth>
        <Registro
          onRegistrado={() => {
            setMensaje('mensajeCuentaCreada')
            setVista('login')
          }}
          onIrALogin={irALogin}
        />
      </PaginaAuth>
    )
  }

  if (vista === 'recuperar') {
    return (
      <PaginaAuth>
        <RecuperarPassword onIrALogin={irALogin} />
      </PaginaAuth>
    )
  }

  if (vista === 'restablecer') {
    return (
      <PaginaAuth>
        <RestablecerPassword
          token={tokenRecuperacion}
          onRestablecida={() => {
            // Con la contraseña cambiada, se cierra cualquier sesión abierta en este navegador
            logout()
            setUsuario(null)
            setMensaje('mensajeContrasenaCambiada')
            setVista('login')
          }}
          onIrALogin={irALogin}
        />
      </PaginaAuth>
    )
  }

  return (
    <PaginaAuth>
      <Login
        key={mensaje}
        mensajeInicial={mensaje && t(mensaje)}
        onLogin={(u) => {
          setMensaje('')
          setUsuario(u)
        }}
        onIrARegistro={() => {
          setMensaje('')
          setVista('registro')
        }}
        onIrARecuperar={() => {
          setMensaje('')
          setVista('recuperar')
        }}
      />
    </PaginaAuth>
  )
}

export default App
