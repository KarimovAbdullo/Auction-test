import { Badge, type BadgeVariant } from '../../../components/ui/Badge.component'
import { formatNumber, useI18n, type TranslationKey } from '../../../i18n'
import type { BetItem } from '../types'

export interface BetRowProps {
  bet: BetItem
  hidePlaces: boolean
}

function getBetStatus(
  bet: BetItem,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
): { label: string; variant: BadgeVariant } {
  if (bet.is_rejected) {
    return {
      label: bet.cancel_reason ? t('bets.statusCancelledWithReason', { reason: bet.cancel_reason }) : t('bets.statusCancelled'),
      variant: 'danger',
    }
  }
  if (bet.is_win) {
    return { label: t('bets.statusWinner'), variant: 'success' }
  }
  return { label: t('bets.statusActive'), variant: 'neutral' }
}

export function BetRow({ bet, hidePlaces }: BetRowProps) {
  const { t, language } = useI18n()
  const status = getBetStatus(bet, t)

  return (
    <tr>
      {!hidePlaces ? <td>{bet.place ?? '—'}</td> : null}
      <td>{bet.organization_name ?? '—'}</td>
      <td>{bet.price_with_vat != null ? formatNumber(bet.price_with_vat, language) : '—'}</td>
      <td>{bet.price_no_vat != null ? formatNumber(bet.price_no_vat, language) : '—'}</td>
      <td>
        <Badge variant={status.variant}>{status.label}</Badge>
      </td>
    </tr>
  )
}
