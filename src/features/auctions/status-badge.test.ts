import { describe, expect, it } from 'vitest'
import { getAucTypeLabel, getAuctionStatusLabel, getOperationTypeLabel, getTradingStatusLabel } from './status-badge'

describe('enum label translations', () => {
  it('translates auc_type values without altering the underlying value', () => {
    expect(getAucTypeLabel('en', 'FixPrice')).toBe('FixPrice')
    expect(getAucTypeLabel('ru', 'FixPrice')).toBe('Фиксированная цена')
    expect(getAucTypeLabel('ru', 'Up')).toBe('Повышение')
  })

  it('translates auction status values', () => {
    expect(getAuctionStatusLabel('en', 'Planning')).toBe('Planning')
    expect(getAuctionStatusLabel('ru', 'Planning')).toBe('Планирование')
    expect(getAuctionStatusLabel('ru', 'DeterminateWinner')).toBe('Определение победителя')
  })

  it('translates trading status values', () => {
    expect(getTradingStatusLabel('en', 'Leading')).toBe('Leading')
    expect(getTradingStatusLabel('ru', 'Leading')).toBe('Лидирует')
  })

  it('translates operation type values', () => {
    expect(getOperationTypeLabel('en', 'Loading')).toBe('Loading')
    expect(getOperationTypeLabel('ru', 'Loading')).toBe('Погрузка')
    expect(getOperationTypeLabel('ru', 'Unloading')).toBe('Разгрузка')
  })

  it('falls back to the Unknown label for an unrecognized or missing value', () => {
    expect(getAuctionStatusLabel('en', undefined)).toBe('Unknown')
    expect(getAuctionStatusLabel('ru', undefined)).toBe('Неизвестно')
    expect(getAucTypeLabel('ru', 'NotARealType')).toBe('Неизвестно')
  })
})
