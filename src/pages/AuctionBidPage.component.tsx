import { useParams } from 'react-router-dom'
import { ApiError } from '../api/api-error'
import { Breadcrumb } from '../components/ui/Breadcrumb.component'
import { Card } from '../components/ui/Card.component'
import { EmptyState } from '../components/EmptyState.component'
import { ErrorState } from '../components/ErrorState.component'
import { Skeleton } from '../components/Skeleton.component'
import { useAuctionDetailQuery } from '../features/auctions/hooks/useAuctionDetailQuery'
import { PlaceBetForm } from '../features/bets/components/PlaceBetForm.component'
import { formatNumber, useI18n } from '../i18n'
import styles from './AuctionBidPage.module.css'

export function AuctionBidPage() {
  const { auctionUuid } = useParams()
  const { data, isPending, isError, error } = useAuctionDetailQuery(auctionUuid)
  const { t, language } = useI18n()

  if (!auctionUuid) {
    return <EmptyState message={t('detail.notFound')} />
  }

  if (isPending) {
    return <Skeleton className={styles.skeleton} />
  }

  if (isError) {
    if (error instanceof ApiError && error.status === 404) {
      return <EmptyState message={t('detail.notFound')} />
    }
    return <ErrorState message={error?.message ?? t('detail.failedToLoad')} />
  }

  if (!data) {
    return <EmptyState message={t('detail.notFound')} />
  }

  const price = data.trading.price

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[
          { label: t('navigation.auctions'), to: '/auctions' },
          { label: t('detail.auctionHash', { number: data.main.cargo_num ?? '' }), to: `/auctions/${auctionUuid}` },
          { label: t('detail.placeABid') },
        ]}
      />

      <div className={styles.pageHeader}>
        <h1>{t('bidding.pageTitle')}</h1>
        <p className={styles.pageSubtitle}>{t('bidding.cargoHash', { number: data.main.cargo_num ?? '—' })}</p>
      </div>

      <div className={styles.layout}>
        <Card title={t('bidding.bidParameters')}>
          <dl className={styles.summaryList}>
            <div>
              <dt>{t('card.currentPrice')}</dt>
              <dd>{price?.current != null ? formatNumber(price.current, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('bidding.minimum')}</dt>
              <dd>{price?.min != null ? formatNumber(price.min, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('bidding.maximum')}</dt>
              <dd>{price?.max != null ? formatNumber(price.max, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('bidding.step')}</dt>
              <dd>{price?.step != null ? formatNumber(price.step, language) : '—'}</dd>
            </div>
          </dl>
        </Card>

        <Card title={t('bidding.yourBid')}>
          <PlaceBetForm
            auctionUuid={auctionUuid}
            canSetBet={data.trading.can_set_bet ?? false}
            min={data.trading.price?.min}
            max={data.trading.price?.max}
            step={data.trading.price?.step}
          />
        </Card>
      </div>
    </div>
  )
}
