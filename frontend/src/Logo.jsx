// FitVerse mark: hexagon arena, an F, and a level-up arrow
export default function Logo({ size = 34 }) {
  return (
    <svg className="fvlogo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="fvg" x2="1" y2="1"><stop stopColor="#ffd27a" /><stop offset=".55" stopColor="#ff7a1a" /><stop offset="1" stopColor="#8b5cff" /></linearGradient></defs>
      <path className="hex" d="M32 2 58 17v30L32 62 6 47V17z" fill="url(#fvg)" />
      <path className="ef" pathLength="1" d="M23 48V18h22M23 32h16" fill="none" stroke="#14112a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path className="up" d="M41 44l6-7 6 7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>)
}
