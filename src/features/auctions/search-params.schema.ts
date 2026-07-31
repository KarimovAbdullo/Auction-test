import { z } from 'zod'

export const AUC_TYPE_OPTIONS = ['Request', 'Up', 'Down', 'FixPrice'] as const
export type AucTypeFilterValue = (typeof AUC_TYPE_OPTIONS)[number]

export const TRADING_STATUS_OPTIONS = [
  'NotParticipating',
  'Leading',
  'Losing',
  'OnPending',
  'Confirmed',
  'ChoosingWinner',
  'Winner',
  'Accepted',
  'Unknown',
] as const
export type TradingStatusFilterValue = (typeof TRADING_STATUS_OPTIONS)[number]

export const AUCTION_STATUS_OPTIONS = [
  { value: 1, label: 'Planning' },
  { value: 2, label: 'Auction' },
  { value: 3, label: 'DeterminateWinner' },
  { value: 4, label: 'WaitDeal' },
  { value: 5, label: 'InProgress' },
  { value: 6, label: 'Finished' },
  { value: 7, label: 'Stopped' },
  { value: 8, label: 'Canceled' },
  { value: 9, label: 'Unknown' },
] as const

const DEFAULT_PAGE = 1
const DEFAULT_PER_PAGE = 20
const MAX_PER_PAGE = 100

function csvToArray(value: string | undefined): string[] {
  if (!value) {
    return []
  }
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}

const positiveIntParam = (fallback: number, max?: number) =>
  z
    .string()
    .optional()
    .transform((value) => {
      const parsed = value ? Number(value) : fallback
      if (!Number.isFinite(parsed) || parsed <= 0) {
        return fallback
      }
      const rounded = Math.floor(parsed)
      return max != null ? Math.min(rounded, max) : rounded
    })
    .catch(fallback)

const optionalStringParam = z
  .string()
  .optional()
  .transform((value) => (value ? value : undefined))
  .catch(undefined)

const optionalBooleanParam = z
  .string()
  .optional()
  .transform((value) => (value === 'true' ? true : undefined))
  .catch(undefined)

const optionalNumberParam = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) {
      return undefined
    }
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  })
  .catch(undefined)

export const auctionSearchParamsSchema = z.object({
  page: positiveIntParam(DEFAULT_PAGE),
  per_page: positiveIntParam(DEFAULT_PER_PAGE, MAX_PER_PAGE),
  cargo_num: optionalStringParam,
  status: z
    .string()
    .optional()
    .transform((value) =>
      csvToArray(value).filter((item): item is TradingStatusFilterValue =>
        (TRADING_STATUS_OPTIONS as readonly string[]).includes(item),
      ),
    )
    .catch([]),
  statuses: z
    .string()
    .optional()
    .transform((value) =>
      csvToArray(value)
        .map(Number)
        .filter((item) => Number.isFinite(item)),
    )
    .catch([]),
  auc_type: z
    .string()
    .optional()
    .transform(
      (value) =>
        csvToArray(value).filter((item): item is AucTypeFilterValue =>
          (AUC_TYPE_OPTIONS as readonly string[]).includes(item),
        ) as AucTypeFilterValue[],
    )
    .catch([]),
  load_city: optionalStringParam,
  unload_city: optionalStringParam,
  load_date_from: optionalStringParam,
  load_date_to: optionalStringParam,
  is_available: optionalBooleanParam,
  is_bidder: optionalBooleanParam,
  is_favorite: optionalBooleanParam,
  current_price_from: optionalNumberParam,
  current_price_to: optionalNumberParam,
})

export type AuctionSearchParams = z.infer<typeof auctionSearchParamsSchema>

export function parseAuctionSearchParams(searchParams: URLSearchParams): AuctionSearchParams {
  return auctionSearchParamsSchema.parse(Object.fromEntries(searchParams))
}

export function serializeAuctionSearchParams(filters: AuctionSearchParams): Record<string, string> {
  const params: Record<string, string> = {}

  if (filters.page !== DEFAULT_PAGE) {
    params.page = String(filters.page)
  }
  if (filters.per_page !== DEFAULT_PER_PAGE) {
    params.per_page = String(filters.per_page)
  }
  if (filters.cargo_num) {
    params.cargo_num = filters.cargo_num
  }
  if (filters.status.length > 0) {
    params.status = filters.status.join(',')
  }
  if (filters.statuses.length > 0) {
    params.statuses = filters.statuses.join(',')
  }
  if (filters.auc_type.length > 0) {
    params.auc_type = filters.auc_type.join(',')
  }
  if (filters.load_city) {
    params.load_city = filters.load_city
  }
  if (filters.unload_city) {
    params.unload_city = filters.unload_city
  }
  if (filters.load_date_from) {
    params.load_date_from = filters.load_date_from
  }
  if (filters.load_date_to) {
    params.load_date_to = filters.load_date_to
  }
  if (filters.is_available) {
    params.is_available = 'true'
  }
  if (filters.is_bidder) {
    params.is_bidder = 'true'
  }
  if (filters.is_favorite) {
    params.is_favorite = 'true'
  }
  if (filters.current_price_from != null) {
    params.current_price_from = String(filters.current_price_from)
  }
  if (filters.current_price_to != null) {
    params.current_price_to = String(filters.current_price_to)
  }

  return params
}
