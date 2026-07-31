import { describe, expect, it } from 'vitest'
import { buildAuctionListRequest } from './build-list-request'
import { parseAuctionSearchParams } from './search-params.schema'

describe('buildAuctionListRequest', () => {
  it('builds only page and per_page when no filters are set', () => {
    const filters = parseAuctionSearchParams(new URLSearchParams())
    expect(buildAuctionListRequest(filters)).toEqual({ page: 1, per_page: 20 })
  })

  it('maps every populated filter to the matching request field', () => {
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

    expect(buildAuctionListRequest(filters)).toEqual({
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

  it('never sends boolean filters as false, only true or omitted', () => {
    const filters = parseAuctionSearchParams(new URLSearchParams())
    const request = buildAuctionListRequest(filters)

    expect(request.is_available).toBeUndefined()
    expect(request.is_bidder).toBeUndefined()
    expect(request.is_favorite).toBeUndefined()
    expect('is_available' in request).toBe(false)
  })

  it('omits empty array filters instead of sending empty arrays', () => {
    const filters = parseAuctionSearchParams(new URLSearchParams())
    const request = buildAuctionListRequest(filters)

    expect('status' in request).toBe(false)
    expect('statuses' in request).toBe(false)
    expect('auc_type' in request).toBe(false)
  })
})
