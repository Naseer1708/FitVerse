import { useEffect, useRef, useState } from 'react'
import { FilesetResolver, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision'
import { api } from './api'
import Avatar from './Avatar'
import Guide from './Guide'

// joints: [left triple, right triple]; rep = angle goes past "bend", then back past "open"
const EX = {
  squat: { name: 'Squats', icon: '🦵', joints: [[23, 25, 27], [24, 26, 28]], bend: 100, open: 160, tip: 'Stand side-on with your whole body in view' },
  pushup: { name: 'Push-ups', icon: '💪', joints: [[11, 13, 15], [12, 14, 16]], bend: 95, open: 155, tip: 'Side view, body horizontal', flat: true },
  curl: { name: 'Bicep curls', icon: '🏋️', joints: [[11, 13, 15], [12, 14, 16]], bend: 55, open: 150, tip: 'Side view, elbow in view' },
}
const angle = (a, b, c) => {
  const d = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180 / Math.PI
  return d > 180 ? 360 - d : d
}

export default function Workout({ onSaved, gender, fixed, over, onReps }) {
  const canvas = useRef(), [cam, setCam] = useState('')
  const video = useRef(), pose = useRef(null), live = useRef({ on: false })
  const [ex, setEx] = useState(fixed || null)
  const [ui, setUi] = useState({ on: false, reps: 0, secs: 0, msg: '', done: 0 })
  const set = p => setUi(u => ({ ...u, ...p }))
  function stop() {
    live.current.on = false; pose.current = null
    video.current?.srcObject?.getTracks().forEach(t => t.stop())
  }
  useEffect(() => stop, [])
  useEffect(() => { if (over && live.current.on) finish() }, [over])
  useEffect(() => { onReps?.(ui.reps) }, [ui.reps])

  async function start() {
    const s = live.current = { on: true, reps: 0, secs: 0, bent: false, smooth: null, lastRep: 0, prev: 0 }
    set({ on: true, reps: 0, secs: 0, done: 0, msg: 'Waking up your avatar…' })
    try {
      const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm')
      const model = await PoseLandmarker.createFromOptions(files, { runningMode: 'VIDEO', baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task' } })
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } })
      if (!s.on) { model.close(); return stream.getTracks().forEach(t => t.stop()) }
      const v = video.current, cfg = EX[ex]
      v.srcObject = stream; await v.play()
      const loop = now => {
        if (!s.on) return model.close()
        const found = model.detectForVideo(v, now), p = found.landmarks[0], w = found.worldLandmarks[0]
        pose.current = w ? w.map((q, i) => { const o = pose.current?.[i] || q; return { x: (o.x + q.x) / 2, y: (o.y + q.y) / 2, z: (o.z + q.z) / 2 } }) : null
        let msg = 'Step into the frame'
        const c = canvas.current, g = c.getContext('2d')
        c.width = v.videoWidth; c.height = v.videoHeight
        if (p) {
          const seen = p.map(q => q.visibility > .5 ? q : { ...q, x: -1, y: -1 }), draw = new DrawingUtils(g)
          draw.drawConnectors(seen, PoseLandmarker.POSE_CONNECTIONS, { color: '#3ddc97', lineWidth: 4 })
          draw.drawLandmarks(seen.filter(q => q.x >= 0), { color: '#ffd666', radius: 4 })
        }
        if (p) {
          const vis = j => Math.min(...j.map(i => p[i].visibility))
          const j = cfg.joints.reduce((a, b) => vis(a) >= vis(b) ? a : b)
          const flat = !cfg.flat || Math.abs(p[11].x - p[23].x) * v.videoWidth > Math.abs(p[11].y - p[23].y) * v.videoHeight
          if (vis(j) < 0.6) { msg = cfg.tip; s.bent = false }
          else if (!flat) { msg = 'Get into push-up position'; s.bent = false }
          else {
            if (s.prev) s.secs += Math.min(now - s.prev, 500) / 1000
            const a = angle(...j.map(i => ({ x: p[i].x * v.videoWidth, y: p[i].y * v.videoHeight })))
            s.smooth = s.smooth == null ? a : s.smooth * 0.6 + a * 0.4
            if (s.smooth < cfg.bend) s.bent = true
            if (s.bent && s.smooth > cfg.open && now - s.lastRep > 800) { s.reps++; s.bent = false; s.lastRep = now; navigator.vibrate?.(60) }
            msg = s.bent ? 'Great depth, now return!' : 'Go!'
          }
        }
        s.prev = now
        set({ reps: s.reps, secs: Math.round(s.secs), msg })
        requestAnimationFrame(loop)
      }
      requestAnimationFrame(loop)
    } catch (e) { stop(); set({ on: false, msg: 'Could not start the camera: ' + e.message }) }
  }

  async function finish() {
    const { reps, secs } = live.current
    stop()
    try {
      if (reps) await api('/workouts', { exercise: ex, reps, seconds: Math.max(Math.ceil(secs), reps) })
      set({ on: false, done: reps, msg: reps ? '' : 'No reps yet. Try again!' }); onSaved()
    } catch (e) { set({ on: false, msg: e.message }) }
  }

  if (!ex) return (
    <section><h2>Pick your challenge</h2><div className="picks">
      {Object.entries(EX).map(([k, v]) => <button key={k} className="pick" onClick={() => { setUi({ on: false, reps: 0, secs: 0, msg: '', done: 0 }); setEx(k) }}>
        <div className="stage"><Avatar gender={gender} demo={k} /></div><b>{v.name}</b><small>{v.tip}</small></button>)}</div></section>)

  return (
    <div className="arena">
      <div className={`cam ${cam}`} style={{ display: ui.on ? '' : 'none' }}>
        <div className="view"><video ref={video} muted playsInline /><canvas ref={canvas} /></div>
        <nav><button onClick={() => setCam(cam === 'big' ? '' : 'big')}>{cam === 'big' ? 'Smaller' : 'Bigger'}</button><button onClick={() => setCam(cam === 'min' ? '' : 'min')}>{cam === 'min' ? 'Show camera' : 'Hide'}</button></nav></div>
      <div className="arena-stage"><Avatar gender={gender} pose={pose} demo={ui.on ? null : ex} /></div>
      <header><button className="chunk light" onClick={() => { stop(); setUi(u => ({ ...u, on: false })); setEx(null) }}>← Back</button>
        <b>{EX[ex].icon} {EX[ex].name}</b><span>{ui.on ? '● Camera on' : 'Demo'}</span></header>
      {ui.on && <div className="hud"><span key={ui.reps} className="count">{ui.reps}</span><small>reps · {ui.secs}s</small></div>}
      {ui.done > 0 && <div className="cheer" role="status">{['🎉', '⭐', '🔥', '💪', '🎊', '✨'].map((c, i) => <i key={i} style={{ left: `${8 + i * 16}%`, animationDelay: `${i * .15}s` }}>{c}</i>)}<b>+{ui.done} points!</b></div>}
      <footer><p role="status">{ui.msg || (ui.on ? '' : EX[ex].tip + '. Your video stays on this device.')}</p>
        <button className="chunk" onClick={ui.on ? finish : start}>{ui.on ? 'Finish' : 'Start workout'}</button></footer>
    </div>)
}
