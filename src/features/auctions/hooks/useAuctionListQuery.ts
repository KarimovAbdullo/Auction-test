import { useQuery } from '@tanstack/react-query'
import { listAuctions } from '../api'
import type { AuctionListRequest } from '../types'

export const auctionKeys = {
  all: ['auctions'] as const,
  lists: () => [...auctionKeys.all, 'list'] as const,
  list: (request?: AuctionListRequest) => [...auctionKeys.lists(), request ?? {}] as const,
  details: () => [...auctionKeys.all, 'detail'] as const,
  detail: (auctionUuid: string) => [...auctionKeys.details(), auctionUuid] as const,
}

export function useAuctionListQuery(request?: AuctionListRequest) {
  return useQuery({
    queryKey: auctionKeys.list(request),
    queryFn: () => listAuctions(request),
  })
}
