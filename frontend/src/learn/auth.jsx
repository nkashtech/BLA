import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { api, ApiError, getToken, setToken } from './api'
import { useProgress } from './store'
import { useLang } from './lang'

// Accounts: sign in or create one to keep progress safe and see the real weekly league.
// Learning works without an account too; progress then stays on this device.
const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(() => !getToken())
  const { state, replace, setName } = useProgress()
  const { L } = useLang()
  const synced = useRef(false) // true once this device's progress and the account's have been joined up
  const stateRef = useRef(state)
  stateRef.current = state

  // The account's public profile mirrors the profile kept with progress, so others see it in the league.
  const pushProfile = useCallback((p) => {
    if (!p) return Promise.resolve()
    const look = { avatar: p.avatar, bg: p.bg, frame: p.frame, cover: p.cover, reasons: p.reasons || [], speaks: p.speaks || [] }
    return api('/auth/profile', { method: 'PATCH', body: { bio: p.bio || '', country: p.country || '', look, photo: p.photo || null } })
      .then(({ user: u }) => setUser(u)).catch(() => {})
  }, [])

  // Joins up this device's progress with the account's: whichever has more XP wins, the other is replaced.
  const join = useCallback(async (u) => {
    synced.current = false
    const { data } = await api('/progress')
    const local = stateRef.current
    const serverWins = data && (data.xp || 0) >= (local.xp || 0)
    if (serverWins) replace({ ...data, name: data.name || u.name })
    else {
      await api('/progress', { method: 'PUT', body: { data: { ...local, name: local.name || u.name } } })
      if (!local.name) setName(u.name)
    }
    synced.current = true
    pushProfile(serverWins ? data.profile : local.profile)
  }, [replace, setName, pushProfile])

  // Signed in from an earlier visit.
  useEffect(() => {
    if (!getToken()) return
    api('/auth/me')
      .then(({ user: u }) => { setUser(u); return join(u) })
      .catch((err) => { if (err instanceof ApiError && err.status === 401) setToken(null) })
      .finally(() => setReady(true))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Saves progress to the account a moment after it changes.
  useEffect(() => {
    if (!user || !synced.current) return
    const t = setTimeout(() => { api('/progress', { method: 'PUT', body: { data: state } }).catch(() => {}) }, 1200)
    return () => clearTimeout(t)
  }, [state, user])

  // Profile changes reach the account a moment later.
  const profileJson = JSON.stringify(state.profile || {})
  const firstProfile = useRef(true)
  useEffect(() => {
    if (firstProfile.current) { firstProfile.current = false; return }
    if (!user || !synced.current) return
    const t = setTimeout(() => pushProfile(stateRef.current.profile), 1500)
    return () => clearTimeout(t)
  }, [profileJson, user?.id, pushProfile]) // eslint-disable-line react-hooks/exhaustive-deps

  // Signs in with a token from the API: keeps it, then joins up progress.
  const adopt = useCallback(async (token, u, greet = true) => {
    setToken(token)
    setUser(u)
    await join(u)
    if (greet) toast.success(L(`Welcome, ${u.name.split(' ')[0]}!`, `Bienvenue, ${u.name.split(' ')[0]} !`))
    return u
  }, [join, L])

  const start = useCallback(async (path, body) => {
    const r = await api(path, { method: 'POST', body })
    // Two-factor: the password was right, now a PIN from the email is needed.
    if (r.twoFactor) return { twoFactor: true, ticket: r.ticket, email: r.email }
    return adopt(r.token, r.user)
  }, [adopt])

  const value = useMemo(() => ({
    user, ready,
    login: (email, password) => start('/auth/login', { email, password }),
    register: (name, email, password) => start('/auth/register', { name, email, password }),
    resetPassword: (email, code, password) => start('/auth/reset', { email, code, password }),
    loginVerify: async (ticket, code) => { const r = await api('/auth/login/verify', { method: 'POST', body: { ticket, code } }); return adopt(r.token, r.user) },
    loginResend: (ticket) => api('/auth/login/resend', { method: 'POST', body: { ticket } }),
    sendVerify: () => api('/auth/verify/send', { method: 'POST' }),
    verifyEmail: async (code) => { const { user: u } = await api('/auth/verify', { method: 'POST', body: { code } }); setUser(u); return u },
    updateSettings: async (patch) => { const { user: u } = await api('/auth/settings', { method: 'PATCH', body: patch }); setUser(u); return u },
    deleteAccount: async (password) => { await api('/auth/delete', { method: 'POST', body: { password } }); setToken(null); setUser(null); synced.current = false },
    logout: () => { setToken(null); setUser(null); synced.current = false; toast(L('Signed out. Your progress stays on this device.', 'Déconnecté. Vos progrès restent sur cet appareil.')) },
    changePassword: async (current, next) => { const { token } = await api('/auth/password', { method: 'POST', body: { current, next } }); setToken(token) },
    rename: async (name) => { const { user: u } = await api('/auth/me', { method: 'PATCH', body: { name } }); setUser(u) },
  }), [user, ready, start, adopt, L])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
