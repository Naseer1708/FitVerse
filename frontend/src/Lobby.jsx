import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { api } from './api'
import { Rig } from './Avatar'
import { Label, usePresence } from './Squad'
import Workout from './Workout'
import useVoiceChat from './useVoiceChat'

const NAMES = { squat: 'Squats', pushup: 'Push-ups', curl: 'Curls' }
const SPOTS = [-0.75, 0.75, -2.2, 2.2]

function Team({ people, doing, open }) {
  return (
    <Canvas camera={{ position: [0, 0.6, 5.6], fov: 45 }}><ambientLight intensity={1.1} /><directionalLight position={[2, 4, 4]} intensity={2} />
      {SPOTS.slice(0, open ? 4 : people.length).map((x, i) => { const p = people[i]; return <group key={i} position={[open ? x : (i - (people.length - 1) / 2) * 1.5, 0, 0]}>
        {p ? <><Rig female={p.gender === 'female'} style={p.style} demo={doing?.[p.username]} /><Label text={p.label || p.username} online /></>
          : <><mesh position={[0, -0.96, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.4, 0.5, 40]} /><meshBasicMaterial color="#ffb547" /></mesh><Label text="+ Open" /></>}</group> })}
    </Canvas>)
}

export default function Lobby({ user, onSaved }) {
  const [exercise, setExercise] = useState('squat'), [room, setRoom] = useState(null), [match, setMatch] = useState(null), [mine, setMine] = useState(exercise)
  const [chat, setChat] = useState([]), [doing, setDoing] = useState({}), [note, setNote] = useState(''), [swap, setSwap] = useState(null), [tick, setTick] = useState(0)
  const { friends } = usePresence(), { state } = useLocation(), voice = useVoiceChat(user.username)
  const reps = useRef(0), banked = useRef(0), quick = useRef(), roomRef = useRef()
  roomRef.current = room
  const fail = e => setNote(e.message)
  const call = (path, body) => api(path, body, 'POST').then(r => { setRoom(r); setNote(''); return r }).catch(fail)
  const total = () => banked.current + reps.current

  const begin = (ex, extra) => { reps.current = banked.current = 0; setMine(ex); setMatch({ countdown: 8, left: 60, result: null, ...extra }) }
  async function quickMatch() {
    setNote('Finding a rival…')
    const r = await call('/party', { exercise })
    setNote('Finding a rival…')
    clearTimeout(quick.current)
    quick.current = setTimeout(() => {
      if ((roomRef.current?.members.length || 0) > 1) return
      api('/party', undefined, 'DELETE').catch(() => {}); setRoom(null); setNote('')
      begin(r?.exercise || exercise, { bot: true, start: Date.now() + 8000, pace: 2.5 + Math.random() * 2 })
    }, 8000)
  }
  function leave() { clearTimeout(quick.current); voice.hangUp(); api('/party', undefined, 'DELETE').catch(() => {}); setRoom(null); setMatch(null); setChat([]); setNote('') }
  useEffect(() => () => { clearTimeout(quick.current); api('/party', undefined, 'DELETE').catch(() => {}) }, [])
  useEffect(() => { if (state?.join) call(`/party/${state.join}/join`) }, [state?.join])

  // room heartbeat: members, scores, chat and voice setup
  useEffect(() => {
    if (!room) return
    const t = setTimeout(async () => {
      try {
        const scoring = match && !match.bot && room.countdown === 0 && room.left > 0
        const r = scoring ? await api(`/party/${room.id}/reps`, { reps: total() }).catch(() => api(`/party/${room.id}`)) : await api(`/party/${room.id}`)
        const talk = await api(`/party/${room.id}/talk`, { send: voice.outbox.current.splice(0), exercise: match ? mine : '' })
        setChat(talk.chat); setDoing(talk.doing); setRoom(r)
        voice.handle(talk.signals, r.members.map(m => m.username))
      } catch (e) { fail(e); setRoom({ ...room }) }
    }, 1200)
    return () => clearTimeout(t)
  }, [room])

  // server room: quick duels start themselves, and a match begins when the host starts
  useEffect(() => {
    if (!room || match?.result) return
    if (note.startsWith('Finding') && room.members.length > 1) { clearTimeout(quick.current); setNote(''); if (room.host) call(`/party/${room.id}/start`) }
    if (!match && room.countdown > 0) begin(room.exercise, {})
    if (match && !match.bot) {
      const alone = room.countdown === 0 && room.members.length < 2 && match.had > 1
      if (alone) return end('Your rival left. You win!')
      setMatch(v => v && !v.result ? { ...v, countdown: room.countdown, left: room.left, had: Math.max(v.had || 0, room.members.length) } : v)
      if (room.countdown === 0 && room.left === 0) end()
    }
  }, [room])

  useEffect(() => {
    if (!match?.bot || match.result) return
    const t = setTimeout(() => setTick(x => x + 1), 1000)
    const since = Math.floor((Date.now() - match.start) / 1000)
    setMatch(v => ({ ...v, countdown: Math.max(0, -since), left: Math.max(0, 60 - Math.max(0, since)), score: Math.max(0, Math.floor(since / v.pace)) }))
    if (since >= 60) end()
    return () => clearTimeout(t)
  }, [tick, match?.bot])

  function end(message) {
    const others = match.bot ? [match.score || 0] : (room?.members.filter(m => !m.me).map(m => m.reps) || [])
    const best = Math.max(0, ...others), me = total()
    setMatch(v => ({ ...v, left: 0, countdown: 0, result: message || (me > best ? 'You win!' : me === best ? 'Draw!' : 'You lose. Go again!'), final: me }))
  }
  // results stay for a few seconds, then everyone is back in the lobby
  useEffect(() => {
    if (!match?.result) return
    const t = setTimeout(() => { setMatch(null); if (match.bot) setRoom(null); onSaved?.() }, 6000)
    return () => clearTimeout(t)
  }, [match?.result])

  function change(next) {
    if (next === mine) return
    setSwap(next)
    setTimeout(() => { banked.current += reps.current; reps.current = 0; setMine(next); setSwap(null) }, 900)
  }
  const me = { username: user.username, gender: user.gender }
  const rivals = match?.bot ? [{ username: 'Bot', gender: 'male', reps: match.score || 0 }] : (room?.members.filter(m => !m.me) || [])
  const people = room?.members || [me]

  if (match) return (<>
    <Workout key={mine} gender={user.gender} onSaved={onSaved} fixed={mine} over={!!swap || !!match.result} onReps={n => { reps.current = n }} />
    <aside className="foes"><Team people={rivals.map(p => ({ ...p, label: `${p.username}: ${p.reps}` }))} doing={match.bot ? { Bot: match.result ? undefined : mine } : doing} /></aside>
    <div className="matchbar" role="status">
      {match.result ? <b>{match.result} You {match.final}. {rivals.map(p => `${p.username} ${p.reps}`).join(', ')}</b>
        : <><b>{match.countdown ? `Get ready ${match.countdown}. Press Start workout` : `${match.left}s`}</b><b>You {total()}</b>{rivals.map(p => <b key={p.username}>{p.username} {p.reps}</b>)}</>}
      {!match.result && <div className="chips">{Object.entries(NAMES).map(([k, n]) => <button key={k} aria-pressed={mine === k} onClick={() => change(k)}>{n}</button>)}<button onClick={leave}>Leave</button></div>}
    </div></>)

  return (
    <section className="hall">
      <aside className="hall-side"><h3>Friends online</h3>
        {friends.map(f => <button key={f.username} className="row" onClick={async () => { const r = roomRef.current || await call('/party', { exercise, public: false }); if (r) api(`/party/${r.id}/invite`, { username: f.username }).then(() => setNote(`Invite sent to ${f.username}`)).catch(fail) }}>{f.username}<span>Invite</span></button>)}
        {!friends.length && <a href="#/friends">No friends online. Add some</a>}
        <h3>Exercise</h3><div className="chips">{Object.entries(NAMES).map(([k, n]) => <button key={k} aria-pressed={exercise === k} onClick={() => setExercise(k)}>{n}</button>)}</div></aside>
      <div className="stage hall-stage"><Team people={people} doing={{}} open /></div>
      <aside className="hall-side"><h3>Squad chat</h3>
        <div className="hall-chat">{chat.map((c, i) => <p key={i} data-notranslate><b>{c.from}</b> {c.text}</p>)}{!room && <p>Create a squad or join a match to chat.</p>}</div>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); const f = e.target; if (room) api(`/party/${room.id}/talk`, { text: f.text.value }).then(t => { setChat(t.chat); f.reset() }).catch(fail) }}>
          <input className="field" name="text" maxLength="200" placeholder="Message" aria-label="Squad message" disabled={!room} /><button className="btn" disabled={!room}>Send</button></form>
        <div className="flex gap-2"><button className="talk" aria-pressed={voice.mic} disabled={!room} onClick={() => voice.toggleMic().catch(fail)}>{voice.mic ? 'Mic on' : 'Mic off'}</button>
          <button className="talk" aria-pressed={voice.speaker} onClick={voice.toggleSpeaker}>{voice.speaker ? 'Speaker on' : 'Speaker off'}</button></div></aside>
      <div className="hall-bar">{note && <p role="status">{note}</p>}
        <button className="play" onClick={quickMatch}>QUICK MATCH 1v1</button>
        {!room ? <button className="btn" onClick={() => call('/party', { exercise, public: false })}>Create squad</button>
          : <>{room.host && <button className="play" onClick={() => call(`/party/${room.id}/start`)}>START</button>}<button className="btn" onClick={leave}>Leave squad</button></>}</div>
    </section>)
}
