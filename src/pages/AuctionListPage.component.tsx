import { useMemo, type ReactNode } from 'react'
import { Button } from '../components/ui/Button.component'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/ui/icons'
import { EmptyState } from '../components/EmptyState.component'
import { ErrorState } from '../components/ErrorState.component'
import { Skeleton } from '../components/Skeleton.component'
import { AuctionCard } from '../features/auctions/components/AuctionCard.component'
import { AuctionListFilters } from '../features/auctions/components/AuctionListFilters.component'
import { buildAuctionListRequest } from '../features/auctions/build-list-request'
import { getAuctionKey } from '../features/auctions/get-auction-key'
import { useAuctionFilters } from '../features/auctions/hooks/useAuctionFilters'
import { useAuctionListQuery } from '../features/auctions/hooks/useAuctionListQuery'
import type { AuctionSearchParams } from '../features/auctions/search-params.schema'
import { useI18n } from '../i18n'
import styles from './AuctionListPage.module.css'

const SKELETON_KEYS = ['skeleton-1', 'skeleton-2', 'skeleton-3', 'skeleton-4', 'skeleton-5', 'skeleton-6'] as const

function hasActiveFilters(filters: AuctionSearchParams): boolean {
  return Boolean(
    filters.cargo_num ||
      filters.load_city ||
      filters.unload_city ||
      filters.load_date_from ||
      filters.load_date_to ||
      filters.is_available ||
      filters.is_bidder ||
      filters.is_favorite ||
      filters.current_price_from != null ||
      filters.current_price_to != null ||
      filters.status.length > 0 ||
      filters.statuses.length > 0 ||
      filters.auc_type.length > 0,
  )
}

export function AuctionListPage() {
  const { filters, applyFilters, clearFilters, setPage } = useAuctionFilters()
  const request = useMemo(() => buildAuctionListRequest(filters), [filters])
  const { data, isPending, isError, error } = useAuctionListQuery(request)
  const { t } = useI18n()

  const auctions = data?.data ?? []
  const meta = data?.meta

  let content: ReactNode

  if (isPending) {
    content = (
      <ul className={styles.grid}>
        {SKELETON_KEYS.map((key) => (
          <li key={key}>
            <Skeleton className={styles.skeletonCard} />
          </li>
        ))}
      </ul>
    )
  } else if (isError) {
    content = <ErrorState message={error?.message ?? t('auctionList.failedToLoad')} />
  } else if (auctions.length === 0) {
    content = (
      <EmptyState message={hasActiveFilters(filters) ? t('auctionList.emptyFiltered') : t('auctionList.emptyDefault')} />
    )
  } else {
    const lastPage = meta?.last_page ?? 1
    content = (
      <>
        <ul className={styles.grid}>
          {auctions.map((auction) => (
            <li key={getAuctionKey(auction)}>
              <AuctionCard auction={auction} />
            </li>
          ))}
        </ul>

        {lastPage > 1 ? (
          <div className={styles.pagination}>
            <Button
              variant="secondary"
              disabled={filters.page <= 1}
              onClick={() => setPage(filters.page - 1)}
              aria-label={t('auctionList.previousPageAriaLabel')}
            >
              <ChevronLeftIcon />
              {t('auctionList.previous')}
            </Button>
            <span className={styles.pageIndicator}>
              {t('auctionList.pageOf', { current: meta?.current_page ?? filters.page, total: lastPage })}
            </span>
            <Button
              variant="secondary"
              disabled={filters.page >= lastPage}
              onClick={() => setPage(filters.page + 1)}
              aria-label={t('auctionList.nextPageAriaLabel')}
            >
              {t('auctionList.next')}
              <ChevronRightIcon />
            </Button>
          </div>
        ) : null}
      </>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>{t('auctionList.title')}</h1>
        <p className={styles.pageSubtitle}>{t('auctionList.subtitle')}</p>
      </div>
      <AuctionListFilters filters={filters} onApply={applyFilters} onClear={clearFilters} />
      {content}
    </div>
  )
}
