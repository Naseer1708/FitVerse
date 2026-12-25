import { useEffect, useState } from 'react'
import Avatar from './Avatar'

const WORDS = ['नमस्ते', 'నమస్తే', 'வணக்கம்', 'ನಮಸ್ಕಾರ', 'നമസ്കാരം', 'নমস্কার', 'नमस्कार', 'નમસ્તે', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'ନମସ୍କାର']
const MOVES = [['squat', 'Squats'], ['pushup', 'Push-ups'], ['curl', 'Curls']]
const CARDS = [['Your camera counts', 'Pose tracking runs in your browser. Video never leaves your device.'],
  ['Your avatar moves', 'It demonstrates each rep and mirrors you while you train.'],
  ['Your coach talks', 'Ask by voice or text, powered by Sarvam, in Indian languages.'],
  ['Your friends compete', 'Compare scores and streaks, and climb to The Conqueror.']]

export default function Landing({ children }) {
  const [move, setMove] = useState(0), [gender, setGender] = useState('female')
  useEffect(() => { const t = setInterval(() => setMove(m => (m + 1) % 3), 6400); return () => clearInterval(t) }, [])
  return (
    <div className="landing">
      <div className="aurora" aria-hidden="true" />
      <header><span className="logo">FITVERSE</span><a className="btn" href="#join">Enter the arena</a></header>
      <div className="intro">
        <div><h1>{['Your body.', 'Your avatar.', 'Your arena.'].map((w, i) => <span key={w} style={{ animationDelay: `${i * .25}s` }}>{w}</span>)}</h1>
          <p>Train in front of your camera and watch every clean rep move your avatar up the ranks.</p></div>
        <div className="stage orb"><Avatar gender={gender} demo={MOVES[move][0]} />
          <div className="orb-controls">{MOVES.map(([k, n], i) => <button key={k} aria-pressed={i === move} onClick={() => setMove(i)}>{n}</button>)}
            <button onClick={() => setGender(g => g === 'male' ? 'female' : 'male')}>Swap avatar</button></div></div>
      </div>
      <div className="marquee" aria-hidden="true"><div>{[...WORDS, ...WORDS].map((w, i) => <span key={i}>{w}</span>)}</div></div>
      <div className="deck">{CARDS.map(([h, p]) => <article key={h} className="panel reveal"><h2>{h}</h2><p>{p}</p></article>)}</div>
      <div id="join" className="reveal">{children}</div>
    </div>)
}
