import Lottie from 'lottie-react'
import { Link } from 'react-router-dom'
import warehouseAnimation from '../assets/animations/Warehouse.json'
import { Badge } from '../components/ui/Badge.component'
import { Card } from '../components/ui/Card.component'
import { EmptyState } from '../components/EmptyState.component'
import { ErrorState } from '../components/ErrorState.component'
import { Skeleton } from '../components/Skeleton.component'
import { AuctionCard } from '../features/auctions/components/AuctionCard.component'
import { getAuctionKey } from '../features/auctions/get-auction-key'
import { useAuctionListQuery } from '../features/auctions/hooks/useAuctionListQuery'
import { getAuctionStatusLabel, getAuctionStatusVariant } from '../features/auctions/status-badge'
import type { AuctionListItem } from '../features/auctions/types'
import { AuctionsIcon, BidsIcon, FavoritesIcon, TrophyIcon, TruckIcon } from '../components/ui/icons'
import { formatNumber, useI18n, type TranslationKey } from '../i18n'
import styles from './DashboardPage.module.css'

const SNAPSHOT_REQUEST = { page: 1, per_page: 100 }
const RECENT_LIMIT = 5
const ACTIVE_LIMIT = 4

function getGreetingKey(): TranslationKey {
  const hour = new Date().getHours()
  if (hour < 12) return 'dashboard.greetingMorning'
  if (hour < 18) return 'dashboard.greetingAfternoon'
  return 'dashboard.greetingEvening'
}

function sortByCreatedAtDesc(auctions: AuctionListItem[]): AuctionListItem[] {
  return [...auctions].sort((a, b) => (b.main?.created_at ?? '').localeCompare(a.main?.created_at ?? ''))
}

export function DashboardPage() {
  const { data, isPending, isError, error } = useAuctionListQuery(SNAPSHOT_REQUEST)
  const { t } = useI18n()

  return (
    <div className={styles.page}>
      <div className={styles.welcomeRow}>
        <div className={styles.welcome}>
          <h1 className={styles.greeting}>{t(getGreetingKey())}</h1>
          <p className={styles.subtitle}>{t('dashboard.subtitle')}</p>
        </div>
        <div className={styles.welcomeAnimation} aria-hidden="true">
          <Lottie animationData={warehouseAnimation} loop autoplay style={{ width: '100%', height: '100%' }} />
        </div>
      </div>

      {isPending ? (
        <>
          <div className={styles.kpiGrid}>
            <Skeleton className={styles.kpiSkeleton} />
            <Skeleton className={styles.kpiSkeleton} />
            <Skeleton className={styles.kpiSkeleton} />
            <Skeleton className={styles.kpiSkeleton} />
          </div>
          <div className={styles.sectionGrid}>
            <Skeleton className={styles.sectionSkeleton} />
            <Skeleton className={styles.sectionSkeleton} />
          </div>
        </>
      ) : isError ? (
        <ErrorState message={error?.message ?? t('auctionList.failedToLoad')} />
      ) : (
        <DashboardContent auctions={data?.data ?? []} />
      )}
    </div>
  )
}

function DashboardContent({ auctions }: { auctions: AuctionListItem[] }) {
  const { t, language } = useI18n()
  const activeAuctions = auctions.filter((auction) => auction.trading?.status === 'Auction')
  const availableAuctions = auctions.filter((auction) => auction.trading?.is_available === true)
  const myBids = auctions.filter((auction) => auction.trading?.your?.bet === true)
  const wonAuctions = auctions.filter((auction) => auction.trading?.status_mobile === 'Winner')
  const recentAuctions = sortByCreatedAtDesc(auctions).slice(0, RECENT_LIMIT)

  return (
    <>
      <div className={styles.kpiGrid}>
        <KpiCard label={t('dashboard.activeAuctions')} value={activeAuctions.length} Icon={AuctionsIcon} />
        <KpiCard label={t('dashboard.availableAuctions')} value={availableAuctions.length} Icon={TruckIcon} />
        <KpiCard label={t('dashboard.myBids')} value={myBids.length} Icon={BidsIcon} />
        <KpiCard label={t('dashboard.wonAuctions')} value={wonAuctions.length} Icon={TrophyIcon} />
      </div>

      <div className={styles.sectionGrid}>
        <Card title={t('dashboard.recentAuctions')}>
          {recentAuctions.length === 0 ? (
            <EmptyState message={t('auctionList.emptyDefault')} />
          ) : (
            <div className={styles.recentTableWrapper}>
              <table className={styles.recentTable}>
                <thead>
                  <tr>
                    <th scope="col">{t('dashboard.tableCargoNumber')}</th>
                    <th scope="col">{t('dashboard.tableRoute')}</th>
                    <th scope="col">{t('dashboard.tablePrice')}</th>
                    <th scope="col">{t('dashboard.tableStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAuctions.map((auction) => (
                    <tr key={getAuctionKey(auction)}>
                      <td>
                        <Link className={styles.recentLink} to={`/auctions/${auction.main?.order_uid ?? ''}`}>
                          {auction.main?.cargo_num ?? '—'}
                        </Link>
                      </td>
                      <td>
                        {auction.route?.load?.city ?? '—'} → {auction.route?.unload?.city ?? '—'}
                      </td>
                      <td>
                        {auction.trading?.price?.current != null
                          ? formatNumber(auction.trading.price.current, language)
                          : '—'}
                      </td>
                      <td>
                        <Badge variant={getAuctionStatusVariant(auction.trading?.status)}>
                          {getAuctionStatusLabel(language, auction.trading?.status)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title={t('dashboard.quickActions')}>
          <div className={styles.quickActions}>
            <Link className={styles.quickAction} to="/auctions">
              <span className={styles.quickActionIcon}>
                <AuctionsIcon />
              </span>
              {t('dashboard.browseAuctions')}
            </Link>
            <Link className={styles.quickAction} to="/auctions?is_bidder=true">
              <span className={styles.quickActionIcon}>
                <BidsIcon />
              </span>
              {t('dashboard.myBids')}
            </Link>
            <Link className={styles.quickAction} to="/auctions?is_favorite=true">
              <span className={styles.quickActionIcon}>
                <FavoritesIcon />
              </span>
              {t('dashboard.favorites')}
            </Link>
          </div>
        </Card>
      </div>

      <Card title={t('dashboard.activeAuctions')}>
        {activeAuctions.length === 0 ? (
          <EmptyState message={t('dashboard.noActiveAuctions')} />
        ) : (
          <div className={styles.activeGrid}>
            {activeAuctions.slice(0, ACTIVE_LIMIT).map((auction) => (
              <AuctionCard key={getAuctionKey(auction)} auction={auction} />
            ))}
          </div>
        )}
      </Card>
    </>
  )
}

function KpiCard({
  label,
  value,
  Icon,
}: {
  label: string
  value: number
  Icon: typeof AuctionsIcon
}) {
  return (
    <Card className={styles.kpiCard}>
      <span className={styles.kpiIcon}>
        <Icon />
      </span>
      <span>
        <span className={styles.kpiValue}>{value}</span>
        <br />
        <span className={styles.kpiLabel}>{label}</span>
      </span>
    </Card>
  )
}
