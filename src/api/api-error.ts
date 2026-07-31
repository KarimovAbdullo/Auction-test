import axios, { type AxiosError } from 'axios'

export interface ValidationError {
  field: string
  message: string
  code?: string | null
}

export interface ProblemDetail {
  code: string
  title: string
  message: string
  trace_id?: string | null
}

export interface ValidationProblem extends ProblemDetail {
  code: 'validation_failed'
  errors: ValidationError[]
}

export type ApiProblem = ProblemDetail | ValidationProblem

export function isValidationProblem(problem: ApiProblem): problem is ValidationProblem {
  return problem.code === 'validation_failed' && Array.isArray((problem as ValidationProblem).errors)
}

export class ApiError extends Error {
  readonly status: number
  readonly problem: ApiProblem

  constructor(status: number, problem: ApiProblem) {
    super(problem.message)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }

  get isValidationError(): boolean {
    return isValidationProblem(this.problem)
  }

  get validationErrors(): ValidationError[] {
    return isValidationProblem(this.problem) ? this.problem.errors : []
  }
}

const NETWORK_ERROR_PROBLEM: ProblemDetail = {
  code: 'network_error',
  title: 'Network error',
  message: 'Unable to reach the server. Check your connection and try again.',
}

const UNKNOWN_ERROR_PROBLEM: ProblemDetail = {
  code: 'unknown_error',
  title: 'Unexpected error',
  message: 'Something went wrong. Please try again.',
}

const UNEXPECTED_RESPONSE_PROBLEM: ProblemDetail = {
  code: 'unexpected_response',
  title: 'Unexpected error',
  message: 'The server returned a response that does not match the expected error format.',
}

function hasProblemDetailShape(data: unknown): data is ProblemDetail {
  if (typeof data !== 'object' || data === null) {
    return false
  }
  const candidate = data as Record<string, unknown>
  return (
    typeof candidate.code === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.message === 'string'
  )
}

function toApiProblem(data: unknown): ApiProblem {
  return hasProblemDetailShape(data) ? data : UNEXPECTED_RESPONSE_PROBLEM
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>
    if (axiosError.response) {
      return new ApiError(axiosError.response.status, toApiProblem(axiosError.response.data))
    }
    return new ApiError(0, NETWORK_ERROR_PROBLEM)
  }

  return new ApiError(0, UNKNOWN_ERROR_PROBLEM)
}
