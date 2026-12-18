// Los textos están en dos archivos .properties que comparten backend y frontend:
//   src/main/resources/i18n/messages_es.properties (español)
//   src/main/resources/i18n/messages_en.properties (inglés)
// Vite los incluye como texto al compilar; aquí se convierten en un objeto { clave: texto }.
import espanol from '../../../src/main/resources/i18n/messages_es.properties?raw'
import ingles from '../../../src/main/resources/i18n/messages_en.properties?raw'

const ESCAPES = { n: '\n', t: '\t', r: '\r', f: '\f' }

/** Lee un archivo .properties: clave=valor, comentarios con # o !, líneas partidas con \ al final. */
export function leerProperties(contenido) {
  const resultado = {}
  const lineas = contenido.replace(/\r\n?/g, '\n').split('\n')
  for (let i = 0; i < lineas.length; i++) {
    let linea = lineas[i].replace(/^\s+/, '')
    if (!linea || linea.startsWith('#') || linea.startsWith('!')) continue
    // Una barra invertida impar al final une la línea con la siguiente
    while (/(^|[^\\])(\\\\)*\\$/.test(linea) && i + 1 < lineas.length) {
      linea = linea.slice(0, -1) + lineas[++i].replace(/^\s+/, '')
    }
    const separador = linea.search(/(?<!\\)[=:]/)
    const clave = (separador === -1 ? linea : linea.slice(0, separador)).trim()
    const valor = separador === -1 ? '' : linea.slice(separador + 1).replace(/^\s+/, '')
    resultado[clave] = valor.replace(/\\(u[0-9a-fA-F]{4}|.)/g, (_, c) =>
      c.length === 5 ? String.fromCharCode(parseInt(c.slice(1), 16)) : (ESCAPES[c] ?? c),
    )
  }
  return resultado
}

export const TEXTOS = { es: leerProperties(espanol), en: leerProperties(ingles) }
