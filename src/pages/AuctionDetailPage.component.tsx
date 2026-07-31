import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../api/api-error'
import { Badge } from '../components/ui/Badge.component'
import { Breadcrumb } from '../components/ui/Breadcrumb.component'
import buttonStyles from '../components/ui/Button.module.css'
import { Card } from '../components/ui/Card.component'
import { EmptyState } from '../components/EmptyState.component'
import { ErrorState } from '../components/ErrorState.component'
import { Skeleton } from '../components/Skeleton.component'
import { useAuctionDetailQuery } from '../features/auctions/hooks/useAuctionDetailQuery'
import {
  getAucTypeLabel,
  getAuctionStatusLabel,
  getAuctionStatusVariant,
  getOperationTypeLabel,
} from '../features/auctions/status-badge'
import type { RoutePoint } from '../features/auctions/types'
import { formatNumber, useI18n } from '../i18n'
import styles from './AuctionDetailPage.module.css'

function getRoutePointKey(point: RoutePoint): string {
  if (point.row_num != null) {
    return `point-${point.row_num}`
  }
  const city = point.location?.city_gc_id ?? point.location?.city_name ?? 'unknown-city'
  const timestamp = point.start_date ?? point.end_date ?? 'unknown-time'
  return `${point.op_type ?? 'point'}-${city}-${timestamp}`
}

export function AuctionDetailPage() {
  const { auctionUuid } = useParams()
  const { data, isPending, isError, error } = useAuctionDetailQuery(auctionUuid)
  const { t, language } = useI18n()

  if (!auctionUuid) {
    return <EmptyState message={t('detail.notFound')} />
  }

  if (isPending) {
    return (
      <div className={styles.skeletonStack}>
        <Skeleton className={styles.skeletonBlock} />
        <Skeleton className={styles.skeletonBlock} />
        <Skeleton className={styles.skeletonBlock} />
      </div>
    )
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

  const { main, organizer, contacts, cargo, trading, payment, routes } = data

  const canSetBet = trading.can_set_bet ?? false
  const hideBetsHistory = data.hide_bets_history ?? trading.hide_bets_history ?? false
  const hidePlaces = trading.hide_places ?? false
  const noViewCargoPrice = trading.no_view_cargo_price ?? false
  const hideAddressAndContacts = trading.hide_points_address_and_contacts ?? false

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[
          { label: t('navigation.auctions'), to: '/auctions' },
          { label: t('detail.auctionHash', { number: main.cargo_num ?? '' }) },
        ]}
      />

      <div className={styles.header}>
        <div className={styles.headerMain}>
          <div className={styles.headerTitleRow}>
            <h1>{main.cargo_num ?? t('detail.untitledAuction')}</h1>
            <Badge variant="neutral">{getAucTypeLabel(language, main.auc_type)}</Badge>
            <Badge variant={getAuctionStatusVariant(trading.status)}>{getAuctionStatusLabel(language, trading.status)}</Badge>
          </div>
          <div className={styles.headerPrice}>
            <span className={styles.priceLabel}>{t('card.currentPrice')}</span>
            <span className={styles.priceValue}>
              {trading.price?.current != null ? formatNumber(trading.price.current, language) : '—'}
            </span>
          </div>
        </div>

        <div className={styles.headerActions}>
          <Link className={`${buttonStyles.button} ${buttonStyles.secondary}`} to={`/auctions/${auctionUuid}/bets`}>
            {t('detail.viewBets')}
          </Link>
          {canSetBet ? (
            <Link className={`${buttonStyles.button} ${buttonStyles.primary}`} to={`/auctions/${auctionUuid}/bid`}>
              {t('detail.placeABid')}
            </Link>
          ) : null}
        </div>
      </div>

      <div className={styles.sectionGrid}>
        <Card title={t('detail.organizer')}>
          <p className={styles.textRow}>{organizer.organization_name ?? '—'}</p>

          {hideAddressAndContacts ? (
            <p className={styles.mutedText}>{t('detail.contactsHidden')}</p>
          ) : contacts.length > 0 ? (
            <ul className={styles.list}>
              {contacts.map((contact, index) => (
                <li key={contact.uid ?? index}>
                  {contact.name ?? '—'}
                  {contact.phone ? ` · ${contact.phone}` : ''}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.mutedText}>{t('detail.noContacts')}</p>
          )}
        </Card>

        <Card title={t('detail.route')}>
          <ul className={styles.list}>
            {routes.map((point) => (
              <li key={getRoutePointKey(point)} className={styles.routePoint}>
                <Badge variant={point.op_type === 'Loading' ? 'success' : 'info'}>
                  {getOperationTypeLabel(language, point.op_type)}
                </Badge>
                <span>
                  {point.location?.city_name ?? '—'}
                  {!hideAddressAndContacts && point.location?.loading_address
                    ? `, ${point.location.loading_address}`
                    : ''}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={t('detail.cargo')}>
          <p className={styles.textRow}>{cargo.body_type ?? '—'}</p>
          {!noViewCargoPrice ? (
            <p className={styles.mutedText}>{t('detail.cargoPriceLabel', { price: cargo.price ?? '—' })}</p>
          ) : null}
        </Card>

        <Card title={t('detail.payment')}>
          <p className={styles.textRow}>{payment.form ?? '—'}</p>
        </Card>

        <Card title={t('detail.trading')}>
          <dl className={styles.definitionList}>
            <div>
              <dt>{t('detail.tradingCurrent')}</dt>
              <dd>{trading.price?.current != null ? formatNumber(trading.price.current, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('detail.tradingAvailable')}</dt>
              <dd>{trading.price?.available != null ? formatNumber(trading.price.available, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('detail.tradingMin')}</dt>
              <dd>{trading.price?.min != null ? formatNumber(trading.price.min, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('detail.tradingMax')}</dt>
              <dd>{trading.price?.max != null ? formatNumber(trading.price.max, language) : '—'}</dd>
            </div>
            <div>
              <dt>{t('detail.tradingStep')}</dt>
              <dd>{trading.price?.step != null ? formatNumber(trading.price.step, language) : '—'}</dd>
            </div>
          </dl>
        </Card>

        <Card title={t('detail.bidding')}>
          <p className={styles.textRow}>{canSetBet ? t('detail.canBid') : t('detail.cannotBid')}</p>
          <p className={styles.mutedText}>{hideBetsHistory ? t('detail.betsHidden') : t('detail.betsVisible')}</p>
          {!hideBetsHistory && hidePlaces ? <p className={styles.mutedText}>{t('detail.placesHidden')}</p> : null}
        </Card>
      </div>
    </div>
  )
}
