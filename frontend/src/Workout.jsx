import { useEffect, useRef, useState } from 'react'
import { FilesetResolver, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision'
import { api } from './api'
import Avatar from './Avatar'
import Guide from './Guide'

// joints: [left triple, right triple]; rep = angle goes past "bend", then back past "open"
const EX = {
  squat: { name: 'Squats', joints: [[23, 25, 27], [24, 26, 28]], bend: 100, open: 160, tip: 'Side view, whole body visible.' },
  pushup: { name: 'Push-ups', joints: [[11, 13, 15], [12, 14, 16]], bend: 95, open: 155, tip: 'Side view, body horizontal.', flat: true },
  curl: { name: 'Bicep curls', joints: [[11, 13, 15], [12, 14, 16]], bend: 55, open: 150, tip: 'Side view, elbow visible.' },
}
const angle = (a, b, c) => {
  const d = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180 / Math.PI
  return d > 180 ? 360 - d : d
}

export default function Workout({ onSaved, gender }) {
  const pose = useRef(null)
  const video = useRef(), canvas = useRef(), live = useRef({ on: false })
  const [ex, setEx] = useState('squat')
  const [ui, setUi] = useState({ on: false, reps: 0, secs: 0, msg: '' })
  const set = p => setUi(u => ({ ...u, ...p }))
  function stop() {
    live.current.on = false
    pose.current = null
    video.current?.srcObject?.getTracks().forEach(t => t.stop())
  }
  useEffect(() => stop, [])

  async function start() {
    const s = live.current = { on: true, reps: 0, secs: 0, bent: false, smooth: null, lastRep: 0, prev: 0 }
    set({ on: true, reps: 0, secs: 0, msg: 'Loading camera and pose model…' })
    try {
      const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm')
      const model = await PoseLandmarker.createFromOptions(files, { runningMode: 'VIDEO', baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task' } })
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } })
      if (!s.on) return stream.getTracks().forEach(t => t.stop())
      video.current.srcObject = stream; await video.current.play()
      const g = canvas.current.getContext('2d'), draw = new DrawingUtils(g), cfg = EX[ex]
      const loop = now => {
        if (!s.on) return model.close()
        const v = video.current
        canvas.current.width = v.videoWidth; canvas.current.height = v.videoHeight
        const found = model.detectForVideo(v, now), p = found.landmarks[0]
        const w = found.worldLandmarks[0]
        pose.current = w ? w.map((q, i) => { const o = pose.current?.[i] || q; return { x: (o.x + q.x) / 2, y: (o.y + q.y) / 2, z: (o.z + q.z) / 2, visibility: q.visibility } }) : null
        let msg = 'Step into the frame'
        if (p) {
          draw.drawConnectors(p, PoseLandmarker.POSE_CONNECTIONS, { color: '#3566ff' })
          draw.drawLandmarks(p, { color: '#ffc44d', radius: 3 })
          const vis = j => Math.min(...j.map(i => p[i].visibility))
          const j = cfg.joints.reduce((a, b) => vis(a) >= vis(b) ? a : b)
          const flat = !cfg.flat || Math.abs(p[11].x - p[23].x) * v.videoWidth > Math.abs(p[11].y - p[23].y) * v.videoHeight
          if (vis(j) < 0.6) { msg = 'Move so your joints are clearly visible'; s.bent = false }
          else if (!flat) { msg = 'Get into push-up position'; s.bent = false }
          else {
            if (s.prev) s.secs += Math.min(now - s.prev, 500) / 1000
            const px = i => ({ x: p[i].x * v.videoWidth, y: p[i].y * v.videoHeight })
            const a = angle(...j.map(px))
            s.smooth = s.smooth == null ? a : s.smooth * 0.6 + a * 0.4
            if (s.smooth < cfg.bend) s.bent = true
            if (s.bent && s.smooth > cfg.open && now - s.lastRep > 800) { s.reps++; s.bent = false; s.lastRep = now }
            msg = s.bent ? 'Good depth, now return' : 'Tracking'
          }
        }
        if (p) msg += ` · tracking ${Math.round(p.slice(11, 29).reduce((sum, q) => sum + q.visibility, 0) / 18 * 100)}%`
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
      set({ on: false, msg: reps ? `Saved ${reps} reps` : 'No reps to save' }); onSaved()
    } catch (e) { set({ on: false, msg: e.message }) }
  }

  return (
    <section className="mt-8 space-y-3"><h2 className="text-xl">Camera workout</h2>
      <select className="field" value={ex} disabled={ui.on} onChange={e => setEx(e.target.value)}>
        {Object.entries(EX).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select>
      <p>{EX[ex].tip} Video stays on your device.</p>
      {!ui.on && <Guide ex={ex} gender={gender} />}
      <div className="grid md:grid-cols-2 gap-3"><div className="relative self-start"><video ref={video} muted playsInline className="w-full" />
        <canvas ref={canvas} className="absolute inset-0 w-full h-full" /></div>
        <div className="h-96 stage"><Avatar gender={gender} pose={pose} /></div></div>
      <p className="num text-3xl">{ui.reps} reps, {ui.secs}s</p><p role="status">{ui.msg}</p>
      <button className="btn" onClick={ui.on ? finish : start}>{ui.on ? 'Finish and save' : 'Start camera'}</button>
    </section>)
}
