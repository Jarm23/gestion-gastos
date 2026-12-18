import { useIdioma } from '../i18n/IdiomaContext'

// Botón rojo con papelera para borrar un gasto; quien lo usa pide la confirmación antes de borrar
export default function BotonEliminar({ descripcion, onClick }) {
  const { t } = useIdioma()
  return (
    <button
      type="button"
      className="boton-eliminar"
      aria-label={t('eliminarGasto', { descripcion })}
      title={t('eliminarGasto', { descripcion })}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
        />
      </svg>
      <span>{t('eliminar')}</span>
    </button>
  )
}
