import { TEXTOS } from './textos'

export const IDIOMAS = ['es', 'en']
const STORAGE_KEY = 'idioma'

function idiomaInicial() {
  const guardado = localStorage.getItem(STORAGE_KEY)
  if (IDIOMAS.includes(guardado)) return guardado
  // Sin preferencia guardada: inglés solo si el navegador está en inglés
  return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'es'
}

// Estado fuera de React para que los servicios y utilidades (fetch, formatos, Excel) lo lean también
let idiomaActual = idiomaInicial()
document.documentElement.lang = idiomaActual

export function getIdioma() {
  return idiomaActual
}

export function setIdioma(idioma) {
  idiomaActual = IDIOMAS.includes(idioma) ? idioma : 'es'
  localStorage.setItem(STORAGE_KEY, idiomaActual)
  document.documentElement.lang = idiomaActual
}

// Locale para Intl: fechas y euros con el formato de cada idioma
export function getLocale() {
  return idiomaActual === 'en' ? 'en-GB' : 'es-ES'
}

/** Texto traducido; {nombre} en el texto se sustituye por params.nombre. Si falta, se usa el español. */
export function t(clave, params) {
  const texto = TEXTOS[idiomaActual]?.[clave] ?? TEXTOS.es[clave] ?? clave
  if (!params) return texto
  return texto.replace(/\{(\w+)\}/g, (_, nombre) => (params[nombre] ?? `{${nombre}}`))
}
