// La categoría predeterminada se crea como "Gastos Fijos"; también vale si el usuario la renombra en inglés
export const NOMBRES_GASTOS_FIJOS = ['gastos fijos', 'fixed expenses']

export const esGastosFijos = (categoria) => NOMBRES_GASTOS_FIJOS.includes(categoria.nombre.trim().toLowerCase())

const centimos = (euros) => Math.round(euros * 100)

/**
 * Suma los gastos por porción del gráfico.
 * - agrupar = false: una porción por categoría.
 * - agrupar = true: las categorías de un mismo grupo se suman en una sola porción;
 *   las que no tienen grupo siguen apareciendo solas.
 * Las porciones mantienen el orden de prioridad de las categorías (un grupo ocupa el lugar
 * de su categoría más prioritaria) y se descartan las que no tienen gastos.
 */
export function resumirGastos({ gastos, categorias, grupos = [], agrupar = false }) {
  const totalPorCategoria = new Map()
  for (const gasto of gastos) {
    totalPorCategoria.set(gasto.categoriaId, (totalPorCategoria.get(gasto.categoriaId) ?? 0) + centimos(gasto.monto))
  }

  const grupoPorId = new Map(grupos.map((grupo) => [grupo.id, grupo]))
  const porciones = new Map()

  for (const categoria of categorias) {
    const grupo = agrupar ? grupoPorId.get(categoria.grupoId) : undefined
    const clave = grupo ? `g${grupo.id}` : `c${categoria.id}`
    if (!porciones.has(clave)) {
      porciones.set(clave, {
        id: clave,
        nombre: grupo ? grupo.nombre : categoria.nombre,
        color: grupo ? grupo.color : categoria.color,
        categorias: [],
        centimos: 0,
      })
    }
    const porcion = porciones.get(clave)
    porcion.categorias.push(categoria.nombre)
    porcion.centimos += totalPorCategoria.get(categoria.id) ?? 0
  }

  return [...porciones.values()]
    .filter((porcion) => porcion.centimos > 0)
    .map(({ centimos: c, ...porcion }) => ({ ...porcion, total: c / 100 }))
}
