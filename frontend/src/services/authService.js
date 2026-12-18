import { t } from '../i18n/idioma'
import { cabeceras } from './api'

const API_URL = '/api/v1/auth'
const STORAGE_KEY = 'usuario'

async function post(path, body) {
  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: cabeceras(true),
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error(t('errorConexion'))
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.mensaje || t('errorGenerico'))
  }
  return data
}

export async function login(email, password) {
  const usuario = await post('/login', { email, password })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario))
  return usuario
}

export function registrar(nombre, email, password) {
  return post('/registro', { nombre, email, password })
}

export function solicitarRecuperacion(email) {
  return post('/recuperar', { email })
}

export function restablecerPassword(token, password) {
  return post('/restablecer', { token, password })
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY)
  fetch(`${API_URL}/logout`, { method: 'POST' }).catch(() => {})
}

export function getUsuarioActual() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}
