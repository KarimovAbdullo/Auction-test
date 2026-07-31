import type {
  AdmittedOrganization,
  AuctionListItem,
  AuctionListRequest,
  AuctionListResponseBase,
  AuctionListTradingStatus,
  AuctionShowResponse,
  AuctionStatus,
  AuctionType,
  BidMeasurementType,
  Contact,
  OperationType,
  PaymentDelayType,
  RoutePoint,
  TradingStatus,
} from '../features/auctions/types'
import type { BetItem, BetListResponse } from '../features/bets/types'
import type { ValidationError } from '../api/api-error'
import { createSeedAuctions } from './seed'

export interface MockPrice {
  start: number
  startNoVat: number
  current: number
  currentNoVat: number
  available: number | null
  availableNoVat: number | null
  min: number | null
  minNoVat: number | null
  max: number | null
  maxNoVat: number | null
  step: number | null
  stepNoVat: number | null
  perKm: number
}

export interface MockRoutePoint {
  rowNum: number
  opType: OperationType
  cityName: string
  cityGcId: number
  address: string
  date: string
}

export interface MockAuctionRecord {
  id: number
  orderUid: string
  cargoNum: string
  aucType: AuctionType
  createdAt: string
  status: AuctionStatus
  statusMobile: TradingStatus
  startTime: string
  stopTime: string
  bidMeasurementType: BidMeasurementType
  canSetBet: boolean
  allowCounterBets: boolean
  hideBetsHistory: boolean
  hidePlaces: boolean
  noViewCargoPrice: boolean
  hidePointsAddressAndContacts: boolean
  isBidder: boolean
  isAvailable: boolean
  isFavorite: boolean
  yourBet: boolean
  yourLastBet: number | null
  yourWin: boolean
  price: MockPrice
  organizerName: string
  organizerInn: string
  organizerKpp: string
  organizerId: number
  subscriberId: number
  subscriberCode: string
  infobaseCode: string
  hideOrganization: boolean
  contacts: Contact[]
  cargoName: string
  cargoWeight: number
  cargoVolume: number
  cargoBodyType: string
  cargoTruckCount: number
  cargoPrice: string
  cargoDistance: number | null
  cargoIsInternational: boolean
  paymentForm: string
  paymentCurrencyCode: string
  paymentDelay: number | null
  paymentDelayType: PaymentDelayType | null
  paymentPrepay: string | null
  points: MockRoutePoint[]
  bets: BetItem[]
}

export type SubmitBetResult =
  | { status: 'not_found' }
  | { status: 'invalid'; errors: ValidationError[] }
  | { status: 'ok' }

const CURRENT_USER = {
  subscriberId: 13,
  organizationId: 14,
  organizationInn: '9616244307',
  organizationName: 'ООО Перевозчик',
  contactName: 'Иванов Иван',
  contactPhone: '+79001234567',
}

const VAT_RATE = 0.2
const FLOAT_TOLERANCE = 1e-6

let auctions: MockAuctionRecord[] = createSeedAuctions()
let nextBetId = 1000

export function resetStore(): void {
  auctions = createSeedAuctions()
  nextBetId = 1000
}

function findRecord(orderUid: string): MockAuctionRecord | undefined {
  return auctions.find((record) => record.orderUid === orderUid)
}

function toPriceNoVat(priceWithVat: number): number {
  return Math.round((priceWithVat / (1 + VAT_RATE)) * 100) / 100
}

function findPoint(record: MockAuctionRecord, opType: OperationType): MockRoutePoint | undefined {
  return record.points.find((point) => point.opType === opType)
}

function toAuctionListTradingStatus(status: TradingStatus): AuctionListTradingStatus {
  switch (status) {
    case 'NotParticipating':
    case 'Leading':
    case 'Losing':
    case 'Winner':
    case 'Confirmed':
      return status
    default:
      return 'Unknown'
  }
}

export function toAuctionListItem(record: MockAuctionRecord): AuctionListItem {
  const load = findPoint(record, 'Loading')
  const unload = findPoint(record, 'Unloading')

  return {
    main: {
      id: record.id,
      cargo_num: record.cargoNum,
      cargo_date: load?.date ?? record.createdAt,
      auc_type: record.aucType,
      order_uid: record.orderUid,
      created_at: record.createdAt,
      priority_sort: 0,
      is_assembly: false,
      price_per_km: record.price.perKm,
    },
    organizer: {
      subscriber_id: record.subscriberId,
      organization_id: record.organizerId,
      organization_name: record.organizerName,
      organization_inn: record.organizerInn,
      organization_kpp: record.organizerKpp,
      is_hide_organization: record.hideOrganization,
    },
    route: {
      load: load
        ? { city: load.cityName, address: load.address, date: load.date, city_gc_id: load.cityGcId, points_count: 1 }
        : undefined,
      unload: unload
        ? {
            city: unload.cityName,
            address: unload.address,
            date: unload.date,
            city_gc_id: unload.cityGcId,
            points_count: 1,
          }
        : undefined,
    },
    cargo: {
      name: record.cargoName,
      weight: record.cargoWeight,
      volume: record.cargoVolume,
      body_type: record.cargoBodyType,
      truck_count: record.cargoTruckCount,
      is_cargo: true,
      is_international: record.cargoIsInternational,
    },
    trading: {
      status: record.status,
      status_mobile: toAuctionListTradingStatus(record.statusMobile),
      start_time: record.startTime,
      stop_time: record.stopTime,
      bid_measurement_type: record.bidMeasurementType,
      can_set_bet: record.canSetBet,
      allow_counter_bets: record.allowCounterBets,
      hide_points_address_and_contacts: record.hidePointsAddressAndContacts,
      is_bidder: record.isBidder,
      is_available: record.isAvailable,
      is_accredited: false,
      is_favorite: record.isFavorite,
      price: {
        start: record.price.start,
        current: record.price.current,
        current_no_vat: record.price.currentNoVat,
      },
      your: {
        bet: record.yourBet,
        last_bet: record.yourLastBet,
      },
      red_bet_with_vat: false,
      red_bet_no_vat: false,
    },
    payment: {
      form: record.paymentForm,
      currency_code: record.paymentCurrencyCode,
    },
  }
}

function toRoutePoint(point: MockRoutePoint): RoutePoint {
  return {
    row_num: point.rowNum,
    op_type: point.opType,
    start_date: point.date,
    end_date: point.date,
    contractor: '',
    contractor_inn: '',
    location: {
      city_name: point.cityName,
      city_full_name: point.cityName,
      city_gc_id: point.cityGcId,
      loading_address: point.address,
    },
  }
}

export function toAuctionShowResponse(record: MockAuctionRecord): AuctionShowResponse {
  const admittedOrganization: AdmittedOrganization = {
    id: record.organizerId,
    inn: record.organizerInn,
    is_main: true,
    name: record.organizerName,
    subscriber_id: record.subscriberId,
    subscriber_code: record.subscriberCode,
    infobase_code: record.infobaseCode,
    hide_me: record.hideOrganization,
  }

  return {
    main: {
      id: record.id,
      cargo_num: record.cargoNum,
      cargo_date: record.createdAt,
      order_uid: record.orderUid,
      auc_type: record.aucType,
      created_at: record.createdAt,
    },
    organizer: {
      subscriber_id: record.subscriberId,
      subscriber_code: record.subscriberCode,
      infobase_code: record.infobaseCode,
      organization_name: record.organizerName,
      organization_inn: record.organizerInn,
      organization_kpp: record.organizerKpp,
      organization_id: record.organizerId,
    },
    contacts: record.hidePointsAddressAndContacts ? [] : record.contacts,
    cargo: {
      price: record.noViewCargoPrice ? '' : record.cargoPrice,
      currency: 643,
      is_international: record.cargoIsInternational,
      distance: record.cargoDistance,
      truck_count: record.cargoTruckCount,
      body_type: record.cargoBodyType,
      containered: false,
      loading_types: {},
      docs: {},
      car: null,
    },
    trading: {
      status: record.status,
      status_mobile: record.statusMobile,
      start_time: record.startTime,
      stop_time: record.stopTime,
      bid_measurement_type: record.bidMeasurementType,
      can_set_bet: record.canSetBet,
      allow_counter_bets: record.allowCounterBets,
      hide_bets_history: record.hideBetsHistory,
      hide_places: record.hidePlaces,
      no_view_cargo_price: record.noViewCargoPrice,
      hide_points_address_and_contacts: record.hidePointsAddressAndContacts,
      is_bidder: record.isBidder,
      is_favorite: record.isFavorite,
      price: {
        start: record.price.start,
        start_no_vat: record.price.startNoVat,
        current: record.price.current,
        current_no_vat: record.price.currentNoVat,
        available: record.price.available,
        available_no_vat: record.price.availableNoVat,
        min: record.price.min,
        min_no_vat: record.price.minNoVat,
        max: record.price.max,
        max_no_vat: record.price.maxNoVat,
        step: record.price.step,
        step_no_vat: record.price.stepNoVat,
        price_per_km: record.price.perKm,
      },
      your: {
        bet: record.yourBet,
        last_bet: record.yourLastBet,
        last_bet_with_vat: record.yourLastBet,
        win: record.yourWin,
      },
      settings: {},
    },
    payment: {
      form: record.paymentForm,
      currency_code: record.paymentCurrencyCode,
      delay: record.paymentDelay,
      delay_type: record.paymentDelayType,
      prepay: record.paymentPrepay,
    },
    assembly: {
      num: null,
      date: null,
    },
    routes: record.points.map(toRoutePoint),
    admitted_organizations: [admittedOrganization],
    hide_bets_history: record.hideBetsHistory,
  }
}

export function toBetListResponse(record: MockAuctionRecord, all?: boolean | null): BetListResponse {
  const bets = all ? record.bets : record.bets.filter((bet) => !bet.is_rejected)
  return { bets }
}

const AUCTION_STATUS_CODES: Record<AuctionStatus, number> = {
  Planning: 1,
  Auction: 2,
  DeterminateWinner: 3,
  WaitDeal: 4,
  InProgress: 5,
  Finished: 6,
  Stopped: 7,
  Canceled: 8,
  Unknown: 9,
}

function matchesFilters(record: MockAuctionRecord, request: AuctionListRequest): boolean {
  if (request.cargo_num && !record.cargoNum.includes(request.cargo_num)) {
    return false
  }
  if (request.auc_type && request.auc_type.length > 0) {
    if (!request.auc_type.includes(record.aucType as 'Request' | 'Up' | 'Down' | 'FixPrice')) {
      return false
    }
  }
  if (request.status && request.status.length > 0 && !request.status.includes(record.statusMobile)) {
    return false
  }
  if (request.statuses && request.statuses.length > 0) {
    if (!request.statuses.includes(AUCTION_STATUS_CODES[record.status])) {
      return false
    }
  }
  if (typeof request.is_available === 'boolean' && record.isAvailable !== request.is_available) {
    return false
  }
  if (typeof request.is_bidder === 'boolean' && record.isBidder !== request.is_bidder) {
    return false
  }
  if (typeof request.is_favorite === 'boolean' && record.isFavorite !== request.is_favorite) {
    return false
  }
  if (request.load_city && findPoint(record, 'Loading')?.cityName !== request.load_city) {
    return false
  }
  if (request.unload_city && findPoint(record, 'Unloading')?.cityName !== request.unload_city) {
    return false
  }
  if (typeof request.current_price_from === 'number' && record.price.current < request.current_price_from) {
    return false
  }
  if (typeof request.current_price_to === 'number' && record.price.current > request.current_price_to) {
    return false
  }
  const loadDate = findPoint(record, 'Loading')?.date
  if (request.load_date_from && (!loadDate || loadDate < request.load_date_from)) {
    return false
  }
  if (request.load_date_to && (!loadDate || loadDate > request.load_date_to)) {
    return false
  }
  return true
}

export function getAuctionListResponse(request: AuctionListRequest = {}): AuctionListResponseBase {
  const filtered = auctions.filter((record) => matchesFilters(record, request))

  const page = request.page && request.page > 0 ? request.page : 1
  const perPage = request.per_page && request.per_page > 0 ? request.per_page : 20
  const total = filtered.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const start = (page - 1) * perPage
  const pageItems = filtered.slice(start, start + perPage)

  return {
    data: pageItems.map(toAuctionListItem),
    meta: {
      current_page: page,
      per_page: perPage,
      last_page: lastPage,
      total,
      from: total === 0 ? 0 : start + 1,
      to: Math.min(start + perPage, total),
    },
  }
}

export function getAuctionDetailResponse(auctionUuid: string): AuctionShowResponse | null {
  const record = findRecord(auctionUuid)
  return record ? toAuctionShowResponse(record) : null
}

export function getBetListResponse(auctionUuid: string, all?: boolean | null): BetListResponse | null {
  const record = findRecord(auctionUuid)
  return record ? toBetListResponse(record, all) : null
}

function validateBetPrice(record: MockAuctionRecord, price: number): ValidationError[] {
  const errors: ValidationError[] = []

  if (!(typeof price === 'number' && Number.isFinite(price)) || price <= 0) {
    errors.push({ field: 'price', message: 'Price must be greater than 0.', code: 'gt' })
    return errors
  }

  if (record.price.min != null && price < record.price.min) {
    errors.push({ field: 'price', message: `Price must be at least ${record.price.min}.`, code: 'min_value' })
  }

  if (record.price.max != null && price > record.price.max) {
    errors.push({ field: 'price', message: `Price must be at most ${record.price.max}.`, code: 'max_value' })
  }

  if (record.price.step != null && record.price.step > 0) {
    const base = record.price.min ?? 0
    const steps = (price - base) / record.price.step
    if (Math.abs(steps - Math.round(steps)) > FLOAT_TOLERANCE) {
      errors.push({
        field: 'price',
        message: `Price must be in increments of ${record.price.step}.`,
        code: 'step_mismatch',
      })
    }
  }

  if (!record.canSetBet) {
    errors.push({ field: 'price', message: 'Placing a bid is not allowed for this auction.', code: 'bet_not_allowed' })
  }

  return errors
}

function recomputePlaces(record: MockAuctionRecord): void {
  const direction = record.aucType === 'Down' ? 1 : -1
  const ranked = record.bets
    .filter((bet) => !bet.is_rejected)
    .slice()
    .sort((a, b) => direction * ((a.price_with_vat ?? 0) - (b.price_with_vat ?? 0)))

  const placeByBetId = new Map(ranked.map((bet, index) => [bet.id, index + 1]))

  record.bets = record.bets.map((bet) => ({
    ...bet,
    place: bet.is_rejected ? (bet.place ?? null) : bet.id != null ? (placeByBetId.get(bet.id) ?? null) : null,
  }))
}

function applyBet(record: MockAuctionRecord, price: number): void {
  const priceNoVat = toPriceNoVat(price)

  const bet: BetItem = {
    id: nextBetId,
    created_at: new Date().toISOString(),
    auction_id: record.id,
    subscriber_id: CURRENT_USER.subscriberId,
    contact_name: CURRENT_USER.contactName,
    contact_phone: CURRENT_USER.contactPhone,
    price_with_vat: price,
    price_no_vat: priceNoVat,
    organization_id: CURRENT_USER.organizationId,
    organization_inn: CURRENT_USER.organizationInn,
    organization_name: CURRENT_USER.organizationName,
    is_rejected: false,
    is_counter: false,
    place: null,
    is_win: false,
    run_number: 0,
    cancel_reason: '',
    price_info: {
      price_with_vat: price,
      price_no_vat: priceNoVat,
      payment_type: record.paymentForm,
      vat_rate: '20',
    },
  }
  nextBetId += 1

  record.bets = [...record.bets, bet]
  record.price = {
    ...record.price,
    current: price,
    currentNoVat: priceNoVat,
  }
  record.yourBet = true
  record.yourLastBet = price
  record.isBidder = true

  recomputePlaces(record)

  const yourBet = record.bets.find((item) => item.subscriber_id === CURRENT_USER.subscriberId && !item.is_rejected)
  record.statusMobile = yourBet?.place === 1 ? 'Leading' : 'Losing'
}

export function submitBet(auctionUuid: string, price: number): SubmitBetResult {
  const record = findRecord(auctionUuid)

  if (!record) {
    return { status: 'not_found' }
  }

  const errors = validateBetPrice(record, price)
  if (errors.length > 0) {
    return { status: 'invalid', errors }
  }

  applyBet(record, price)
  return { status: 'ok' }
}
