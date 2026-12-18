import { request } from './api'

// empresaId null o undefined = gastos personales
export function listarGastos(anio, empresaId) {
  return request(`/gastos?anio=${anio}${empresaId ? `&empresaId=${empresaId}` : ''}`)
}

export function crearGasto(gasto) {
  return request('/gastos', { method: 'POST', body: gasto })
}

export function importarGastos(gastos) {
  return request('/gastos/importar', { method: 'POST', body: { gastos } })
}

export function eliminarGasto(id) {
  return request(`/gastos/${id}`, { method: 'DELETE' })
}
