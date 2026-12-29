import { useEffect } from 'react'
import Logo from './Logo'

// entrance animation; stays up while loading, leaves on its own when onEnd is given
export default function Portal({ onEnd }) {
  useEffect(() => { if (!onEnd) return; const t = setTimeout(onEnd, 2800); return () => clearTimeout(t) }, [])
  return (
    <div className={`portal ${onEnd ? 'leaving' : ''}`} role="status">
      {Array.from({ length: 18 }, (_, i) => <i key={i} className="streak-line" style={{ '--r': `${i * 20}deg`, animationDelay: `${(i % 6) * .12}s` }} />)}
      {[0, 1, 2].map(i => <span key={i} className="ring" style={{ animationDelay: `${i * .45}s` }} />)}
      <div className="core"><Logo size={130} /><b>FITVERSE</b><small>Entering your arena</small></div>
    </div>)
}
