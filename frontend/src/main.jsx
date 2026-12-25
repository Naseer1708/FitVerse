import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { api } from './api'
import Avatar from './Avatar'
import './index.css'
import Menu from './Menu'
import { HashRouter, NavLink, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Run from './Run'
import Friends from './Friends'
import Workout from './Workout'
import Extras from './Extras'

function Auth({ onDone }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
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
  const tier = Math.min(4, Math.floor(me.score / 250)), top = Math.max(1, mine.squat, mine.pushup, mine.curl)
  return (<>
    <header className="mb-4"><h1 className="text-3xl font-bold">Welcome back, {user.username}</h1><p className="text-[#66628a]">Your body. Your avatar. Your arena.</p></header>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="stage p-4 flex flex-col text-center">
        <p className="num text-2xl">{TIERS[tier]} tier</p>
        <div className="h-96"><Avatar gender={user.gender} /></div>
        {tier < 4 && <><progress className="w-full" value={me.score % 250} max="250" /><p className="text-sm my-1">{250 - me.score % 250} points to {TIERS[tier + 1]}</p></>}
        <NavLink to="/workout" className="btn mt-2">Start workout</NavLink></div>
      <div className="grid grid-cols-2 gap-3 content-start">
        <Stat label="Fitness score" value={me.score} gold /><Stat label="Global rank" value={'#' + me.rank} gold />
        <Stat label="Day streak" value={mine.streak} /><Stat label="Workouts" value={stats.workouts} />
        <Stat label="Repetitions" value={stats.reps} /><Stat label="Active minutes" value={stats.minutes} />
        <Stat label="Est. calories burned" value={stats.calories_burned} />
        <div className="panel col-span-2"><h2>Reps by exercise</h2>{[['Squats', mine.squat], ['Push-ups', mine.pushup], ['Curls', mine.curl]].map(([n, v]) =>
          <label key={n} className="block text-sm mt-2">{n}: {v}<progress className="w-full" value={v} max={top} /></label>)}</div></div>
    </div>
    <Menu />
    <div className="mt-4"><Extras show="today" tick={tick} onSaved={saved} /></div>
    {users && <section className="mt-4"><h2>Registered users (admin)</h2><ul>{users.map(u => <li key={u.id} className="break-all">{u.username}, {u.email}, {u.country} ({u.role})</li>)}</ul></section>}
  </>)
}

function Shell({ children, onLogout }) {
  const { pathname } = useLocation()
  return (
    <main className="content" key={pathname}>
      <header className="flex justify-between items-center mb-3"><NavLink to="/" className="logo">FITVERSE</NavLink>
        <button className="btn" onClick={onLogout}>Log out</button></header>
      {pathname !== '/' && <Menu />}{children}
    </main>)
}

function Dashboard({ user, onLogout }) {
  const [tick, setTick] = useState(0)
  const saved = () => setTick(t => t + 1)
  const extra = show => <Extras key={show} show={show} tick={tick} onSaved={saved} />
  return (
    <HashRouter><Shell onLogout={onLogout}><Routes>
        <Route path="/" element={<Home user={user} tick={tick} saved={saved} />} />
        <Route path="/workout" element={<Workout onSaved={saved} gender={user.gender} />} />
        <Route path="/run" element={<Run />} />
        <Route path="/coach" element={extra('coach')} />
        <Route path="/food" element={extra('food')} />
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
  return user ? <Dashboard user={user} onLogout={logout} /> : <Auth onDone={setUser} />
}
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
