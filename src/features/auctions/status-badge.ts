import type { BadgeVariant } from '../../components/ui/Badge.component'
import { translations } from '../../i18n/translations'
import type { Language } from '../../i18n/types'
import type { AuctionListTradingStatus, AuctionStatus, TradingStatus } from './types'

export function getAuctionStatusVariant(status: AuctionStatus | undefined): BadgeVariant {
  switch (status) {
    case 'Auction':
    case 'InProgress':
      return 'success'
    case 'Finished':
      return 'info'
    case 'Stopped':
    case 'Canceled':
      return 'danger'
    case 'Planning':
    case 'DeterminateWinner':
    case 'WaitDeal':
      return 'warning'
    default:
      return 'neutral'
  }
}

export function getTradingStatusVariant(status: TradingStatus | AuctionListTradingStatus | undefined): BadgeVariant {
  switch (status) {
    case 'Leading':
    case 'Winner':
    case 'Confirmed':
    case 'Accepted':
      return 'success'
    case 'Losing':
      return 'warning'
    case 'OnPending':
    case 'ChoosingWinner':
      return 'info'
    default:
      return 'neutral'
  }
}

function lookupLabel(dict: Record<string, string>, value: string | undefined): string {
  if (value && value in dict) {
    return dict[value]
  }
  return dict.Unknown
}

export function getAucTypeLabel(language: Language, value: string | undefined): string {
  return lookupLabel(translations[language].enums.aucType, value)
}

export function getAuctionStatusLabel(language: Language, value: string | undefined): string {
  return lookupLabel(translations[language].enums.auctionStatus, value)
}

export function getTradingStatusLabel(language: Language, value: string | undefined): string {
  return lookupLabel(translations[language].enums.tradingStatus, value)
}

export function getOperationTypeLabel(language: Language, value: string | undefined): string {
  return lookupLabel(translations[language].enums.operationType, value)
}
