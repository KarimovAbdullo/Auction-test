import { httpClient } from '../../api/axios-client'
import type { AuctionListRequest, AuctionListResponseBase, AuctionShowResponse } from './types'

export async function listAuctions(request?: AuctionListRequest): Promise<AuctionListResponseBase> {
  const response = await httpClient.post<AuctionListResponseBase>('auctions/list', request)
  return response.data
}

export async function getAuction(auctionUuid: string): Promise<AuctionShowResponse> {
  const response = await httpClient.get<AuctionShowResponse>(`auctions/${encodeURIComponent(auctionUuid)}`)
  return response.data
}
