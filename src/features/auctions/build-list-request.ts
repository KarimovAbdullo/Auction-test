import type { AuctionSearchParams } from './search-params.schema'
import type { AuctionListRequest } from './types'

export function buildAuctionListRequest(filters: AuctionSearchParams): AuctionListRequest {
  const request: AuctionListRequest = {
    page: filters.page,
    per_page: filters.per_page,
  }

  if (filters.cargo_num) {
    request.cargo_num = filters.cargo_num
  }
  if (filters.status.length > 0) {
    request.status = filters.status
  }
  if (filters.statuses.length > 0) {
    request.statuses = filters.statuses
  }
  if (filters.auc_type.length > 0) {
    request.auc_type = filters.auc_type
  }
  if (filters.load_city) {
    request.load_city = filters.load_city
  }
  if (filters.unload_city) {
    request.unload_city = filters.unload_city
  }
  if (filters.load_date_from) {
    request.load_date_from = filters.load_date_from
  }
  if (filters.load_date_to) {
    request.load_date_to = filters.load_date_to
  }
  if (filters.is_available != null) {
    request.is_available = filters.is_available
  }
  if (filters.is_bidder != null) {
    request.is_bidder = filters.is_bidder
  }
  if (filters.is_favorite != null) {
    request.is_favorite = filters.is_favorite
  }
  if (filters.current_price_from != null) {
    request.current_price_from = filters.current_price_from
  }
  if (filters.current_price_to != null) {
    request.current_price_to = filters.current_price_to
  }

  return request
}
