import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setBet } from '../api'
import type { SetBetRequest } from '../types'
import { auctionKeys } from '../../auctions/hooks/useAuctionListQuery'
import { betKeys } from './useBetsQuery'

export function useSetBetMutation(auctionUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: SetBetRequest) => setBet(auctionUuid, request),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: auctionKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: auctionKeys.detail(auctionUuid) }),
        queryClient.invalidateQueries({ queryKey: betKeys.byAuction(auctionUuid) }),
      ])
    },
  })
}
