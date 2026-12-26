import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, NavLink, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from './api'
import './index.css'
import './fx'
import { I18nProvider, LangSwitcher, useI18n } from './i18n'
import { AuroraBackdrop, ToastProvider, useToast } from './ui'
import Landing from './Landing'
import Menu from './Menu'
import Journey from './Journey'
import Forgot from './Forgot'
import Chat from './Chat'
import Lobby from './Lobby'
import { Banner, Dock, Hub, Charts, DailyBriefing } from './Extra'
import Admin from './Admin'
import Streak from './Streak'
import Events, { NextEvent } from './Events'
import Scan from './Scan'
import Studio from './Studio'
import { look, bulkFor } from './look'
import Run from './Run'
import Friends from './Friends'
import Workout from './Workout'
import Extras from './Extras'
import Planner from './Planner'
import SarvamHub from './SarvamHub'

function Auth({ onDone }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(location.hash.startsWith('#reset='))
  const toast = useToast()

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const data = await api(isNew ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.target)))
      sessionStorage.setItem('token', data.token)
      toast(`Welcome ${data.user.username}!`)
      onDone(data.user)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const input = (name, type, label, extra) => (
    <label className="block text-sm text-ink-soft">
      <span className="block mb-1 font-medium">{label}</span>
      <input className="field" name={name} type={type} required {...extra} />
    </label>
  )

  if (forgot) return <Forgot onBack={() => setForgot(false)} />
  return (
    <main className="max-w-md mx-auto panel glow-card space-y-5 !p-7">
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-2 logo justify-center"><span className="logo-mark">F</span>FITVERSE</div>
        <p className="text-mute text-sm">Your body. Your avatar. Your arena.</p>
      </div>
      <div className="grid grid-cols-2 p-1 rounded-full bg-white/5 border border-white/10">
        <button type="button" onClick={() => { setNew(false); setError('') }} className={`py-2 rounded-full text-sm font-bold transition ${!isNew ? 'bg-[#ffb547] text-[#160c02]' : 'text-mute'}`}>Log in</button>
        <button type="button" onClick={() => { setNew(true); setError('') }} className={`py-2 rounded-full text-sm font-bold transition ${isNew ? 'bg-[#ffb547] text-[#160c02]' : 'text-mute'}`}>Create account</button>
      </div>
      <form onSubmit={submit} className="space-y-3.5">
        {isNew && input('username', 'text', 'Username (letters, numbers, _)', { pattern: '[A-Za-z0-9_]{3,20}', placeholder: 'arjun_fit' })}
        {input('email', 'email', 'Email', { placeholder: 'you@example.com' })}
        {input('password', 'password', 'Password', { minLength: isNew ? 8 : 1, placeholder: '••••••••' })}
        {isNew && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm text-ink-soft">
              <span className="block mb-1 font-medium">Gender</span>
              <select className="field" name="gender"><option value="female">Female</option><option value="male">Male</option></select>
            </label>
            {input('country', 'text', 'Country', { minLength: 2, defaultValue: 'India' })}
            <div className="col-span-2">{input('birth_date', 'date', 'Date of birth')}</div>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl p-2.5">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Entering Arena…' : isNew ? 'Create Free Account →' : 'Enter Arena →'}</button>
      </form>
      {!isNew && (
        <div className="text-center">
          <button className="text-sm text-gold underline cursor-pointer bg-transparent border-0" onClick={() => setForgot(true)}>Forgot password?</button>
        </div>
      )}
    </main>
  )
}

const TIERS = ['Beginner', 'Active', 'Fit', 'Athletic', 'Elite']

function Home({ user, tick, saved }) {
  const { t } = useI18n()
  const [d, setD] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    Promise.all([api('/dashboard'), api('/leaderboard'), api('/friends'), user.role === 'admin' ? api('/admin/users') : null])
      .then(([stats, board, social, users]) => setD({ stats, me: board.me, mine: social.me, users }))
      .catch(e => setError(e.message))
  }, [tick])

  if (!d) {
    return error
      ? <p role="alert" className="p-6 text-rose-300">{error}</p>
      : <div className="space-y-4 p-4"><div className="skeleton h-64" /><div className="grid md:grid-cols-2 gap-4"><div className="skeleton h-32" /><div className="skeleton h-32" /></div></div>
  }
  const { stats, me, mine, users } = d
  look.bulk = bulkFor(me.score)
  const tier = Math.min(4, Math.floor(me.score / 250))

  return (
    <>
      <Journey user={user} stats={stats} me={me} mine={mine} tier={TIERS[tier]} />
      <DailyBriefing />
      <Hub />
      <Charts tick={tick} />
      <NextEvent />
      <div className="mt-4"><Streak tick={tick} /></div>
      <div className="mt-4"><Extras show="today" tick={tick} onSaved={saved} /></div>
      {users && (
        <section className="mt-4">
          <h2>Registered users (admin)</h2>
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th>User</th><th>Email</th><th>Country</th><th>Role</th></tr></thead>
              <tbody>{users.map(u => <tr key={u.id}><td>{u.username}</td><td>{u.email}</td><td>{u.country}</td><td><span className="badge">{u.role}</span></td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

function Shell({ children, onLogout }) {
  const { pathname, key } = useLocation()
  const go = useNavigate()
  const { t } = useI18n()
  return (
    <main className="content" key={pathname}>
      <AuroraBackdrop />
      <header className="topnav">
        <NavLink to="/" className="logo"><span className="logo-mark">F</span>FITVERSE</NavLink>
        <Menu />
        <div className="flex items-center gap-2 ml-auto">
          <LangSwitcher />
          <button className="btn-ghost !py-2 !px-4 !text-xs" onClick={onLogout}>{t('logout')}</button>
        </div>
      </header>
      {pathname !== '/' && <button className="back" onClick={() => go(key === 'default' ? '/' : -1)}>← {t('back')}</button>}
      <Banner path={pathname} />
      {children}
      <Dock />
    </main>
  )
}

function Dashboard({ user, onLogout }) {
  const [tick, setTick] = useState(0)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    Promise.allSettled([api('/avatar'), api('/leaderboard')]).then(([style, board]) => {
      Object.assign(look, style.value, { bulk: bulkFor(board.value?.me?.score || 0) })
      setReady(true)
    })
  }, [])
  const saved = () => setTick(t => t + 1)
  const extra = show => <Extras key={show} show={show} tick={tick} onSaved={saved} />
  if (!ready) return <div className="min-h-screen grid place-items-center"><AuroraBackdrop /><div className="text-center space-y-3"><div className="logo justify-center"><span className="logo-mark">F</span>FITVERSE</div><p className="text-mute">Dressing your 3D avatar…</p></div></div>
  return (
    <HashRouter>
      <Shell onLogout={onLogout}>
        <Routes>
          <Route path="/" element={<Home user={user} tick={tick} saved={saved} />} />
          <Route path="/workout" element={<Workout onSaved={saved} gender={user.gender} />} />
          <Route path="/plan" element={<Planner />} />
          <Route path="/sarvam" element={<SarvamHub />} />
          <Route path="/studio" element={<Studio gender={user.gender} />} />
          <Route path="/events" element={<Events user={user} />} />
          <Route path="/rivalry" element={<Lobby user={user} onSaved={saved} />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/admin" element={user.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
          <Route path="/run" element={<Run />} />
          <Route path="/coach" element={extra('coach')} />
          <Route path="/food" element={<div className="space-y-4">{extra('food')}<Scan onSaved={saved} /></div>} />
          <Route path="/board" element={extra('board')} />
          <Route path="/friends" element={<Friends tick={tick} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Shell>
    </HashRouter>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!sessionStorage.getItem('token'))
  useEffect(() => {
    if (loading) api('/auth/me').then(setUser).catch(() => sessionStorage.removeItem('token')).finally(() => setLoading(false))
  }, [])
  async function logout() {
    await api('/auth/logout', undefined, 'POST').catch(() => {})
    sessionStorage.removeItem('token'); setUser(null)
  }
  if (loading) return <div className="min-h-screen grid place-items-center"><AuroraBackdrop /><p className="text-mute">Loading FitVerse…</p></div>
  return user ? <Dashboard user={user} onLogout={logout} /> : <Landing><Auth onDone={setUser} /></Landing>
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </I18nProvider>
  </StrictMode>
)
