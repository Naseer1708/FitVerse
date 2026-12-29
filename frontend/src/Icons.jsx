// Bespoke geometric SVG icon system — zero emojis across FitVerse
const S = ({ size = 20, className = '', strokeWidth = 1.9, children, viewBox = '0 0 24 24' }) => (
  <svg
    width={size}
    height={size}
    viewBox={viewBox}
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`fv-icon ${className}`}
    aria-hidden="true"
  >
    {children}
  </svg>
)

export const IconHome = p => <S {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" /></S>
export const IconDumbbell = p => <S {...p}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></S>
export const IconSwords = p => <S {...p}><path d="m14.5 17.5 3 3 3-3-3-3M3 3l14.5 14.5M9.5 17.5l-3 3-3-3 3-3M21 3 6.5 17.5" /></S>
export const IconRun = p => <S {...p}><circle cx="15" cy="4.5" r="2" /><path d="m6 15 3.5-3.5 3.5 2L16 9m-9 6 2 5m4-7 4 1 1 5m-8-10 3-2 3 2" /></S>
export const IconMic = p => <S {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7" /></S>
export const IconPlan = p => <S {...p}><rect x="4" y="4" width="16" height="17" rx="3" /><path d="M8 2v4M16 2v4M4 10h16M8.5 14.5l2 2 5-4.5" /></S>
export const IconChat = p => <S {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 4V5.5Z" /><path d="M8 8.5h8M8 12h5" /></S>
export const IconTrophy = p => <S {...p}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" /></S>
export const IconUsers = p => <S {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16.5 14.2a5 5 0 0 1 5 5.3" /></S>
export const IconNutrition = p => <S {...p}><path d="M4 12a8 8 0 0 0 16 0H4Z" /><path d="M8 12c0-3 1.8-6 4-7 2.2 1 4 4 4 7" /><path d="M12 5V3" /></S>
export const IconAvatar = p => <S {...p}><circle cx="12" cy="8" r="4" /><path d="M4 20.5a8 8 0 0 1 16 0" /></S>
export const IconChart = p => <S {...p}><path d="M4 20V10M10 20V4M16 20v-7M21 20H3" /></S>
export const IconBolt = p => <S {...p}><path d="M13 2 4.5 13H11l-1 9 9.5-11H13l1-9Z" /></S>
export const IconBell = p => <S {...p}><path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9Z" /><path d="M9.8 20a2.3 2.3 0 0 0 4.4 0" /></S>
export const IconGrid = p => <S {...p}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></S>
export const IconShield = p => <S {...p}><path d="M12 3 4 6.5v5.5c0 4.8 3.3 8 8 9 4.7-1 8-4.2 8-9V6.5L12 3Z" /><path d="m9 12 2 2 4-4" /></S>
export const IconFlame = p => <S {...p}><path d="M12 2c2.5 3 5.5 6.3 5.5 10.5A5.5 5.5 0 1 1 6.5 12.5c0-1.7.7-3.4 1.8-4.8-.1 1.6.7 2.8 1.9 3.3C10 8 10.6 5.2 12 2Z" /></S>
export const IconCrown = p => <S {...p}><path d="M3 18 5 7l4.5 4L12 5l2.5 6L19 7l2 11H3Z" /><path d="M5 21h14" /></S>
export const IconHeartPulse = p => <S {...p}><path d="M12 20.5S4 15.2 4 9.2A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.2c0 6-8 11.3-8 11.3Z" /><path d="M7.5 11.5h2l1.5-2.5 2 5 1.5-2.5h2" /></S>
export const IconStethoscope = p => <S {...p}><path d="M5 4v5a4 4 0 0 0 8 0V4M9 13v3a4 4 0 0 0 8 0v-2" /><circle cx="17" cy="12" r="2" /></S>
export const IconCamera = p => <S {...p}><path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="13.5" r="3.5" /></S>
export const IconVolume = p => <S {...p}><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></S>
export const IconVolumeOff = p => <S {...p}><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" /><path d="m21 9-6 6M15 9l6 6" /></S>
export const IconDrop = p => <S {...p}><path d="M12 3s6.5 7 6.5 11.2a6.5 6.5 0 1 1-13 0C5.5 10 12 3 12 3Z" /></S>
export const IconCalendar = p => <S {...p}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></S>
export const IconCheck = p => <S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>
export const IconPlus = p => <S {...p}><path d="M12 5v14M5 12h14" /></S>
export const IconClose = p => <S {...p}><path d="m6 6 12 12M18 6 6 18" /></S>
export const IconArrowRight = p => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>
export const IconArrowLeft = p => <S {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>
export const IconSpark = p => <S {...p}><path d="M12 3l1.9 5.3L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.7L12 3Z" /><path d="M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" /></S>
export const IconGlobe = p => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" /></S>
export const IconLock = p => <S {...p}><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></S>
export const IconSend = p => <S {...p}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" /></S>
export const IconWarning = p => <S {...p}><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 10v4.5M12 17.5h.01" /></S>
export const IconAward = p => <S {...p}><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7" /></S>
export const IconLogout = p => <S {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></S>
export const IconScan = p => <S {...p}><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" /><path d="M7 12h10" /></S>
export const IconSettings = p => <S {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></S>
export const IconClock = p => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></S>
export const IconTarget = p => <S {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></S>
export const IconPlay = p => <S {...p}><polygon points="7 4 20 12 7 20 7 4" fill="currentColor" stroke="none" /></S>
export const IconStop = p => <S {...p}><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" /></S>
export const IconMale = p => <S {...p}><circle cx="10" cy="14" r="5" /><path d="M19 5l-5.4 5.4M14 5h5v5" /></S>
export const IconFemale = p => <S {...p}><circle cx="12" cy="9" r="5" /><path d="M12 14v7M9 18h6" /></S>
export const IconRefresh = p => <S {...p}><path d="M20 11a8 8 0 1 0 2 5.3M20 4v7h-7" /></S>
export const IconFlag = p => <S {...p}><path d="M5 21V4m0 0h11l-2 4 2 4H5" /></S>
export const IconSliders = p => <S {...p}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></S>
export const IconCopy = p => <S {...p}><rect x="9" y="9" width="12" height="12" rx="2.5" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></S>

export function ContestBadgeSvg({ name = 'Champion', color = '#ffb547', size = 56 }) {
  const short = name.slice(0, 14).toUpperCase()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label={`${name} badge`}>
      <defs>
        <linearGradient id={`cb-${color.slice(1)}`} x1="0" y1="0" x2="64" y2="64">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <path d="M32 3 56 14v18c0 14-10.5 23.5-24 29C18.5 55.5 8 46 8 32V14L32 3Z" fill={`url(#cb-${color.slice(1)})`} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M32 8 51 17v15c0 11.2-8.2 19-19 23.6C21.2 51 13 43.2 13 32V17L32 8Z" fill="#0d111d" fillOpacity="0.78" />
      <path d="M23 29 26 19l4 4 2-5 2 5 4-4 3 10H23Z" fill={color} />
      <rect x="24" y="31" width="16" height="2.4" rx="1.2" fill={color} />
      <text x="32" y="42.5" textAnchor="middle" fill="#fff" fontSize="5.6" fontWeight="800" fontFamily="Space Grotesk, sans-serif">{short.slice(0, 10)}</text>
    </svg>
  )
}
