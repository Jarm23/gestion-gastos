import { useIdioma } from '../i18n/IdiomaContext'

const OPCIONES = [
  { idioma: 'es', texto: 'ES', nombre: 'Español' },
  { idioma: 'en', texto: 'EN', nombre: 'English' },
]

// Botones ES | EN: cambian el idioma de toda la aplicación al momento
export default function SelectorIdioma() {
  const { idioma, cambiarIdioma, t } = useIdioma()
  return (
    <div className="modo-periodo selector-idioma" role="group" aria-label={t('idioma')}>
      {OPCIONES.map((opcion) => (
        <button
          key={opcion.idioma}
          type="button"
          lang={opcion.idioma}
          title={opcion.nombre}
          aria-pressed={idioma === opcion.idioma}
          onClick={() => cambiarIdioma(opcion.idioma)}
        >
          {opcion.texto}
        </button>
      ))}
    </div>
  )
}
