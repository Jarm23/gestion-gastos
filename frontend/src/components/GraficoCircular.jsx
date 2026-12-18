import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatoEuros, formatoPorcentaje } from '../utils/formato'

function DetallePorcion({ active, payload, total }) {
  const fila = payload?.[0]?.payload
  if (!active || !fila) return null
  const esGrupo = fila.categorias.length > 1
  return (
    <div className="grafico-detalle">
      <strong>{fila.nombre}</strong>
      <ul>
        <li>
          <span className="muestra" style={{ background: fila.color }} />
          <span>{formatoPorcentaje(fila.total, total)}</span>
          <span className="grafico-detalle-valor">{formatoEuros(fila.total)}</span>
        </li>
      </ul>
      {esGrupo && <small className="grafico-detalle-grupo">{fila.categorias.join(' · ')}</small>}
    </div>
  )
}

// Gráfico de anillo con el total en el centro y la leyenda con porcentaje e importe
export default function GraficoCircular({ resumen, etiqueta, atenuado = false }) {
  const total = resumen.reduce((suma, fila) => suma + fila.total, 0)

  return (
    <div className="grafico-circular" style={{ opacity: atenuado ? 0.5 : 1 }}>
      <div className="grafico">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={resumen}
              dataKey="total"
              nameKey="nombre"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={2}
              cornerRadius={4}
              stroke="none"
              isAnimationActive={false}
            >
              {resumen.map((fila) => (
                <Cell key={fila.id} fill={fila.color} />
              ))}
            </Pie>
            <Tooltip content={<DetallePorcion total={total} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="grafico-centro">
          <span className="grafico-centro-total">{formatoEuros(total)}</span>
          <span className="grafico-centro-texto">{etiqueta}</span>
        </div>
      </div>

      <ul className="leyenda-detalle">
        {resumen.map((fila) => (
          <li key={fila.id}>
            <span className="muestra" style={{ background: fila.color }} />
            <span className="leyenda-nombre">
              {fila.nombre}
              {fila.categorias.length > 1 && <small>{fila.categorias.join(' · ')}</small>}
            </span>
            <span className="leyenda-porcentaje">{formatoPorcentaje(fila.total, total)}</span>
            <span className="leyenda-importe">{formatoEuros(fila.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
