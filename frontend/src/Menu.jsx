import { NavLink } from 'react-router-dom'
import { useI18n } from './i18n'

export default function Menu() {
  const { t } = useI18n()
  const GROUPS = [
    [t('overview'), [
      ['/', 'Dashboard'],
      ['/sarvam', 'Sarvam AI Hub'],
      ['/board', t('navBoard')],
      ['/admin', 'Admin Panel'],
    ]],
    [t('arena'), [
      ['/rivalry', 'Squad Lobby (4P)'],
      ['/events', t('navEvents')],
      ['/chat', t('navChat')],
      ['/friends', t('navFriends')],
    ]],
    [t('training'), [
      ['/workout', 'Camera Workout'],
      ['/run', 'Outdoor GPS Run'],
      ['/plan', 'AI Resolution Plan'],
    ]],
    [t('personal'), [
      ['/coach', t('navCoach')],
      ['/food', t('navFood')],
      ['/studio', 'Avatar Studio'],
    ]],
  ]
  return (
    <nav aria-label="Main" className="nav-links">
      {GROUPS.map(([name, links]) => (
        <div key={name} className="tile" tabIndex={0}>
          <strong>{name}</strong>
          <div className="drop">
            {links.map(([to, label]) => (
              <NavLink key={to + label} to={to} end onClick={() => document.activeElement?.blur?.()}>
                <span>{label}</span><span aria-hidden="true">→</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}
