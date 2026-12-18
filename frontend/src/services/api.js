import { getIdioma, t } from '../i18n/idioma'

const API_URL = '/api/v1'

let alExpirarSesion = () => {}

export function onSesionExpirada(callback) {
  alExpirarSesion = callback
}

// El backend devuelve los mensajes de error en el idioma que pide Accept-Language
export function cabeceras(conCuerpo) {
  return {
    'Accept-Language': getIdioma(),
    ...(conCuerpo ? { 'Content-Type': 'application/json' } : {}),
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: cabeceras(Boolean(body)),
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error(t('errorConexion'))
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) {
    alExpirarSesion()
  }
  if (!res.ok) {
    throw new Error(data.mensaje || t('errorGenerico'))
  }
  return data
}
