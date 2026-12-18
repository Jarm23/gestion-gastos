import { useIdioma } from '../i18n/IdiomaContext'

// Indica en cada página si se está trabajando con los gastos personales o con los de una empresa
export default function EtiquetaModulo({ empresa }) {
  const { t } = useIdioma()
  return (
    <span className={`etiqueta-modulo ${empresa ? 'empresa' : 'personal'}`}>
      {empresa ? t('empresaNombre', { nombre: empresa.nombre }) : t('gastosPersonales')}
    </span>
  )
}
