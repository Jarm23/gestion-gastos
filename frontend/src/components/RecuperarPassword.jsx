import { useState } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'
import { solicitarRecuperacion } from '../services/authService'

export default function RecuperarPassword({ onIrALogin }) {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await solicitarRecuperacion(email)
      setEnviado(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-card">
      <h1>{t('recuperarTitulo')}</h1>
      <p className="subtitle">{t('recuperarSubtitulo')}</p>

      {error && <div className="alert error" role="alert">{error}</div>}

      {enviado ? (
        // Mismo mensaje exista o no la cuenta, para no revelar qué emails están registrados
        <div className="alert success">
          {t('recuperarEnviado')}
        </div>
      ) : (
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

          <button type="submit" className="primary" disabled={cargando}>
            {cargando ? t('enviando') : t('enviarEnlace')}
          </button>
        </form>
      )}

      <p className="switch">
        <button type="button" className="link" onClick={onIrALogin}>
          {t('volverALogin')}
        </button>
      </p>
    </div>
  )
}
