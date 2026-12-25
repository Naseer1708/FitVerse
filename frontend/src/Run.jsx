import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from './api'

export default function Run() {
  const box = useRef(), r = useRef({ points: [], seg: 0 })
  const [state, setState] = useState('idle'), [km, setKm] = useState(0), [msg, setMsg] = useState('')
  const [history, setHistory] = useState([])
  const load = () => api('/runs').then(setHistory).catch(e => setMsg(e.message))
  const stopGps = () => navigator.geolocation.clearWatch(r.current.watch)
  useEffect(() => {
    const map = r.current.map = L.map(box.current).setView([20.6, 79], 4)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map)
    load()
    return () => { stopGps(); map.remove() }
  }, [])
  function watch() {
    const s = r.current; s.seg++; s.line = L.polyline([], { color: '#3566ff', weight: 5 }).addTo(s.map)
    setState('running'); setMsg('Waiting for GPS…')
    s.watch = navigator.geolocation.watchPosition(({ coords: c, timestamp }) => {
      if (c.accuracy > 30) return setMsg(`Weak GPS (±${Math.round(c.accuracy)} m)`)
      const at = L.latLng(c.latitude, c.longitude), last = s.points.at(-1)
      if (last?.[3] === s.seg) {
        const d = at.distanceTo([last[0], last[1]])
        if (d < 3) return
        if (d / (timestamp / 1000 - last[2]) <= 12) setKm(k => k + d / 1000)
      }
      s.points.push([c.latitude, c.longitude, timestamp / 1000, s.seg])
      s.line.addLatLng(at); s.map.setView(at, 17); setMsg(`GPS ±${Math.round(c.accuracy)} m`)
    }, e => setMsg('GPS error: ' + e.message), { enableHighAccuracy: true })
  }
  async function finish() {
    stopGps()
    try {
      const out = await api('/runs', { points: r.current.points })
      setMsg(`Saved ${(out.metres / 1000).toFixed(2)} km`)
    } catch (e) { setState('paused'); return setMsg(e.message) }
    r.current.points = []; setState('idle'); load()
  }
  const discard = () => { r.current.points = []; setKm(0); setState('idle'); setMsg('Run discarded') }
  return (
    <section className="mt-6 space-y-3"><h2 className="text-xl">Outdoor run</h2>
      <div ref={box} className="h-80 isolate" /><p className="num text-3xl">{km.toFixed(2)} km</p><p role="status">{msg}</p>
      <div className="flex gap-2">
        {state === 'idle' && <button className="btn" onClick={() => { setKm(0); watch() }}>Start run</button>}
        {state === 'running' && <button className="btn" onClick={() => { stopGps(); setState('paused') }}>Pause</button>}
        {state === 'paused' && <><button className="btn" onClick={watch}>Resume</button><button className="underline" onClick={discard}>Discard</button></>}
        {state !== 'idle' && <button className="btn" onClick={finish}>Finish</button>}
      </div>
      <p>Keep this screen open while you run. Your route is visible only to you.</p>
      <ul>{history.map(h => <li key={h.id}>{new Date(h.date).toLocaleDateString()}: {(h.metres / 1000).toFixed(2)} km, {h.metres > 0 ? (h.seconds / 60 / (h.metres / 1000)).toFixed(1) : '0.0'} min/km</li>)}</ul>
    </section>)
}
