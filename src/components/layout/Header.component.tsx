import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../../app/providers/ThemeProvider.component'
import { useI18n } from '../../i18n'
import { Input } from '../ui/Input.component'
import { MenuIcon, MoonIcon, SearchIcon, SunIcon, UserIcon } from '../ui/icons'
import { LanguageSwitcher } from './LanguageSwitcher.component'
import styles from './Header.module.css'

export interface HeaderProps {
  onToggleSidebar: () => void
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { theme, toggleTheme } = useTheme()
  const { t } = useI18n()
  const isDark = theme === 'dark'
  const themeToggleLabel = isDark ? t('header.switchToLightTheme') : t('header.switchToDarkTheme')

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/auctions?cargo_num=${encodeURIComponent(trimmed)}` : '/auctions')
  }

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.menuButton}
        onClick={onToggleSidebar}
        aria-label={t('header.toggleMenuAriaLabel')}
      >
        <MenuIcon />
      </button>

      <Link to="/" className={styles.brand}>
        {t('common.appName')}
      </Link>

      <form className={styles.search} onSubmit={handleSearchSubmit} role="search">
        <SearchIcon className={styles.searchIcon} />
        <Input
          type="search"
          placeholder={t('header.searchPlaceholder')}
          aria-label={t('header.searchAriaLabel')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>

      <div className={styles.actions}>
        <LanguageSwitcher />
        <button
          type="button"
          className={styles.iconButton}
          onClick={toggleTheme}
          aria-label={themeToggleLabel}
          title={themeToggleLabel}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
        <div className={styles.user}>
          <span className={styles.avatar}>
            <UserIcon />
          </span>
          <span className={styles.userName}>{t('common.guestCarrier')}</span>
        </div>
      </div>
    </header>
  )
}
