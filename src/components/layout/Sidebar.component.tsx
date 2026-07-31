import type { ComponentType, SVGProps } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useI18n, type TranslationKey } from '../../i18n'
import { AuctionsIcon, BidsIcon, DashboardIcon, FavoritesIcon, SettingsIcon } from '../ui/icons'
import styles from './Sidebar.module.css'

interface SidebarNavItem {
  labelKey: TranslationKey
  to: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  isActive: (pathname: string, search: URLSearchParams) => boolean
}

const NAV_ITEMS: SidebarNavItem[] = [
  {
    labelKey: 'navigation.dashboard',
    to: '/',
    Icon: DashboardIcon,
    isActive: (pathname) => pathname === '/',
  },
  {
    labelKey: 'navigation.auctions',
    to: '/auctions',
    Icon: AuctionsIcon,
    isActive: (pathname, search) =>
      pathname.startsWith('/auctions') && search.get('is_bidder') !== 'true' && search.get('is_favorite') !== 'true',
  },
  {
    labelKey: 'navigation.myBids',
    to: '/auctions?is_bidder=true',
    Icon: BidsIcon,
    isActive: (pathname, search) => pathname === '/auctions' && search.get('is_bidder') === 'true',
  },
  {
    labelKey: 'navigation.favorites',
    to: '/auctions?is_favorite=true',
    Icon: FavoritesIcon,
    isActive: (pathname, search) => pathname === '/auctions' && search.get('is_favorite') === 'true',
  },
]

export interface SidebarProps {
  onNavigate?: () => void
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const location = useLocation()
  const search = new URLSearchParams(location.search)
  const { t } = useI18n()

  return (
    <nav className={styles.sidebar} aria-label={t('common.primaryNavAriaLabel')}>
      <ul className={styles.list}>
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(location.pathname, search)
          return (
            <li key={item.labelKey}>
              <Link
                to={item.to}
                onClick={onNavigate}
                className={active ? `${styles.link} ${styles.active}` : styles.link}
                aria-current={active ? 'page' : undefined}
              >
                <item.Icon className={styles.icon} />
                {t(item.labelKey)}
              </Link>
            </li>
          )
        })}
        <li>
          <span className={`${styles.link} ${styles.disabled}`} aria-disabled="true">
            <span className={styles.disabledLabel}>
              <SettingsIcon className={styles.icon} />
              {t('navigation.settings')}
            </span>
            <span className={styles.soon}>{t('common.soon')}</span>
          </span>
        </li>
      </ul>
    </nav>
  )
}
