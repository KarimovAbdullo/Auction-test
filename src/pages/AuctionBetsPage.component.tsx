import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumb } from '../components/ui/Breadcrumb.component'
import { Card } from '../components/ui/Card.component'
import { EmptyState } from '../components/EmptyState.component'
import { ErrorState } from '../components/ErrorState.component'
import { Skeleton } from '../components/Skeleton.component'
import { useAuctionDetailQuery } from '../features/auctions/hooks/useAuctionDetailQuery'
import { BetsTable } from '../features/bets/components/BetsTable.component'
import { useBetsQuery } from '../features/bets/hooks/useBetsQuery'
import { useI18n } from '../i18n'
import styles from './AuctionBetsPage.module.css'

export function AuctionBetsPage() {
  const { auctionUuid } = useParams()
  const betsQuery = useBetsQuery(auctionUuid)
  const detailQuery = useAuctionDetailQuery(auctionUuid)
  const { t } = useI18n()

  if (!auctionUuid) {
    return <EmptyState message={t('detail.notFound')} />
  }

  const cargoNum = detailQuery.data?.main.cargo_num ?? ''
  const breadcrumbItems = [
    { label: t('navigation.auctions'), to: '/auctions' },
    { label: t('detail.auctionHash', { number: cargoNum }), to: `/auctions/${auctionUuid}` },
    { label: t('bets.title') },
  ]

  let content: ReactNode

  if (betsQuery.isPending || detailQuery.isPending) {
    content = <Skeleton className={styles.skeleton} />
  } else if (betsQuery.isError) {
    content = <ErrorState message={betsQuery.error?.message ?? t('bets.failedToLoad')} />
  } else if (detailQuery.isError) {
    content = <ErrorState message={detailQuery.error?.message ?? t('detail.failedToLoad')} />
  } else {
    const bets = betsQuery.data?.bets ?? []

    if (bets.length === 0) {
      content = <EmptyState message={t('bets.empty')} />
    } else if (!detailQuery.data) {
      content = <ErrorState message={t('detail.failedToLoad')} />
    } else {
      const hidePlaces = detailQuery.data.trading.hide_places ?? true
      content = (
        <Card>
          <BetsTable bets={bets} hidePlaces={hidePlaces} />
        </Card>
      )
    }
  }

  return (
    <div className={styles.page}>
      <Breadcrumb items={breadcrumbItems} />
      <h1>{t('bets.title')}</h1>
      {content}
    </div>
  )
}
