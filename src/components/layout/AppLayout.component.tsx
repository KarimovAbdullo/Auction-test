import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { Footer } from './Footer.component'
import { Header } from './Header.component'
import { Sidebar } from './Sidebar.component'
import styles from './AppLayout.module.css'

export interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const { t } = useI18n()

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        {t('common.skipToContent')}
      </a>

      <div className={isSidebarOpen ? `${styles.sidebarWrapper} ${styles.sidebarOpen}` : styles.sidebarWrapper}>
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      {isSidebarOpen ? (
        <button
          type="button"
          className={styles.overlay}
          aria-label={t('header.closeMenuAriaLabel')}
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className={styles.content}>
        <Header onToggleSidebar={() => setSidebarOpen((open) => !open)} />
        <main id="main-content" className={styles.main}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  )
}
