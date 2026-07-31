import { useQuery } from '@tanstack/react-query'
import type { ApiError } from '../../../api/api-error'
import { listBets } from '../api'
import type { ListBetsParams } from '../api'
import type { BetListResponse } from '../types'

export const betKeys = {
  all: ['bets'] as const,
  lists: () => [...betKeys.all, 'list'] as const,
  byAuction: (auctionUuid: string) => [...betKeys.lists(), auctionUuid] as const,
  list: (auctionUuid: string, params?: ListBetsParams) => [...betKeys.byAuction(auctionUuid), params ?? {}] as const,
}

async function fetchBets(auctionUuid: string | undefined, params?: ListBetsParams): Promise<BetListResponse> {
  if (!auctionUuid) {
    throw new Error('auctionUuid is required to fetch bets.')
  }
  return listBets(auctionUuid, params)
}

export function useBetsQuery(auctionUuid: string | undefined, params?: ListBetsParams) {
  return useQuery<BetListResponse, ApiError>({
    queryKey: betKeys.list(auctionUuid ?? '', params),
    queryFn: () => fetchBets(auctionUuid, params),
    enabled: Boolean(auctionUuid),
  })
}
