import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import { brand } from './content/site'

// Each page after the home page is its own download.
function page(load) {
  return lazy(() => load().catch((err) => {
    // After a deploy the old file names are gone: reload once to pick up the new ones.
    if (sessionStorage.getItem('chunkRetry')) throw err
    sessionStorage.setItem('chunkRetry', '1')
    window.location.reload()
    return new Promise(() => {})
  }))
}

const AppLayout = page(() => import('./learn/AppLayout'))
const Start = page(() => import('./pages/learn/Start'))
const Path = page(() => import('./pages/learn/Path'))
const Lesson = page(() => import('./pages/learn/Lesson'))
const Practice = page(() => import('./pages/learn/Practice'))
const Words = page(() => import('./pages/learn/Words'))
const League = page(() => import('./pages/learn/League'))
const Profile = page(() => import('./pages/learn/Profile'))
const NotFound = page(() => import('./pages/NotFound'))
const Auth = page(() => import('./pages/Auth'))
const Forgot = page(() => import('./pages/Forgot'))
const VerifyEmail = page(() => import('./pages/VerifyEmail'))
const Settings = page(() => import('./pages/learn/Settings'))
const Cards = page(() => import('./pages/learn/Cards'))
const Record = page(() => import('./pages/learn/Record'))
const Speed = page(() => import('./pages/learn/Speed'))

const TITLES = {
  '/learn': 'Learn',
  '/learn/start': 'Choose a language',
  '/learn/practice': 'Practice',
  '/learn/words': 'Words',
  '/learn/league': 'League',
  '/learn/profile': 'Profile',
  '/learn/cards': 'Flashcards',
  '/login': 'Sign in',
  '/register': 'Create an account',
  '/forgot-password': 'Forgot your password',
  '/verify-email': 'Verify your email',
  '/learn/settings': 'Settings',
  '/learn/record': 'Record the words',
  '/learn/speed': 'Speed round',
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    sessionStorage.removeItem('chunkRetry')
    const t = TITLES[pathname] || (pathname.includes('/lesson') || pathname.includes('/practice/') ? 'Lesson' : null)
    document.title = t ? `${t} | ${brand.name}` : `${brand.name} | Learn a language, a little every day`
    if (hash) {
      let tries = 0
      const go = () => {
        const el = document.getElementById(hash.slice(1))
        if (el) el.scrollIntoView({ behavior: 'smooth' })
        else if (tries++ < 20) setTimeout(go, 50)
      }
      go()
    } else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function Lazy({ children }) {
  return (
    <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><span className="h-10 w-10 animate-spin rounded-full border-4 border-sea/25 border-t-sea" /></div>}>
      {children}
    </Suspense>
  )
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
        </Route>
        <Route path="login" element={<Lazy><Auth mode="login" /></Lazy>} />
        <Route path="register" element={<Lazy><Auth mode="register" /></Lazy>} />
        <Route path="forgot-password" element={<Lazy><Forgot /></Lazy>} />
        <Route path="verify-email" element={<Lazy><VerifyEmail /></Lazy>} />
        <Route path="learn/start" element={<Lazy><Start /></Lazy>} />
        <Route path="learn/lesson/:u/:l" element={<Lazy><Lesson /></Lazy>} />
        <Route path="learn/practice/:mode" element={<Lazy><Lesson practice /></Lazy>} />
        <Route path="learn/speed" element={<Lazy><Speed /></Lazy>} />
        <Route path="learn" element={<Lazy><AppLayout /></Lazy>}>
          <Route index element={<Lazy><Path /></Lazy>} />
          <Route path="practice" element={<Lazy><Practice /></Lazy>} />
          <Route path="words" element={<Lazy><Words /></Lazy>} />
          <Route path="league" element={<Lazy><League /></Lazy>} />
          <Route path="profile" element={<Lazy><Profile /></Lazy>} />
          <Route path="cards" element={<Lazy><Cards /></Lazy>} />
          <Route path="settings" element={<Lazy><Settings /></Lazy>} />
          <Route path="record" element={<Lazy><Record /></Lazy>} />
        </Route>
        <Route path="*" element={<Layout />}>
          <Route path="*" element={<Lazy><NotFound /></Lazy>} />
        </Route>
      </Routes>
    </>
  )
}
