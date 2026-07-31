import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import styles from './Footer.module.css'

export function Footer() {
  const year = new Date().getFullYear()
  const { t } = useI18n()

  return (
    <footer className={styles.footer}>
      <span className={styles.brand}>{t('common.appName')}</span>
      <nav className={styles.links} aria-label={t('common.footerAriaLabel')}>
        <Link to="/">{t('navigation.dashboard')}</Link>
        <Link to="/auctions">{t('navigation.auctions')}</Link>
      </nav>
      <span className={styles.meta}>{t('footer.copyright', { year })}</span>
    </footer>
  )
}
