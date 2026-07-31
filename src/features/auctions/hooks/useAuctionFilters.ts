import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  parseAuctionSearchParams,
  serializeAuctionSearchParams,
  type AuctionSearchParams,
} from '../search-params.schema'

export type AuctionFilterInput = Omit<AuctionSearchParams, 'page' | 'per_page'>

export function useAuctionFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => parseAuctionSearchParams(searchParams), [searchParams])

  const applyFilters = useCallback(
    (next: AuctionFilterInput) => {
      setSearchParams(
        serializeAuctionSearchParams({ ...next, page: 1, per_page: filters.per_page }),
      )
    },
    [setSearchParams, filters.per_page],
  )

  const clearFilters = useCallback(() => {
    setSearchParams({})
  }, [setSearchParams])

  const setPage = useCallback(
    (page: number) => {
      setSearchParams(serializeAuctionSearchParams({ ...filters, page }))
    },
    [setSearchParams, filters],
  )

  return { filters, applyFilters, clearFilters, setPage }
}
