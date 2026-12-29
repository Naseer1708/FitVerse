import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import '@maplibre/maplibre-gl-leaflet'
import { api } from './api'

const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const pace = (s, km) => km > .02 ? clock(s / km) : '–:––'

export default function Run() {
  const box = useRef(), wrap = useRef(), r = useRef({ points: [], seg: 0, km: 0, secs: 0 })
  const [state, setState] = useState('idle'), [live, setLive] = useState({ km: 0, secs: 0, now: '–:––' }), [msg, setMsg] = useState('Ready')
  const [history, setHistory] = useState([])
  const load = () => api('/runs').then(setHistory).catch(e => setMsg(e.message))
  const stopGps = () => { navigator.geolocation.clearWatch(r.current.watch); clearInterval(r.current.timer) }
  const dot = (at, color) => L.circleMarker(at, { radius: 8, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 }).addTo(r.current.layer)
  const locate = () => navigator.geolocation.getCurrentPosition(p => r.current.map?.setView([p.coords.latitude, p.coords.longitude], 17), e => setMsg('Location: ' + e.message))
  useEffect(() => {
    const map = r.current.map = L.map(box.current, { zoomControl: false }).setView([20.6, 79], 5)
    L.maplibreGL({ style: 'https://tiles.openfreemap.org/styles/liberty' }).addTo(map)
    map.attributionControl.addAttribution('OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors')
    L.control.zoom({ position: 'topright' }).addTo(map)
    r.current.layer = L.layerGroup().addTo(map)
    load(); locate()
    return () => { stopGps(); r.current.map = null; map.remove() }
  }, [])
  function start() {
    const s = r.current; s.seg++
    const casing = L.polyline([], { color: '#fff', weight: 11 }).addTo(s.layer), line = L.polyline([], { color: '#16b86a', weight: 6 }).addTo(s.layer)
    let here
    setState('running'); setMsg('Waiting for GPS…')
    s.timer = setInterval(() => { s.secs++; setLive(v => ({ ...v, secs: s.secs })) }, 1000)
    s.watch = navigator.geolocation.watchPosition(({ coords: c, timestamp }) => {
      if (c.accuracy > 30) return setMsg(`Weak GPS ±${Math.round(c.accuracy)} m`)
      const at = L.latLng(c.latitude, c.longitude), last = s.points.at(-1), t = timestamp / 1000
      if (last?.[3] === s.seg) {
        const d = at.distanceTo([last[0], last[1]])
        if (d < 3 || d / (t - last[2]) > 12) return
        s.km += d / 1000
      }
      s.points.push([c.latitude, c.longitude, t, s.seg])
      if (s.points.length === 1) dot(at, '#16b86a')
      casing.addLatLng(at); line.addLatLng(at); here?.remove(); here = dot(at, '#2f7bff'); s.map.setView(at, Math.max(s.map.getZoom(), 17))
      const old = s.points.find(p => p[3] === s.seg && t - p[2] <= 30), m = old ? at.distanceTo([old[0], old[1]]) : 0
      setLive(v => ({ ...v, km: s.km, now: m > 10 ? clock((t - old[2]) / m * 1000) : '–:––' })); setMsg(`GPS ±${Math.round(c.accuracy)} m`)
    }, e => setMsg('GPS error: ' + e.message), { enableHighAccuracy: true, maximumAge: 0 })
  }
  const clear = () => { r.current.layer.clearLayers(); Object.assign(r.current, { points: [], km: 0, secs: 0 }); setLive({ km: 0, secs: 0, now: '–:––' }) }
  async function finish() {
    stopGps()
    try {
      const out = await api('/runs', { points: r.current.points })
      const end = r.current.points.at(-1); dot([end[0], end[1]], '#e5484d')
      setMsg(`Saved ${((out.metres ?? r.current.km * 1000) / 1000).toFixed(2)} km`); r.current.points = []; setState('idle'); load()
    } catch (e) { setState('paused'); setMsg(e.message) }
  }
  const stats = [['Duration', clock(live.secs)], ['Current pace', live.now], ['Average pace', pace(live.secs, live.km)], ['Est. kcal', Math.round(live.km * 70)]]
  return (
    <section ref={wrap} className="run"><div className="flex justify-between"><h2>Outdoor run</h2><p role="status">{msg}</p></div>
      <div className="relative"><div ref={box} className="runmap isolate" />
        <div className="map-tools"><button onClick={locate}>◎ Locate</button><button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : wrap.current.requestFullscreen?.())}>⛶ Full screen</button></div></div>
      <div className="runsheet"><p className="num big">{live.km.toFixed(2)}<small> km</small></p>
        <div className="grid grid-cols-4 gap-2">{stats.map(([l, v]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
        <div className="flex justify-center gap-3 mt-3">
          {state === 'idle' && <button className="go" onClick={() => { clear(); start() }}>Start</button>}
          {state === 'running' && <button className="go" onClick={() => { stopGps(); setState('paused') }}>Pause</button>}
          {state === 'paused' && <button className="go" onClick={start}>Resume</button>}
          {state !== 'idle' && <button className="go stop" onClick={finish}>Finish</button>}
          {state === 'paused' && <button className="underline" onClick={() => { clear(); setState('idle') }}>Discard</button>}</div></div>
      <p>Keep this screen open while you run. Your route is private.</p>
      <ul>{history.map((h, i) => <li key={h.id ?? i}>{h.date || h.created_at ? new Date(h.date || h.created_at).toLocaleDateString() + ': ' : ''}{(h.metres / 1000).toFixed(2)} km</li>)}</ul>
    </section>)
}
