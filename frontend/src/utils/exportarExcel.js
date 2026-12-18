import { t } from '../i18n/idioma'

const FORMATO_EUROS = '#,##0.00 "€"'
const FORMATO_FECHA = 'dd/mm/yyyy'

const cabecera = (texto) => ({ value: texto, fontWeight: 'bold' })

// Medianoche UTC para que Excel muestre el mismo día en cualquier zona horaria
function aFecha(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number)
  return new Date(Date.UTC(anio, mes - 1, dia))
}

// La librería pesa bastante, así que solo se descarga cuando alguien exporta
export async function exportarGastosExcel({ gastos, resumen, nombreArchivo }) {
  const { default: writeExcelFile } = await import('write-excel-file/browser')

  const ordenados = [...gastos].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id)
  const total = ordenados.reduce((suma, gasto) => suma + gasto.monto, 0)

  const filasGastos = [
    [cabecera(t('excelFecha')), cabecera(t('excelDescripcion')), cabecera(t('excelCategoria')), cabecera(t('excelImporte'))],
    ...ordenados.map((gasto) => [
      { value: aFecha(gasto.fecha), format: FORMATO_FECHA },
      gasto.descripcion,
      gasto.categoria,
      { value: gasto.monto, format: FORMATO_EUROS },
    ]),
    [null, null, cabecera(t('excelTotal')), { value: total, format: FORMATO_EUROS, fontWeight: 'bold' }],
  ]

  const filasResumen = [
    [cabecera(t('excelCategoria')), cabecera(t('excelTotal')), cabecera(t('excelPorcentaje'))],
    ...resumen.map((fila) => [
      fila.nombre,
      { value: fila.total, format: FORMATO_EUROS },
      { value: total ? fila.total / total : 0, format: '0.0%' },
    ]),
  ]

  await writeExcelFile([
    {
      data: filasGastos,
      sheet: t('excelHojaGastos'),
      columns: [{ width: 13 }, { width: 36 }, { width: 20 }, { width: 14 }],
      stickyRowsCount: 1,
    },
    {
      data: filasResumen,
      sheet: t('excelHojaResumen'),
      columns: [{ width: 24 }, { width: 14 }, { width: 14 }],
      stickyRowsCount: 1,
    },
  ]).toFile(nombreArchivo)
}
