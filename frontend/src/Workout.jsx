import { useEffect, useRef, useState } from 'react'
import { FilesetResolver, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision'
import { api } from './api'
import Avatar from './Avatar'
import { useI18n } from './i18n'
import { playAudioBase64, speakBrowserFallback, useToast } from './ui'
import { IconArrowLeft, IconDumbbell, IconVolume, IconVolumeOff, IconAward, IconSpark } from './Icons'

const EX = {
  squat: { name: 'Squats', kcal: '0.32', focus: 'Legs & Glutes', joints: [[23, 25, 27], [24, 26, 28]], bend: 100, open: 160, tip: 'Stand side-on with your whole body in view' },
  pushup: { name: 'Push-ups', kcal: '0.35', focus: 'Chest & Triceps', joints: [[11, 13, 15], [12, 14, 16]], bend: 95, open: 155, tip: 'Side view, body horizontal', flat: true },
  curl: { name: 'Bicep curls', kcal: '0.20', focus: 'Biceps & Forearms', joints: [[11, 13, 15], [12, 14, 16]], bend: 55, open: 150, tip: 'Side view, elbow in view' },
  lunge: { name: 'Lunges', kcal: '0.34', focus: 'Quads & Balance', joints: [[23, 25, 27], [24, 26, 28]], bend: 102, open: 158, tip: 'Step back cleanly, side view in frame' },
  press: { name: 'Shoulder press', kcal: '0.28', focus: 'Shoulders & Core', joints: [[11, 13, 15], [12, 14, 16]], bend: 95, open: 158, tip: 'Front view, press arms straight overhead' },
  jj: { name: 'Jumping jacks', kcal: '0.18', focus: 'Full-Body Cardio', joints: [[23, 11, 13], [24, 12, 14]], bend: 45, open: 120, tip: 'Front view, raise arms past shoulder height' },
}
const angle = (a, b, c) => {
  const d = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)) * 180 / Math.PI
  return d > 180 ? 360 - d : d
}

export default function Workout({ onSaved, gender, fixed, over, onReps }) {
  const { lang } = useI18n()
  const toast = useToast()
  const canvas = useRef(), [cam, setCam] = useState('')
  const video = useRef(), pose = useRef(null), live = useRef({ on: false, reps: 0, secs: 0 })
  const [ex, setEx] = useState(fixed || null)
  const [voiceCue, setVoiceCue] = useState(true)
  const [ui, setUi] = useState({ on: false, reps: 0, secs: 0, msg: '', done: 0, angle: 0 })
  const set = p => setUi(u => ({ ...u, ...p }))

  function stop() {
    live.current.on = false; pose.current = null
    video.current?.srcObject?.getTracks().forEach(t => t.stop())
  }
  useEffect(() => stop, [])
  useEffect(() => { if (over && live.current.on) finish() }, [over])
  useEffect(() => { onReps?.(ui.reps) }, [ui.reps])

  function triggerCue(reps) {
    if (!voiceCue || reps === 0 || reps % 5 !== 0) return
    const text = `Awesome! ${reps} reps completed. Keep your form sharp!`
    api('/voice/cue', { text, language: lang })
      .then(r => { if (!playAudioBase64(r.audio)) speakBrowserFallback(r.text || text, lang) })
      .catch(() => speakBrowserFallback(text, lang))
  }

  async function start() {
    const s = live.current = { on: true, reps: 0, secs: 0, bent: false, smooth: null, lastRep: 0, prev: 0 }
    set({ on: true, reps: 0, secs: 0, done: 0, msg: 'Loading pose model & waking avatar…' })
    try {
      const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm')
      const model = await PoseLandmarker.createFromOptions(files, {
        runningMode: 'VIDEO',
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task',
        },
      })
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } })
      if (!s.on) { model.close(); return stream.getTracks().forEach(t => t.stop()) }
      const v = video.current, cfg = EX[ex]
      v.srcObject = stream; await v.play()
      const loop = now => {
        if (!s.on) return model.close()
        const found = model.detectForVideo(v, now), p = found.landmarks[0], w = found.worldLandmarks[0]
        pose.current = w ? w.map((q, i) => { const o = pose.current?.[i] || q; return { x: (o.x + q.x) / 2, y: (o.y + q.y) / 2, z: (o.z + q.z) / 2 } }) : null
        let msg = 'Step into the frame', curAngle = 0
        const c = canvas.current
        if (c) {
          const g = c.getContext('2d')
          c.width = v.videoWidth; c.height = v.videoHeight
          if (p) {
            const seen = p.map(q => q.visibility > 0.5 ? q : { ...q, x: -1, y: -1 }), draw = new DrawingUtils(g)
            draw.drawConnectors(seen, PoseLandmarker.POSE_CONNECTIONS, { color: '#2ce6a8', lineWidth: 4 })
            draw.drawLandmarks(seen.filter(q => q.x >= 0), { color: '#ffb547', radius: 4 })
          }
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
            curAngle = Math.round(s.smooth)
            if (ex === 'jj') {
              if (s.smooth > cfg.open) s.bent = true
              if (s.bent && s.smooth < cfg.bend && now - s.lastRep > 500) {
                s.reps++; s.bent = false; s.lastRep = now; navigator.vibrate?.(50); triggerCue(s.reps)
              }
            } else {
              if (s.smooth < cfg.bend) s.bent = true
              if (s.bent && s.smooth > cfg.open && now - s.lastRep > 700) {
                s.reps++; s.bent = false; s.lastRep = now; navigator.vibrate?.(60); triggerCue(s.reps)
              }
            }
            msg = s.bent ? 'Great depth — finish the rep!' : 'Move with control!'
          }
        }
        s.prev = now
        set({ reps: s.reps, secs: Math.round(s.secs), msg, angle: curAngle })
        requestAnimationFrame(loop)
      }
      requestAnimationFrame(loop)
    } catch (e) {
      stop()
      set({ on: false, msg: 'Could not start the camera: ' + e.message })
    }
  }

  async function finish() {
    const { reps, secs } = live.current
    stop()
    try {
      if (reps) {
        await api('/workouts', { exercise: ex, reps, seconds: Math.max(Math.ceil(secs), reps) })
        toast(`Saved ${reps} ${EX[ex].name}! +${reps} XP`)
      }
      set({ on: false, done: reps, msg: reps ? '' : 'No reps yet. Try again!' })
      onSaved?.()
    } catch (e) {
      set({ on: false, msg: e.message })
    }
  }

  if (!ex) {
    return (
      <section className="!bg-transparent !border-0 !shadow-none !p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="!m-0 !text-2xl flex items-center gap-2"><IconDumbbell size={22} className="text-gold" /> Pick Your Workout (6 Exercises)</h2>
          <span className="badge emerald"><i className="live-dot" />On-Device Camera Privacy</span>
        </div>
        <div className="picks">
          {Object.entries(EX).map(([k, v]) => (
            <button key={k} className="pick card-accent" onClick={() => { setUi({ on: false, reps: 0, secs: 0, msg: '', done: 0, angle: 0 }); setEx(k) }}>
              <div className="stage"><Avatar gender={gender} demo={k} /></div>
              <div className="pick-body">
                <div className="flex items-center justify-between mb-1">
                  <b>{v.name}</b>
                  <span className="badge gold">{v.kcal} kcal/rep</span>
                </div>
                <span className="badge violet !text-[10px] mb-2">{v.focus}</span>
                <small>{v.tip}</small>
              </div>
            </button>
          ))}
        </div>
      </section>
    )
  }

  return (
    <div className="arena">
      <div className={`cam ${cam}`} style={{ display: ui.on ? '' : 'none' }}>
        <div className="view"><video ref={video} muted playsInline /><canvas ref={canvas} /></div>
        <nav>
          <button onClick={() => setCam(cam === 'big' ? '' : 'big')}>{cam === 'big' ? 'Smaller' : 'Bigger'}</button>
          <button onClick={() => setCam(cam === 'min' ? '' : 'min')}>{cam === 'min' ? 'Show cam' : 'Hide'}</button>
        </nav>
      </div>
      <div className="arena-stage"><Avatar gender={gender} pose={pose} demo={ui.on ? null : ex} /></div>
      <header>
        <button className="btn-ghost !py-2 !px-4 !text-xs" onClick={() => { stop(); setUi(u => ({ ...u, on: false })); setEx(null) }}>
          <IconArrowLeft size={15} /> Back
        </button>
        <div className="badge gold !text-sm"><IconDumbbell size={15} /> {EX[ex].name}</div>
        <div className="flex items-center gap-2">
          <button className={`badge cursor-pointer ${voiceCue ? 'violet' : ''}`} onClick={() => setVoiceCue(v => !v)}>
            {voiceCue ? <><IconVolume size={14} /> AI Voice On</> : <><IconVolumeOff size={14} /> Voice Off</>}
          </button>
          <span className={`badge ${ui.on ? 'emerald' : ''}`}>{ui.on ? 'Live' : 'Demo'}</span>
        </div>
      </header>
      {ui.on && (
        <div className="hud">
          <span key={ui.reps} className="count">{ui.reps}</span>
          <div className="badge gold mt-1">{ui.secs}s {ui.angle > 0 ? `· ${ui.angle}°` : ''}</div>
        </div>
      )}
      {ui.done > 0 && (
        <div className="fixed inset-0 z-10 grid place-items-center pointer-events-none" role="status">
          <div className="panel glow-card text-center !px-8 !py-6">
            <IconAward size={44} className="text-gold mx-auto mb-2" />
            <b className="text-3xl font-extrabold text-gradient block">+{ui.done} XP Earned!</b>
          </div>
        </div>
      )}
      <footer>
        <p role="status" className="text-sm font-semibold text-white/90 bg-black/55 backdrop-blur px-4 py-1.5 rounded-full border border-white/15 inline-flex items-center gap-2">
          <IconSpark size={14} className="text-gold" /> {ui.msg || (ui.on ? '' : EX[ex].tip + '. Voice cues speak every 5 reps.')}
        </p>
        <button className={ui.on ? 'btn-emerald !px-9 !py-3.5 !text-base' : 'btn !px-9 !py-3.5 !text-base'} onClick={ui.on ? finish : start}>
          {ui.on ? 'Finish & Save' : 'Start Camera Workout'}
        </button>
      </footer>
    </div>
  )
}
