import { useIdioma } from '../i18n/IdiomaContext'

export default function Cuenta({ usuario }) {
  const { t } = useIdioma()
  return (
    <section className="tarjeta">
      <h1>{t('cuentaTitulo')}</h1>
      <dl className="datos-cuenta">
        <dt>{t('nombre')}</dt>
        <dd>{usuario.nombre}</dd>
        <dt>{t('email')}</dt>
        <dd>{usuario.email}</dd>
      </dl>
    </section>
  )
}
