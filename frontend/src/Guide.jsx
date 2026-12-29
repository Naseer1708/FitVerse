import { useEffect, useState } from 'react'
import Avatar from './Avatar'

// side/front-view poses as [x, y] for: head, shoulder, elbow, wrist, hip, knee, ankle
const stand = [[0.03, 0.72], [0, 0.48], [0.02, 0.2], [0.04, -0.06], [0, 0], [0, -0.45], [0, -0.9]]
const POSES = {
  squat: [
    [[0.03, 0.72], [0, 0.48], [0.03, 0.22], [0.08, -0.02], [0, 0], [0, -0.45], [0, -0.9]],
    [[0.14, 0.24], [0.05, 0.02], [0.3, -0.05], [0.56, -0.03], [-0.2, -0.44], [0.22, -0.49], [0, -0.9]],
  ],
  pushup: [
    [[0.75, -0.34], [0.5, -0.4], [0.5, -0.65], [0.5, -0.9], [0.05, -0.62], [-0.3, -0.72], [-0.7, -0.85]],
    [[0.75, -0.66], [0.5, -0.7], [0.27, -0.7], [0.5, -0.9], [0.05, -0.77], [-0.3, -0.8], [-0.7, -0.85]],
  ],
  curl: [
    stand,
    stand.map((p, i) => (i === 3 ? [0.18, 0.4] : i === 2 ? [0.08, 0.16] : p)),
  ],
  lunge: [
    stand,
    [[0.08, 0.48], [0.05, 0.26], [0.06, 0.02], [0.08, -0.18], [0.02, -0.2], [0.28, -0.48], [0.28, -0.9]],
  ],
  press: [
    [[0.02, 0.72], [0, 0.48], [0.14, 0.4], [0.14, 0.62], [0, 0], [0, -0.45], [0, -0.9]],
    [[0.02, 0.72], [0, 0.48], [0.06, 0.7], [0.05, 1.02], [0, 0], [0, -0.45], [0, -0.9]],
  ],
  jj: [
    [[0, 0.72], [0, 0.48], [0.08, 0.2], [0.12, -0.06], [0, 0], [0.04, -0.45], [0.05, -0.9]],
    [[0, 0.8], [0, 0.56], [0.24, 0.78], [0.16, 1.08], [0, 0.08], [0.2, -0.4], [0.3, -0.84]],
  ],
}

const STEPS = {
  squat: ['Stand side-on, feet shoulder width.', 'Bend knees past 100°, hips back.', 'Drive up past 160°. That counts 1 rep.'],
  pushup: ['Side view, body in a straight line.', 'Lower until elbows bend past 95°.', 'Push up past 155°. That counts 1 rep.'],
  curl: ['Stand side-on, arms straight.', 'Curl until elbow bends past 55°.', 'Lower past 150°. That counts 1 rep.'],
  lunge: ['Stand tall, chest lifted.', 'Step back and bend front knee past 100°.', 'Push back to standing. That counts 1 rep.'],
  press: ['Hold hands at shoulder height.', 'Press straight overhead past 155°.', 'Lower elbows back down to 90°.'],
  jj: ['Start tall, arms by your sides.', 'Jump feet out and raise arms overhead.', 'Return to start smoothly.'],
}

const PERIOD = 3000
export const demoPose = (ex, ms) => {
  const key = POSES[ex] ? ex : 'squat'
  const t = (1 - Math.cos((ms / PERIOD) * 2 * Math.PI)) / 2
  const [a, b] = POSES[key]
  const p = a.map((q, i) => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t])
  const out = {}
  const pairs = [[0, 0], [11, 1], [13, 2], [15, 3], [23, 4], [25, 5], [27, 6]]
  pairs.forEach(([id, i]) => {
    const [x, y] = p[i]
    if (key === 'jj') {
      out[id] = { x: id ? -x : 0, y: -y, z: 0 }
      if (id) out[id + 1] = { x, y: -y, z: 0 }
    } else if (key === 'lunge') {
      out[id] = { x, y: -y, z: id ? -0.14 : 0 }
      if (id) {
        const backX = i >= 5 ? -x * 0.85 : x
        out[id + 1] = { x: backX, y: i === 5 ? -y * 0.82 : -y, z: 0.14 }
      }
    } else {
      out[id] = { x, y: -y, z: id ? -0.14 : 0 }
      if (id) out[id + 1] = { x, y: -y, z: 0.14 }
    }
  })
  return out
}

export default function Guide({ ex, gender }) {
  const [ms, setMs] = useState(0)
  useEffect(() => { const t = setInterval(() => setMs(performance.now()), 100); return () => clearInterval(t) }, [])
  const phase = (ms % PERIOD) / PERIOD
  const step = phase < 0.15 ? 0 : phase < 0.65 ? 1 : 2
  const list = STEPS[ex] || STEPS.squat
  return (
    <div className="grid md:grid-cols-2 gap-4 items-center">
      <div className="stage h-80 relative">
        <Avatar gender={gender} demo={ex} />
        <span className="badge gold absolute top-3 left-3">Demo Rep {(Math.floor(ms / PERIOD) % 10) + (phase > 0.85 ? 1 : 0)}</span>
      </div>
      <div>
        <h2>How to do it</h2>
        <ol className="space-y-2">
          {list.map((s, i) => (
            <li key={s} className={`p-3 rounded-xl border ${i === step ? 'border-[#ffb547] bg-[#ffb547]/10 text-white font-semibold' : 'border-white/10 text-mute'}`}>
              {i + 1}. {s}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
