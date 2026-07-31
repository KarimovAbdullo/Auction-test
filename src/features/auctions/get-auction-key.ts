import type { AuctionListItem } from './types'

export function getAuctionKey(auction: AuctionListItem): string {
  const { main } = auction

  if (main?.order_uid) {
    return main.order_uid
  }
  if (main?.id != null) {
    return `id-${main.id}`
  }
  if (main?.cargo_num) {
    return `cargo-${main.cargo_num}`
  }
  return 'unknown-auction'
}
