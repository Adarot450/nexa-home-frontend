import { redirect } from 'react-router'
import { clearSession, fetchMe, getPostLoginPath, getToken, loginPathFor } from '../lib/auth.js'

// Guards every page inside the app shell. No token, or the backend rejects it
// (expired / invalid → 401), sends the user to /login with a way back.
export async function requireAuthLoader({ request }) {
  const url = new URL(request.url)
  const token = getToken()
  if (!token) throw redirect(loginPathFor(url))

  try {
    return await fetchMe(token, { signal: request.signal })
  } catch (error) {
    if (error.status === 401) {
      clearSession()
      throw redirect(loginPathFor(url))
    }
    throw error
  }
}

// Re-check the session on every page change so an expired token is caught
// on the next navigation, not only on a full reload.
export function revalidateOnPageChange({ currentUrl, nextUrl, defaultShouldRevalidate }) {
  return currentUrl.pathname !== nextUrl.pathname || defaultShouldRevalidate
}

// Already signed in? Skip the login page. If the token turns out to be stale,
// requireAuthLoader clears it and sends the user back here.
export function redirectIfAuthenticatedLoader({ request }) {
  if (!getToken()) return null
  const redirectTo = new URL(request.url).searchParams.get('redirectTo')
  throw redirect(getPostLoginPath(redirectTo))
}
