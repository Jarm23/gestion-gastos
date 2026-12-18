import { getLocale } from '../i18n/idioma'

// Los formateadores se crean por idioma y se reutilizan
const cache = new Map()
function formateador(clave, crear) {
  const id = `${getLocale()}|${clave}`
  if (!cache.has(id)) cache.set(id, crear(getLocale()))
  return cache.get(id)
}

const euros = () => formateador('euros', (l) => new Intl.NumberFormat(l, { style: 'currency', currency: 'EUR' }))
const eurosCompacto = () =>
  formateador('eurosCompacto', (l) =>
    new Intl.NumberFormat(l, { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 }))
const nombresMes = () => formateador('mes', (l) => new Intl.DateTimeFormat(l, { month: 'long' }))

// mes de 1 a 12
export function nombreMes(mes) {
  return nombresMes().format(new Date(2000, mes - 1, 1))
}

export function formatoPorcentaje(parte, total) {
  return total ? `${((parte / total) * 100).toLocaleString(getLocale(), { maximumFractionDigits: 1 })} %` : '0 %'
}

export function formatoEuros(valor) {
  return euros().format(valor)
}

export function formatoEurosCompacto(valor) {
  return eurosCompacto().format(valor)
}

// dd/mm/aaaa en los dos idiomas (en-GB usa el mismo orden)
export function formatoFecha(fecha) {
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}

// Fecha local en formato yyyy-mm-dd; toISOString daría la fecha en UTC
export function hoyISO() {
  const hoy = new Date()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  const dia = String(hoy.getDate()).padStart(2, '0')
  return `${hoy.getFullYear()}-${mes}-${dia}`
}
