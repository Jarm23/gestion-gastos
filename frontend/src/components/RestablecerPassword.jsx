import { useState } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'
import { restablecerPassword } from '../services/authService'

export default function RestablecerPassword({ token, onRestablecida, onIrALogin }) {
  const { t } = useIdioma()
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirmacion) {
      setError(t('contrasenasNoCoinciden'))
      return
    }
    setCargando(true)
    try {
      await restablecerPassword(token, password)
      onRestablecida()
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-card">
      <h1>{t('nuevaContrasena')}</h1>
      <p className="subtitle">{t('restablecerSubtitulo')}</p>

      {error && <div className="alert error" role="alert">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="password">{t('nuevaContrasena')}</label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label htmlFor="confirmacion">{t('repiteContrasena')}</label>
        <input
          id="confirmacion"
          type="password"
          autoComplete="new-password"
          value={confirmacion}
          onChange={(e) => setConfirmacion(e.target.value)}
          required
        />

        <button type="submit" className="primary" disabled={cargando}>
          {cargando ? t('guardando') : t('cambiarContrasena')}
        </button>
      </form>

      <p className="switch">
        <button type="button" className="link" onClick={onIrALogin}>
          {t('volverALogin')}
        </button>
      </p>
    </div>
  )
}
