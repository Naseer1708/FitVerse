import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { api } from './api'
import Avatar from './Avatar'
import './index.css'
import Rivalry from './Rivalry'
import Streak from './Streak'
import Events, { NextEvent } from './Events'
import Scan from './Scan'
import Studio from './Studio'
import { look, bulkFor } from './look'
import './fx'
import Landing from './Landing'
import Menu from './Menu'
import Journey from './Journey'
import { HashRouter, NavLink, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Run from './Run'
import Friends from './Friends'
import Workout from './Workout'
import Extras from './Extras'

function Auth({ onDone }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [token, setToken] = useState(() => location.hash.startsWith('#reset=') ? location.hash.slice(7) : '')
  const [forgot, setForgot] = useState(false), [note, setNote] = useState('')
  async function recover(e) {
    e.preventDefault(); setBusy(true); setNote('')
    try {
      const out = await api(token ? '/auth/reset' : '/auth/forgot', { ...Object.fromEntries(new FormData(e.target)), ...(token && { token }) })
      setNote(out.message); if (token) { history.replaceState(null, '', location.pathname); setToken(''); setForgot(false) }
    } catch (err) { setNote(err.message) }
    setBusy(false)
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const data = await api(isNew ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.target)))
      sessionStorage.setItem('token', data.token); onDone(data.user)
    } catch (err) { setError(err.message) }
    setBusy(false)
  }
  const input = (name, type, label, extra) => (
    <label className="block text-sm">{label}<input className="field mt-1" name={name} type={type} required {...extra} /></label>)
  if (token || forgot) return (
    <main className="max-w-md mx-auto my-10 panel space-y-4"><h2>{token ? 'Choose a new password' : 'Forgot password'}</h2>
      <form onSubmit={recover} className="space-y-3">{token ? input('password', 'password', 'New password', { minLength: 8 }) : input('email', 'email', 'Email')}
        <button className="btn w-full" disabled={busy}>{token ? 'Save password' : 'Email me a link'}</button></form>
      <p role="status">{note}</p><button className="underline" onClick={() => { setForgot(false); setToken(''); setNote('') }}>Back to log in</button></main>)
  return (
    <main className="max-w-md mx-auto my-10 panel space-y-4">
      <h1 className="logo" style={{ fontSize: '3rem' }}>FITVERSE</h1>
      <p>Your body. Your avatar. Your arena.</p>
      <form onSubmit={submit} className="space-y-3">
        {isNew && input('username', 'text', 'Username (letters, numbers, _)', { pattern: '[A-Za-z0-9_]{3,20}' })}
        {input('email', 'email', 'Email')}
        {input('password', 'password', 'Password', { minLength: isNew ? 8 : 1 })}
        {isNew && <>
          <label className="block text-sm">Gender<select className="field mt-1" name="gender">
            <option value="female">Female</option><option value="male">Male</option></select></label>
          {input('birth_date', 'date', 'Date of birth')}
          {input('country', 'text', 'Country', { minLength: 2 })}
        </>}
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</button>
      </form>
      {note && <p role="status">{note}</p>}
      {!isNew && <button className="underline block" onClick={() => { setForgot(true); setNote('') }}>Forgot password?</button>}
      <button className="underline" onClick={() => { setNew(!isNew); setError('') }}>
        {isNew ? 'I already have an account' : 'Create a new account'}</button>
    </main>)
}

const TIERS = ['Beginner', 'Active', 'Fit', 'Athletic', 'Elite']

function Stat({ label, value, gold }) {
  return <div className="panel"><p className={`num text-3xl ${gold ? 'text-[#6d3df2]' : ''}`}>{value}</p><p className="text-sm text-[#66628a]">{label}</p></div>
}

function Home({ user, tick, saved }) {
  const [d, setD] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    Promise.all([api('/dashboard'), api('/leaderboard'), api('/friends'), user.role === 'admin' ? api('/admin/users') : null])
      .then(([stats, board, social, users]) => setD({ stats, me: board.me, mine: social.me, users })).catch(e => setError(e.message))
  }, [tick])
  if (!d) return <p role="status" className="p-6">{error || 'Loading your arena…'}</p>
  const { stats, me, mine, users } = d
  look.bulk = bulkFor(me.score)
  const tier = Math.min(4, Math.floor(me.score / 250)), top = Math.max(1, mine.squat, mine.pushup, mine.curl)
  return (<>
    <NextEvent />
    <Streak tick={tick} />
    <Journey user={user} stats={stats} me={me} mine={mine} tier={TIERS[tier]} />
    <Menu />
    <div className="mt-4"><Extras show="today" tick={tick} onSaved={saved} /></div>
    {users && <section className="mt-4"><h2>Registered users (admin)</h2><ul>{users.map(u => <li key={u.id} className="break-all">{u.username}, {u.email}, {u.country} ({u.role})</li>)}</ul></section>}
  </>)
}

function Shell({ children, onLogout }) {
  const { pathname, key } = useLocation()
  const go = useNavigate()
  return (
    <main className="content" key={pathname}>
      <header className="flex justify-between items-center mb-3"><NavLink to="/" className="logo">FITVERSE</NavLink>
        <button className="btn" onClick={onLogout}>Log out</button></header>
      {pathname !== '/' && <><button className="back" onClick={() => go(key === 'default' ? '/' : -1)}>← Back</button><Menu /></>}{children}
    </main>)
}

function Dashboard({ user, onLogout }) {
  const [tick, setTick] = useState(0)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    Promise.allSettled([api('/avatar'), api('/leaderboard')]).then(([style, board]) => {
      Object.assign(look, style.value, { bulk: bulkFor(board.value?.me.score || 0) }); setReady(true)
    })
  }, [])
  const saved = () => setTick(t => t + 1)
  const extra = show => <Extras key={show} show={show} tick={tick} onSaved={saved} />
  if (!ready) return <p className="p-6">Dressing your avatar…</p>
  return (
    <HashRouter><Shell onLogout={onLogout}><Routes>
        <Route path="/" element={<Home user={user} tick={tick} saved={saved} />} />
        <Route path="/workout" element={<Workout onSaved={saved} gender={user.gender} />} />
        <Route path="/studio" element={<Studio gender={user.gender} />} />
        <Route path="/events" element={<Events user={user} />} />
        <Route path="/rivalry" element={<Rivalry user={user} onSaved={saved} />} />
        <Route path="/run" element={<Run />} />
        <Route path="/coach" element={extra('coach')} />
        <Route path="/food" element={<>{extra('food')}<Scan onSaved={saved} /></>} />
        <Route path="/board" element={extra('board')} />
        <Route path="/friends" element={<Friends tick={tick} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes></Shell></HashRouter>)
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
  if (loading) return <p className="p-6">Loading…</p>
  return user ? <Dashboard user={user} onLogout={logout} /> : <Landing><Auth onDone={setUser} /></Landing>
}
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
