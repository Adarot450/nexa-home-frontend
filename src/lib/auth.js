import { authResponseSchema, meResponseSchema, redirectPathSchema } from '../schemas/auth.js'
import { apiRequest } from './api.js'

// The backend issues a single 12 h JWT in the response body (no cookie, no refresh).
// It's kept in localStorage, so the user stays signed in across tabs and browser
// restarts until it expires. Only the token is stored: user details come from
// GET /auth/me (the root route loader), never from storage.
const TOKEN_KEY = 'nexa.token'

export function login({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    schema: authResponseSchema,
  })
}

export function register({ name, email, password }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    schema: authResponseSchema,
  })
}

export function fetchMe(token, { signal } = {}) {
  return apiRequest('/auth/me', { token, signal, schema: meResponseSchema })
}

export function saveSession({ token }) {
  clearSession()
  localStorage.setItem(TOKEN_KEY, token)
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearSession() {
  // sessionStorage too: older builds put the token there when
  // "Keep me signed in" was unticked.
  for (const storage of [localStorage, sessionStorage]) storage.removeItem(TOKEN_KEY)
}

// Where to go after login: the ?redirectTo= path if it's a safe in-app path, else home.
export function getPostLoginPath(redirectTo) {
  const result = redirectPathSchema.safeParse(redirectTo)
  return result.success ? result.data : '/'
}

export function loginPathFor(url) {
  const target = `${url.pathname}${url.search}`
  return target === '/' ? '/login' : `/login?redirectTo=${encodeURIComponent(target)}`
}
