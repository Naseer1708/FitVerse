import { useEffect, useState } from 'react'
import Avatar from './Avatar'

// side-view poses as [x, y] for: head, shoulder, elbow, wrist, hip, knee, ankle
const stand = [[.03, .74], [0, .5], [.02, .2], [.04, -.08], [0, 0], [0, -.45], [0, -.9]]
const POSES = {
  squat: [[[.03, .74], [0, .5], [.03, .22], [.06, -.04], [0, 0], [0, -.45], [0, -.9]],
    [[.14, .24], [.05, .02], [.3, -.05], [.57, -.03], [-.2, -.45], [.22, -.5], [0, -.9]]],
  pushup: [[[.75, -.36], [.5, -.42], [.5, -.66], [.5, -.9], [.05, -.62], [-.3, -.72], [-.7, -.85]],
    [[.75, -.68], [.5, -.72], [.27, -.72], [.5, -.9], [.05, -.77], [-.3, -.8], [-.7, -.85]]],
  curl: [stand, stand.map((p, i) => i === 3 ? [.17, .4] : p)],
}
const STEPS = {
  squat: ['Stand side-on, feet shoulder width.', 'Bend knees past 100°, hips back.', 'Stand up past 160°. That counts 1 rep.'],
  pushup: ['Get side-on, body in a straight line.', 'Lower until elbows bend past 95°.', 'Push up past 155°. That counts 1 rep.'],
  curl: ['Stand side-on, arms straight.', 'Curl until the elbow bends past 55°.', 'Lower past 150°. That counts 1 rep.'],
}
const PERIOD = 3200
export const demoPose = (ex, ms) => {
  const t = (1 - Math.cos(ms / PERIOD * 2 * Math.PI)) / 2, [a, b] = POSES[ex]
  const p = a.map((q, i) => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t])
  const out = {}
  ;[[0, 0], [11, 1], [13, 2], [15, 3], [23, 4], [25, 5], [27, 6]].forEach(([id, i]) => {
    const [x, y] = p[i]
    out[id] = { x, y: -y, z: id ? -.13 : 0 }
    if (id) out[id + 1] = { x, y: -y, z: .13 }
  })
  return out
}

export default function Guide({ ex, gender }) {
  const [ms, setMs] = useState(0)
  useEffect(() => { const t = setInterval(() => setMs(performance.now()), 100); return () => clearInterval(t) }, [])
  const phase = (ms % PERIOD) / PERIOD, step = phase < .15 ? 0 : phase < .65 ? 1 : 2
  return (
    <div className="grid md:grid-cols-2 gap-4 items-center">
      <div className="stage h-80 relative"><Avatar gender={gender} demo={ex} />
        <span className="chip">Demo rep {Math.floor(ms / PERIOD) % 10 + (phase > .85 ? 1 : 0)}</span></div>
      <div><h2>How to do it</h2><ol>{STEPS[ex].map((s, i) => <li key={s} className={`step ${i === step ? 'on' : ''}`}>{i + 1}. {s}</li>)}</ol></div>
    </div>)
}
