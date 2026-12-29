import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { Rig } from './Avatar'
import { api } from './api'

export function usePresence() {
  const [data, setData] = useState({ friends: [] })
  useEffect(() => {
    const ping = () => api('/presence', undefined, 'POST').then(setData).catch(() => {})
    ping()
    const t = setInterval(ping, 10000)
    return () => clearInterval(t)
  }, [])
  return data
}

export function Label({ text, online = false }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512; c.height = 104
    const g = c.getContext('2d')
    g.fillStyle = online ? 'rgba(6, 78, 59, 0.88)' : 'rgba(11, 15, 27, 0.84)'
    g.beginPath(); g.roundRect(18, 14, 476, 76, 38); g.fill()
    g.strokeStyle = online ? 'rgba(44, 230, 168, 0.9)' : 'rgba(255, 181, 71, 0.55)'
    g.lineWidth = 4; g.stroke()
    g.fillStyle = online ? '#d1fae5' : '#ffe8c2'
    g.font = 'bold 42px Space Grotesk, sans-serif'
    g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(text, 256, 54)
    return new THREE.CanvasTexture(c)
  }, [text, online])
  return <sprite position={[0, 1.24, 0]} scale={[1.38, 0.28, 1]}><spriteMaterial map={map} transparent /></sprite>
}

// Realistic gym members performing DIFFERENT exercises; online friends automatically take their place!
const SPOTS = [
  [2.35, -3.3, 'curl', 'Aarav', false, '#3b82f6'],
  [-2.4, -4.4, 'lunge', 'Diya', true, '#10b981'],
  [2.25, -7.0, 'press', 'Rohan', false, '#8b5cf6'],
  [-2.35, -2.0, 'jj', 'Meera', true, '#f43f5e'],
]

export function Gymmates() {
  const { friends } = usePresence()
  return SPOTS.map(([x, z, demo, fallbackName, femaleDefault, topColor], i) => {
    const f = friends[i]
    return (
      <group key={i} position={[x, 0, z]} rotation={[0, x > 0 ? -0.55 : 0.55, 0]}>
        <Rig
          female={f ? f.gender === 'female' : femaleDefault}
          demo={demo}
          phaseOffset={i * 0.85}
          style={f?.style || { top: topColor, bottom: '#1e293b', skin: i % 2 ? '#d49a73' : '#e4b792', band: '#ffb547' }}
        />
        {f && <Label text={`● ${f.username}`} online />}
      </group>
    )
  })
}

// four team spots in front of the arena wall
export const PAD_X = [-0.75, 0.75, -2.25, 2.25]
export function Pad({ person, label }) {
  return person ? <><Rig female={person.gender === 'female'} style={person.style} /><Label text={label || person.username} online /></>
    : <><mesh position={[0, -0.96, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.4, 0.5, 40]} /><meshBasicMaterial color="#ffb547" /></mesh><Label text="+ Open slot" /></>
}
export function SquadPads({ user }) {
  const { friends } = usePresence()
  const team = [{ gender: user.gender, username: user.username }, ...friends.slice(0, 3)]
  return PAD_X.map((x, i) => <group key={i} position={[x, 0, -15.5]}><Pad person={team[i]} /></group>)
}
