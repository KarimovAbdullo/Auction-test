import { Link } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge.component'
import { formatNumber, useI18n } from '../../../i18n'
import { getAucTypeLabel, getAuctionStatusLabel, getAuctionStatusVariant, getTradingStatusLabel, getTradingStatusVariant } from '../status-badge'
import type { AuctionListItem } from '../types'
import styles from './AuctionCard.module.css'

export interface AuctionCardProps {
  auction: AuctionListItem
}

const PARTICIPATION_STATUSES = new Set(['Leading', 'Losing', 'Winner', 'Confirmed'])

export function AuctionCard({ auction }: AuctionCardProps) {
  const { t, language } = useI18n()
  const { main, route, trading } = auction
  const currentPrice = trading?.price?.current
  const tradingStatus = trading?.status_mobile
  const showTradingStatus = tradingStatus != null && PARTICIPATION_STATUSES.has(tradingStatus)

  const content = (
    <>
      <header className={styles.header}>
        <span className={styles.cargoNum}>{main?.cargo_num ?? t('card.unknownRequest')}</span>
        <Badge variant="neutral">{getAucTypeLabel(language, main?.auc_type)}</Badge>
      </header>

      <div className={styles.badgeRow}>
        <Badge variant={getAuctionStatusVariant(trading?.status)}>{getAuctionStatusLabel(language, trading?.status)}</Badge>
        {showTradingStatus ? (
          <Badge variant={getTradingStatusVariant(tradingStatus)}>{getTradingStatusLabel(language, tradingStatus)}</Badge>
        ) : null}
        {trading?.is_available ? <Badge variant="info">{t('card.available')}</Badge> : null}
      </div>

      <p className={styles.route}>
        <span>{route?.load?.city ?? '—'}</span>
        <span className={styles.routeArrow} aria-hidden="true">
          →
        </span>
        <span>{route?.unload?.city ?? '—'}</span>
      </p>

      <div className={styles.footer}>
        <div>
          <span className={styles.priceLabel}>{t('card.currentPrice')}</span>
          <span className={styles.price}>{currentPrice != null ? formatNumber(currentPrice, language) : '—'}</span>
        </div>
        {trading?.your?.bet ? <Badge variant="primary">{t('card.yourBidPlaced')}</Badge> : null}
      </div>
    </>
  )

  if (!main?.order_uid) {
    return <article className={styles.card}>{content}</article>
  }

  return (
    <Link to={`/auctions/${main.order_uid}`} className={styles.card}>
      {content}
    </Link>
  )
}
