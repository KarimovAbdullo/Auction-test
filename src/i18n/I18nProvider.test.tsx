import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { I18nProvider, LANGUAGE_STORAGE_KEY, useI18n } from './I18nProvider.component'

function TestConsumer() {
  const { language, setLanguage, t } = useI18n()
  return (
    <div>
      <p data-testid="language">{language}</p>
      <p data-testid="translated">{t('navigation.auctions')}</p>
      <p data-testid="interpolated">{t('auctionList.pageOf', { current: 2, total: 5 })}</p>
      <button type="button" onClick={() => setLanguage('ru')}>
        Switch to Russian
      </button>
      <button type="button" onClick={() => setLanguage('en')}>
        Switch to English
      </button>
    </div>
  )
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('lang')
})

afterEach(() => {
  localStorage.clear()
})

describe('I18nProvider / useI18n', () => {
  it('defaults to English when no language is stored', () => {
    render(
      <I18nProvider>
        <TestConsumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('language')).toHaveTextContent('en')
    expect(screen.getByTestId('translated')).toHaveTextContent('Auctions')
  })

  it('switches to Russian and back to English, updating every translated string', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <TestConsumer />
      </I18nProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Switch to Russian' }))
    expect(screen.getByTestId('language')).toHaveTextContent('ru')
    expect(screen.getByTestId('translated')).toHaveTextContent('Аукционы')

    await user.click(screen.getByRole('button', { name: 'Switch to English' }))
    expect(screen.getByTestId('language')).toHaveTextContent('en')
    expect(screen.getByTestId('translated')).toHaveTextContent('Auctions')
  })

  it('interpolates params into the translated template', () => {
    render(
      <I18nProvider>
        <TestConsumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('interpolated')).toHaveTextContent('Page 2 of 5')
  })

  it('persists the selected language to localStorage', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <TestConsumer />
      </I18nProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Switch to Russian' }))
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ru')
  })

  it('restores a previously selected language from localStorage on mount', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ru')

    render(
      <I18nProvider>
        <TestConsumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('language')).toHaveTextContent('ru')
    expect(screen.getByTestId('translated')).toHaveTextContent('Аукционы')
  })

  it('falls back to English for an unsupported stored language value', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr')

    render(
      <I18nProvider>
        <TestConsumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('language')).toHaveTextContent('en')
  })

  it('throws when useI18n is called outside of an I18nProvider', () => {
    function Orphan() {
      useI18n()
      return null
    }

    expect(() => {
      act(() => {
        render(<Orphan />)
      })
    }).toThrow('useI18n must be used within an I18nProvider')
  })
})
