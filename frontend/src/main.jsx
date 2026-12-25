import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { api } from './api'
import Avatar from './Avatar'
import './index.css'
import { HashRouter, NavLink, Routes, Route, Navigate } from 'react-router-dom'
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
const PAGES = [['', 'Dashboard'], ['workout', 'Workout'], ['run', 'Outdoor run'], ['coach', 'AI coach'], ['food', 'Nutrition'], ['friends', 'Friends'], ['board', 'Leaderboard']]

function Stat({ label, value, gold }) {
  return <div className="panel"><p className={`num text-3xl ${gold ? 'text-[#ffc44d]' : ''}`}>{value}</p><p className="text-sm text-[#8e9ac7]">{label}</p></div>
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
    <header className="mb-4"><h1 className="text-3xl font-bold">Welcome back, {user.username}</h1><p className="text-[#8e9ac7]">Your body. Your avatar. Your arena.</p></header>
    <div className="grid lg:grid-cols-[1fr_1.4fr_1fr] gap-4">
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 order-2 lg:order-1">
        <Stat label="Fitness score" value={me.score} gold /><Stat label="Global rank" value={'#' + me.rank} gold />
        <Stat label="Day streak" value={mine.streak} /><Stat label="Workouts" value={stats.workouts} /></div>
      <div className="panel order-1 lg:order-2 flex flex-col">
        <p className="num text-xl text-center">{TIERS[tier]} tier</p>
        <div className="h-96"><Avatar gender={user.gender} /></div>
        {tier < 4 && <><progress className="w-full" value={me.score % 250} max="250" /><p className="text-sm text-center">{250 - me.score % 250} points to {TIERS[tier + 1]}</p></>}
        <NavLink to="/workout" className="btn text-center mt-3">Start workout</NavLink></div>
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 order-3">
        <Stat label="Repetitions" value={stats.reps} /><Stat label="Active minutes" value={stats.minutes} />
        <Stat label="Est. calories burned" value={stats.calories_burned} />
        <div className="panel"><h2>Reps by exercise</h2>{[['Squats', mine.squat], ['Push-ups', mine.pushup], ['Curls', mine.curl]].map(([n, v]) =>
          <label key={n} className="block text-sm mt-2">{n}: {v}<progress className="w-full" value={v} max={top} /></label>)}</div></div>
    </div>
    <div className="mt-4"><Extras show="today" tick={tick} onSaved={saved} /></div>
    {users && <section className="mt-4"><h2>Registered users (admin)</h2><ul>{users.map(u => <li key={u.id} className="break-all">{u.username}, {u.email}, {u.country} ({u.role})</li>)}</ul></section>}
  </>)
}

function Dashboard({ user, onLogout }) {
  const [tick, setTick] = useState(0)
  const saved = () => setTick(t => t + 1)
  const extra = show => <Extras key={show} show={show} tick={tick} onSaved={saved} />
  return (
    <HashRouter><div className="shell">
      <nav aria-label="Main"><span className="logo hidden min-[900px]:block mb-4 px-2">FITVERSE</span>
        {PAGES.map(([p, n]) => <NavLink key={p} to={'/' + p} end>{n}</NavLink>)}
        <button className="px-3 text-left min-[900px]:mt-auto whitespace-nowrap cursor-pointer" onClick={onLogout}>Log out</button></nav>
      <main className="content"><Routes>
        <Route path="/" element={<Home user={user} tick={tick} saved={saved} />} />
        <Route path="/workout" element={<Workout onSaved={saved} gender={user.gender} />} />
        <Route path="/run" element={<Run />} />
        <Route path="/coach" element={extra('coach')} />
        <Route path="/food" element={extra('food')} />
        <Route path="/board" element={extra('board')} />
        <Route path="/friends" element={<Friends tick={tick} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes></main>
    </div></HashRouter>)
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
