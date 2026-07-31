import { describe, expect, it } from 'vitest'
import { parseAuctionSearchParams, serializeAuctionSearchParams } from './search-params.schema'

describe('parseAuctionSearchParams', () => {
  it('applies defaults when the URL has no params', () => {
    const filters = parseAuctionSearchParams(new URLSearchParams())

    expect(filters).toEqual({
      page: 1,
      per_page: 20,
      cargo_num: undefined,
      status: [],
      statuses: [],
      auc_type: [],
      load_city: undefined,
      unload_city: undefined,
      load_date_from: undefined,
      load_date_to: undefined,
      is_available: undefined,
      is_bidder: undefined,
      is_favorite: undefined,
      current_price_from: undefined,
      current_price_to: undefined,
    })
  })

  it('parses valid params of every kind', () => {
    const filters = parseAuctionSearchParams(
      new URLSearchParams({
        page: '2',
        per_page: '10',
        cargo_num: '00000001059',
        status: 'Leading,Losing',
        statuses: '2,6',
        auc_type: 'Up,Down',
        load_city: 'Пермь',
        unload_city: 'Москва',
        load_date_from: '2026-05-01',
        load_date_to: '2026-05-31',
        is_available: 'true',
        is_bidder: 'true',
        is_favorite: 'true',
        current_price_from: '10000',
        current_price_to: '50000',
      }),
    )

    expect(filters).toEqual({
      page: 2,
      per_page: 10,
      cargo_num: '00000001059',
      status: ['Leading', 'Losing'],
      statuses: [2, 6],
      auc_type: ['Up', 'Down'],
      load_city: 'Пермь',
      unload_city: 'Москва',
      load_date_from: '2026-05-01',
      load_date_to: '2026-05-31',
      is_available: true,
      is_bidder: true,
      is_favorite: true,
      current_price_from: 10000,
      current_price_to: 50000,
    })
  })

  describe('malformed input falls back safely', () => {
    it('falls back to page 1 for a non-numeric, negative, or zero page', () => {
      expect(parseAuctionSearchParams(new URLSearchParams({ page: 'abc' })).page).toBe(1)
      expect(parseAuctionSearchParams(new URLSearchParams({ page: '-3' })).page).toBe(1)
      expect(parseAuctionSearchParams(new URLSearchParams({ page: '0' })).page).toBe(1)
    })

    it('clamps per_page to the 100 maximum instead of trusting the URL', () => {
      expect(parseAuctionSearchParams(new URLSearchParams({ per_page: '500' })).per_page).toBe(100)
    })

    it('drops unknown enum values instead of passing them through', () => {
      const filters = parseAuctionSearchParams(
        new URLSearchParams({ status: 'Leading,NotARealStatus', auc_type: 'Up,NotARealType' }),
      )
      expect(filters.status).toEqual(['Leading'])
      expect(filters.auc_type).toEqual(['Up'])
    })

    it('drops non-numeric entries from the statuses list', () => {
      const filters = parseAuctionSearchParams(new URLSearchParams({ statuses: '2,abc,6' }))
      expect(filters.statuses).toEqual([2, 6])
    })

    it('ignores a boolean param that is not literally "true"', () => {
      expect(parseAuctionSearchParams(new URLSearchParams({ is_available: 'yes' })).is_available).toBeUndefined()
      expect(parseAuctionSearchParams(new URLSearchParams({ is_available: 'false' })).is_available).toBeUndefined()
    })

    it('ignores a non-numeric price', () => {
      expect(
        parseAuctionSearchParams(new URLSearchParams({ current_price_from: 'not-a-number' })).current_price_from,
      ).toBeUndefined()
    })

    it('treats an empty string param the same as an absent one', () => {
      const filters = parseAuctionSearchParams(new URLSearchParams({ cargo_num: '' }))
      expect(filters.cargo_num).toBeUndefined()
    })
  })
})

describe('serializeAuctionSearchParams', () => {
  it('omits every field that is at its default value', () => {
    const filters = parseAuctionSearchParams(new URLSearchParams())
    expect(serializeAuctionSearchParams(filters)).toEqual({})
  })

  it('only serializes fields that differ from the defaults', () => {
    const filters = parseAuctionSearchParams(new URLSearchParams({ cargo_num: '00000001059', is_available: 'true' }))
    expect(serializeAuctionSearchParams(filters)).toEqual({
      cargo_num: '00000001059',
      is_available: 'true',
    })
  })

  it('round-trips: parse -> serialize -> parse yields the same filters', () => {
    const original = new URLSearchParams({
      page: '3',
      per_page: '10',
      auc_type: 'Up,Down',
      status: 'Leading',
      current_price_from: '15000',
    })
    const parsedOnce = parseAuctionSearchParams(original)
    const serialized = serializeAuctionSearchParams(parsedOnce)
    const parsedTwice = parseAuctionSearchParams(new URLSearchParams(serialized))

    expect(parsedTwice).toEqual(parsedOnce)
  })
})
