import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { Rig } from './Avatar'
import { api } from './api'

export function usePresence() {
  const [data, setData] = useState({ friends: [] })
  useEffect(() => {
    const ping = () => api('/presence', undefined, 'POST').then(setData).catch(() => {})
    ping(); const t = setInterval(ping, 10000); return () => clearInterval(t)
  }, [])
  return data
}
export function Label({ text }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96
    const g = c.getContext('2d'); g.fillStyle = '#000a'; g.fillRect(0, 0, 512, 96)
    g.fillStyle = '#ffd9b5'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50)
    return new THREE.CanvasTexture(c)
  }, [text])
  return <sprite position={[0, 1.15, 0]} scale={[1.2, .22, 1]}><spriteMaterial map={map} /></sprite>
}
// people training around the gym: online friends take the bots' places
const SPOTS = [[2.3, -3.5, 'curl'], [-2.4, -4.5, 'squat'], [2.2, -7, 'squat'], [-2.3, -2, 'curl']]
export function Gymmates() {
  const { friends } = usePresence()
  return SPOTS.map(([x, z, demo], i) => {
    const f = friends[i]
    return <group key={i} position={[x, 0, z]} rotation={[0, x > 0 ? -.6 : .6, 0]}>
      <Rig female={f ? f.gender === 'female' : i % 2 === 0} demo={demo} style={f?.style || { top: ['#2f7bff', '#1f9d6b', '#8b5cff', '#d9465f'][i] }} />
      <Label text={f ? '● ' + f.username : 'Bot'} /></group>
  })
}
