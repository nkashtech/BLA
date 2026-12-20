// Talks to the Bethel Lingua API (backend/). On the website it is the same address (/api, proxied in development);
// the Android app is built with VITE_API_URL set to where the API is hosted.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const KEY = 'blToken'

export const getToken = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const setToken = (t) => { try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY) } catch { /* private mode */ } }

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

// In the Android app the website's own address is not the API's, so the API must be named at build time.
const native = typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.()
export const accountsAvailable = !native || !!BASE

export async function api(path, { method = 'GET', body } = {}) {
  if (!accountsAvailable) throw new ApiError(0, 'Accounts in the Android app need the online server, which is not set up yet. You can keep learning: progress stays on this phone.')
  const token = getToken()
  let res
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, data.error || 'Something went wrong. Please try again.')
  return data
}
