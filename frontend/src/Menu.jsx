import { NavLink } from 'react-router-dom'
import { useI18n } from './i18n'
import {
  IconHome, IconSwords, IconDumbbell, IconMic, IconArrowRight,
  IconShield, IconTrophy, IconChat, IconUsers, IconRun, IconPlan,
  IconNutrition, IconAvatar, IconStethoscope, IconBolt, IconChart,
} from './Icons'

export default function Menu({ user }) {
  const { t } = useI18n()
  const isAdmin = user?.role === 'admin'
  const GROUPS = [
    [t('overview'), IconHome, [
      ['/', 'Dashboard', IconHome],
      ['/sarvam', 'Sarvam AI Hub', IconBolt],
      ['/board', t('navBoard'), IconChart],
      ...(isAdmin ? [['/admin', 'Admin Panel', IconShield]] : []),
    ]],
    [t('arena'), IconSwords, [
      ['/rivalry', 'Squad Lobby (4P)', IconSwords],
      ['/events', t('navEvents'), IconTrophy],
      ['/chat', t('navChat'), IconChat],
      ['/friends', t('navFriends'), IconUsers],
    ]],
    [t('training'), IconDumbbell, [
      ['/workout', 'Camera Workout', IconDumbbell],
      ['/run', 'Outdoor GPS Run', IconRun],
      ['/plan', 'AI Resolution Plan', IconPlan],
    ]],
    [t('personal'), IconMic, [
      ['/coach', t('navCoach'), IconMic],
      ['/health', 'Health Zone (Doctor)', IconStethoscope],
      ['/food', t('navFood'), IconNutrition],
      ['/studio', 'Avatar & Voice Studio', IconAvatar],
    ]],
  ]
  return (
    <nav aria-label="Main" className="nav-links">
      {GROUPS.map(([name, GroupIcon, links]) => (
        <div key={name} className="tile" tabIndex={0}>
          <strong><GroupIcon size={17} /> {name}</strong>
          <div className="drop">
            {links.map(([to, label, LinkIcon]) => (
              <NavLink key={to + label} to={to} end onClick={() => document.activeElement?.blur?.()}>
                <span className="inline-flex items-center gap-2.5"><LinkIcon size={16} />{label}</span>
                <IconArrowRight size={14} />
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}
