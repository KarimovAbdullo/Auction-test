import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { ApiError } from '../api/api-error'
import { getAuction, listAuctions } from '../features/auctions/api'
import { listBets, setBet } from '../features/bets/api'
import { server } from './server'
import { resetStore } from './store'

// Seed auction #1: Up auction, can_set_bet: true, cargo_num 00000001059.
const AUCTION_UUID = '3a05d045-0e67-4f85-b20a-de81d18bba7a'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
  server.resetHandlers()
  resetStore()
})
afterAll(() => server.close())

describe('POST /auctions/list', () => {
  it('returns the full seed list when no filters are given', async () => {
    const response = await listAuctions()
    expect(response.data).toHaveLength(6)
    expect(response.meta?.total).toBe(6)
  })

  it('filters by cargo_num', async () => {
    const response = await listAuctions({ cargo_num: '00000001059' })
    expect(response.data).toHaveLength(1)
    expect(response.data?.[0]?.main?.cargo_num).toBe('00000001059')
  })

  it('filters by auc_type', async () => {
    const response = await listAuctions({ auc_type: ['FixPrice'] })
    expect(response.data).toHaveLength(1)
    expect(response.data?.every((item) => item.main?.auc_type === 'FixPrice')).toBe(true)
  })

  it('filters by is_available', async () => {
    const response = await listAuctions({ is_available: true })
    expect(response.data?.length).toBeGreaterThan(0)
    expect(response.data?.length).toBeLessThan(6)
    expect(response.data?.every((item) => item.trading?.is_available === true)).toBe(true)
  })

  it('paginates results', async () => {
    const page1 = await listAuctions({ page: 1, per_page: 2 })
    expect(page1.data).toHaveLength(2)
    expect(page1.meta).toMatchObject({ current_page: 1, per_page: 2, last_page: 3, total: 6 })

    const page2 = await listAuctions({ page: 2, per_page: 2 })
    expect(page2.data).toHaveLength(2)
    expect(page2.data?.[0]?.main?.order_uid).not.toBe(page1.data?.[0]?.main?.order_uid)
  })
})

describe('GET /auctions/{auctionUuid}', () => {
  it('returns the auction detail for a known uuid', async () => {
    const detail = await getAuction(AUCTION_UUID)
    expect(detail.main.order_uid).toBe(AUCTION_UUID)
  })

  it('returns a 404 ApiError for an unknown uuid', async () => {
    expect.assertions(2)
    try {
      await getAuction('does-not-exist')
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).status).toBe(404)
    }
  })
})

describe('POST /auctions/{auctionUuid}/bets', () => {
  it('rejects a price below the minimum with a 422 validation error', async () => {
    expect.assertions(4)
    try {
      await setBet(AUCTION_UUID, { price: 1 })
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      const apiError = error as ApiError
      expect(apiError.status).toBe(422)
      expect(apiError.isValidationError).toBe(true)
      expect(apiError.validationErrors.some((validationError) => validationError.field === 'price')).toBe(true)
    }
  })

  it('returns a 404 ApiError when bidding on an unknown auction', async () => {
    expect.assertions(2)
    try {
      await setBet('does-not-exist', { price: 100 })
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).status).toBe(404)
    }
  })

  it('mutates the auction price on a valid bid, and subsequent GETs reflect it', async () => {
    const before = await getAuction(AUCTION_UUID)
    const step = before.trading.price?.step ?? 1
    const nextPrice = (before.trading.price?.current ?? 0) + step

    await setBet(AUCTION_UUID, { price: nextPrice })

    const after = await getAuction(AUCTION_UUID)
    expect(after.trading.price?.current).toBe(nextPrice)
    expect(after.trading.your?.bet).toBe(true)

    const bets = await listBets(AUCTION_UUID)
    expect(bets.bets.some((bet) => bet.price_with_vat === nextPrice)).toBe(true)
  })

  it('does not leak a mutation from one test into the next (store is reset between tests)', async () => {
    const detail = await getAuction(AUCTION_UUID)
    expect(detail.trading.your?.bet).toBe(false)
  })
})
