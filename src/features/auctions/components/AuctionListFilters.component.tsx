import type { FormEvent } from 'react'
import { Button } from '../../../components/ui/Button.component'
import { Checkbox } from '../../../components/ui/Checkbox.component'
import { Input } from '../../../components/ui/Input.component'
import { Select } from '../../../components/ui/Select.component'
import { MenuIcon } from '../../../components/ui/icons'
import { useI18n } from '../../../i18n'
import { CITY_DICTIONARY } from '../../../lib/city-dictionary'
import { useFilterDrawerStore } from '../hooks/useFilterDrawerStore'
import type { AuctionFilterInput } from '../hooks/useAuctionFilters'
import {
  AUC_TYPE_OPTIONS,
  AUCTION_STATUS_OPTIONS,
  TRADING_STATUS_OPTIONS,
  type AuctionSearchParams,
} from '../search-params.schema'
import { getAucTypeLabel, getAuctionStatusLabel, getTradingStatusLabel } from '../status-badge'
import styles from './AuctionListFilters.module.css'

export interface AuctionListFiltersProps {
  filters: AuctionSearchParams
  onApply: (filters: AuctionFilterInput) => void
  onClear: () => void
}

function readNumberList(formData: FormData, name: string): number[] {
  return formData
    .getAll(name)
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value))
}

function readStringOrUndefined(formData: FormData, name: string): string | undefined {
  const value = formData.get(name)
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function readNumberOrUndefined(formData: FormData, name: string): number | undefined {
  const value = readStringOrUndefined(formData, name)
  if (value == null) {
    return undefined
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function AuctionListFilters({ filters, onApply, onClear }: AuctionListFiltersProps) {
  const isOpen = useFilterDrawerStore((state) => state.isOpen)
  const toggle = useFilterDrawerStore((state) => state.toggle)
  const close = useFilterDrawerStore((state) => state.close)
  const { t, language } = useI18n()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    onApply({
      cargo_num: readStringOrUndefined(formData, 'cargo_num'),
      status: formData.getAll('status') as AuctionSearchParams['status'],
      statuses: readNumberList(formData, 'statuses'),
      auc_type: formData.getAll('auc_type') as AuctionSearchParams['auc_type'],
      load_city: readStringOrUndefined(formData, 'load_city'),
      unload_city: readStringOrUndefined(formData, 'unload_city'),
      load_date_from: readStringOrUndefined(formData, 'load_date_from'),
      load_date_to: readStringOrUndefined(formData, 'load_date_to'),
      is_available: formData.get('is_available') === 'on' ? true : undefined,
      is_bidder: formData.get('is_bidder') === 'on' ? true : undefined,
      is_favorite: formData.get('is_favorite') === 'on' ? true : undefined,
      current_price_from: readNumberOrUndefined(formData, 'current_price_from'),
      current_price_to: readNumberOrUndefined(formData, 'current_price_to'),
    })
    close()
  }

  function handleClear() {
    onClear()
    close()
  }

  return (
    <div className={styles.wrapper}>
      <Button type="button" variant="secondary" className={styles.toggleButton} onClick={toggle}>
        <MenuIcon />
        {t('filters.toggleButton')}
      </Button>

      <form
        key={JSON.stringify(filters)}
        onSubmit={handleSubmit}
        className={isOpen ? `${styles.panel} ${styles.open}` : styles.panel}
      >
        <div className={styles.rowThree}>
          <label className={styles.field}>
            {t('filters.cargoNumber')}
            <Input
              type="text"
              name="cargo_num"
              placeholder={t('filters.cargoNumberPlaceholder')}
              defaultValue={filters.cargo_num ?? ''}
            />
          </label>

          <label className={styles.field}>
            {t('filters.loadCity')}
            <Select name="load_city" defaultValue={filters.load_city ?? ''}>
              <option value="">{t('filters.anyCity')}</option>
              {CITY_DICTIONARY.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </Select>
          </label>

          <label className={styles.field}>
            {t('filters.unloadCity')}
            <Select name="unload_city" defaultValue={filters.unload_city ?? ''}>
              <option value="">{t('filters.anyCity')}</option>
              {CITY_DICTIONARY.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </Select>
          </label>
        </div>

        <div className={styles.rowTwo}>
          <div className={styles.field}>
            {t('filters.loadDate')}
            <div className={styles.rangeInputs}>
              <Input
                type="date"
                name="load_date_from"
                aria-label={t('filters.loadDateFromAriaLabel')}
                defaultValue={filters.load_date_from ?? ''}
              />
              <span className={styles.rangeSeparator}>–</span>
              <Input
                type="date"
                name="load_date_to"
                aria-label={t('filters.loadDateToAriaLabel')}
                defaultValue={filters.load_date_to ?? ''}
              />
            </div>
          </div>

          <div className={styles.field}>
            {t('filters.price')}
            <div className={styles.rangeInputs}>
              <Input
                type="number"
                name="current_price_from"
                placeholder={t('filters.priceFromPlaceholder')}
                aria-label={t('filters.priceFromAriaLabel')}
                defaultValue={filters.current_price_from ?? ''}
              />
              <span className={styles.rangeSeparator}>–</span>
              <Input
                type="number"
                name="current_price_to"
                placeholder={t('filters.priceToPlaceholder')}
                aria-label={t('filters.priceToAriaLabel')}
                defaultValue={filters.current_price_to ?? ''}
              />
            </div>
          </div>
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t('filters.auctionType')}</legend>
          <div className={styles.checkboxGroup}>
            {AUC_TYPE_OPTIONS.map((type) => (
              <Checkbox
                key={type}
                name="auc_type"
                value={type}
                label={getAucTypeLabel(language, type)}
                defaultChecked={filters.auc_type.includes(type)}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t('filters.tradingStatus')}</legend>
          <div className={styles.checkboxGroup}>
            {TRADING_STATUS_OPTIONS.map((status) => (
              <Checkbox
                key={status}
                name="status"
                value={status}
                label={getTradingStatusLabel(language, status)}
                defaultChecked={filters.status.includes(status)}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t('filters.auctionStatus')}</legend>
          <div className={styles.checkboxGroup}>
            {AUCTION_STATUS_OPTIONS.map((option) => (
              <Checkbox
                key={option.value}
                name="statuses"
                value={option.value}
                label={getAuctionStatusLabel(language, option.label)}
                defaultChecked={filters.statuses.includes(option.value)}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t('filters.availability')}</legend>
          <div className={styles.checkboxGroup}>
            <Checkbox name="is_available" label={t('filters.available')} defaultChecked={filters.is_available === true} />
            <Checkbox name="is_bidder" label={t('filters.imBidder')} defaultChecked={filters.is_bidder === true} />
            <Checkbox name="is_favorite" label={t('filters.favoritesOnly')} defaultChecked={filters.is_favorite === true} />
          </div>
        </fieldset>

        <div className={styles.actions}>
          <Button type="submit" variant="primary">
            {t('filters.apply')}
          </Button>
          <Button type="button" variant="secondary" onClick={handleClear}>
            {t('filters.clear')}
          </Button>
        </div>
      </form>
    </div>
  )
}
