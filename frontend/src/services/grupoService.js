import { request } from './api'

export function listarGrupos() {
  return request('/grupos')
}

export function crearGrupo(grupo) {
  return request('/grupos', { method: 'POST', body: grupo })
}

export function actualizarGrupo(id, grupo) {
  return request(`/grupos/${id}`, { method: 'PUT', body: grupo })
}

export function eliminarGrupo(id) {
  return request(`/grupos/${id}`, { method: 'DELETE' })
}
