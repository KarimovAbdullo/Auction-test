import { http, HttpResponse } from 'msw'
import type { ProblemDetail, ValidationProblem } from '../api/api-error'
import type { AuctionListRequest } from '../features/auctions/types'
import type { SetBetRequest } from '../features/bets/types'
import { getAuctionDetailResponse, getAuctionListResponse, getBetListResponse, submitBet } from './store'

const PROBLEM_JSON_HEADERS = { 'Content-Type': 'application/problem+json' }

function notFoundProblem(message: string): ProblemDetail {
  return { code: 'resource_not_found', title: 'Не найдено', message }
}

function validationProblem(message: string, errors: ValidationProblem['errors']): ValidationProblem {
  return { code: 'validation_failed', title: 'Ошибка валидации', message, errors }
}

async function readJsonBody<T>(request: Request): Promise<T | undefined> {
  try {
    const text = await request.text()
    return text ? (JSON.parse(text) as T) : undefined
  } catch {
    return undefined
  }
}

export const handlers = [
  http.post('/api/v1/auctions/list', async ({ request }) => {
    const body = await readJsonBody<AuctionListRequest>(request)
    return HttpResponse.json(getAuctionListResponse(body ?? {}))
  }),

  http.get('/api/v1/auctions/:auctionUuid', ({ params }) => {
    const auctionUuid = params.auctionUuid as string
    const detail = getAuctionDetailResponse(auctionUuid)

    if (!detail) {
      return HttpResponse.json(notFoundProblem('Заявка не найдена'), { status: 404, headers: PROBLEM_JSON_HEADERS })
    }
    return HttpResponse.json(detail)
  }),

  http.get('/api/v1/auctions/:auctionUuid/bets', ({ params, request }) => {
    const auctionUuid = params.auctionUuid as string
    const allParam = new URL(request.url).searchParams.get('all')
    const all = allParam === null ? undefined : allParam === 'true'

    const bets = getBetListResponse(auctionUuid, all)
    if (!bets) {
      return HttpResponse.json(notFoundProblem('Заявка не найдена'), { status: 404, headers: PROBLEM_JSON_HEADERS })
    }
    return HttpResponse.json(bets)
  }),

  http.post('/api/v1/auctions/:auctionUuid/bets', async ({ params, request }) => {
    const auctionUuid = params.auctionUuid as string
    const body = await readJsonBody<SetBetRequest>(request)
    const price = typeof body?.price === 'number' ? body.price : Number.NaN

    const result = submitBet(auctionUuid, price)

    if (result.status === 'not_found') {
      return HttpResponse.json(notFoundProblem('Заявка не найдена'), { status: 404, headers: PROBLEM_JSON_HEADERS })
    }
    if (result.status === 'invalid') {
      return HttpResponse.json(validationProblem('Запрос содержит некорректные поля.', result.errors), {
        status: 422,
        headers: PROBLEM_JSON_HEADERS,
      })
    }
    return new HttpResponse(null, { status: 200 })
  }),
]
