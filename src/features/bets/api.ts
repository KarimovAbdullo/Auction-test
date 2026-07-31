import { httpClient } from '../../api/axios-client'
import type { BetListResponse, SetBetRequest } from './types'

export interface ListBetsParams {
  all?: boolean | null
}

export async function listBets(auctionUuid: string, params?: ListBetsParams): Promise<BetListResponse> {
  const response = await httpClient.get<BetListResponse>(`auctions/${encodeURIComponent(auctionUuid)}/bets`, {
    params,
  })
  return response.data
}

export async function setBet(auctionUuid: string, request: SetBetRequest): Promise<void> {
  await httpClient.post(`auctions/${encodeURIComponent(auctionUuid)}/bets`, request)
}
