import axios, { type AxiosInstance } from 'axios'
import { normalizeApiError } from './api-error'

export const httpClient: AxiosInstance = axios.create({
  baseURL: '/api/v1/',
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
  },
})

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
)
