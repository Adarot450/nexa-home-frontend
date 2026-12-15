import { apiErrorBodySchema } from '../schemas/api.js'

// Thin fetch wrapper for the Nexa Home backend (Spring Boot, /api/v1).
// Errors come back as { code, message, details }; security 401s have an empty body.
// Pass a zod `schema` to validate the success body; a mismatch throws INVALID_RESPONSE.

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details ?? {}
  }
}

async function readJson(response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function apiRequest(path, { method = 'GET', body, token, signal, schema } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (cause) {
    if (cause?.name === 'AbortError') throw cause
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: "Can't reach the server. Check your connection and try again.",
    })
  }

  const data = await readJson(response)
  if (!response.ok) {
    const parsed = apiErrorBodySchema.safeParse(data)
    const errorBody = parsed.success ? parsed.data : null
    throw new ApiError({
      status: response.status,
      code: errorBody?.code ?? (response.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR'),
      message: errorBody?.message ?? 'Something went wrong. Please try again.',
      details: errorBody?.details,
    })
  }

  if (!schema) return data
  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    throw new ApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'The server sent an unexpected response. Please try again.',
    })
  }
  return parsed.data
}
