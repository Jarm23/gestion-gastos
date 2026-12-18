import { useState } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'
import { login } from '../services/authService'

export default function Login({ onLogin, onIrARegistro, onIrARecuperar, mensajeInicial }) {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const usuario = await login(email, password)
      onLogin(usuario)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-card">
      <h1>{t('appNombre')}</h1>
      <p className="subtitle">{t('loginSubtitulo')}</p>

      {mensajeInicial && <div className="alert success">{mensajeInicial}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">{t('email')}</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">{t('contrasena')}</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <p className="olvido">
          <button type="button" className="link" onClick={onIrARecuperar}>
            {t('olvidasteContrasena')}
          </button>
        </p>

        <button type="submit" className="primary" disabled={cargando}>
          {cargando ? t('entrando') : t('iniciarSesion')}
        </button>
      </form>

      <p className="switch">
        {t('noTienesCuenta')}{' '}
        <button type="button" className="link" onClick={onIrARegistro}>
          {t('registrate')}
        </button>
      </p>
    </div>
  )
}
