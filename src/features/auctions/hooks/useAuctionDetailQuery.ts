import { useQuery } from '@tanstack/react-query'
import type { ApiError } from '../../../api/api-error'
import { getAuction } from '../api'
import type { AuctionShowResponse } from '../types'
import { auctionKeys } from './useAuctionListQuery'

async function fetchAuctionDetail(auctionUuid: string | undefined): Promise<AuctionShowResponse> {
  if (!auctionUuid) {
    throw new Error('auctionUuid is required to fetch an auction.')
  }
  return getAuction(auctionUuid)
}

export function useAuctionDetailQuery(auctionUuid: string | undefined) {
  return useQuery<AuctionShowResponse, ApiError>({
    queryKey: auctionKeys.detail(auctionUuid ?? ''),
    queryFn: () => fetchAuctionDetail(auctionUuid),
    enabled: Boolean(auctionUuid),
  })
}
