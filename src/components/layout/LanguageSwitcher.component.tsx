import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { LANGUAGE_NATIVE_NAMES, useI18n, type Language } from '../../i18n'
import styles from './LanguageSwitcher.module.css'

const LANGUAGE_CODES: Language[] = ['en', 'ru']

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    itemRefs.current[LANGUAGE_CODES.indexOf(language)]?.focus()

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, language])

  function closeAndFocusTrigger() {
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  function selectLanguage(next: Language) {
    setLanguage(next)
    closeAndFocusTrigger()
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeAndFocusTrigger()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = (index + 1) % LANGUAGE_CODES.length
      itemRefs.current[next]?.focus()
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      const previous = (index - 1 + LANGUAGE_CODES.length) % LANGUAGE_CODES.length
      itemRefs.current[previous]?.focus()
    }
  }

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={t('header.languageSwitcherAriaLabel')}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        {language.toUpperCase()}
      </button>

      {isOpen ? (
        <ul className={styles.menu} role="menu">
          {LANGUAGE_CODES.map((code, index) => (
            <li key={code} role="none">
              <button
                ref={(element) => {
                  itemRefs.current[index] = element
                }}
                type="button"
                role="menuitemradio"
                aria-checked={language === code}
                className={language === code ? `${styles.option} ${styles.optionActive}` : styles.option}
                onClick={() => selectLanguage(code)}
                onKeyDown={(event) => handleMenuKeyDown(event, index)}
              >
                {LANGUAGE_NATIVE_NAMES[code]}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
