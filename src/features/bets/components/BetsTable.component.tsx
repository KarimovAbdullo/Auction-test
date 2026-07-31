import { useI18n } from '../../../i18n'
import type { BetItem } from '../types'
import { BetRow } from './BetRow.component'
import styles from './BetsTable.module.css'

export interface BetsTableProps {
  bets: BetItem[]
  hidePlaces: boolean
}

function getBetKey(bet: BetItem, index: number): string {
  if (bet.id != null) {
    return String(bet.id)
  }
  if (bet.subscriber_id != null && bet.created_at) {
    return `${bet.subscriber_id}-${bet.created_at}`
  }
  return `bet-${index}`
}

export function BetsTable({ bets, hidePlaces }: BetsTableProps) {
  const { t } = useI18n()

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <caption>{t('bets.caption')}</caption>
        <thead>
          <tr>
            {!hidePlaces ? <th scope="col">{t('bets.place')}</th> : null}
            <th scope="col">{t('bets.carrier')}</th>
            <th scope="col">{t('bets.priceWithVat')}</th>
            <th scope="col">{t('bets.priceNoVat')}</th>
            <th scope="col">{t('bets.status')}</th>
          </tr>
        </thead>
        <tbody>
          {bets.map((bet, index) => (
            <BetRow key={getBetKey(bet, index)} bet={bet} hidePlaces={hidePlaces} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
