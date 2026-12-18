import { request } from './api'

export function listarEmpresas() {
  return request('/empresas')
}

export function crearEmpresa(empresa) {
  return request('/empresas', { method: 'POST', body: empresa })
}

export function actualizarEmpresa(id, empresa) {
  return request(`/empresas/${id}`, { method: 'PUT', body: empresa })
}

export function eliminarEmpresa(id) {
  return request(`/empresas/${id}`, { method: 'DELETE' })
}

// Sin fecha de fin la empresa está activa y sale en la página principal
export const estaActiva = (empresa) => !empresa.fechaFin
