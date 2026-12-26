import { NavLink } from 'react-router-dom'
const GROUPS = [
  ['Overview', 'Your progress at a glance', [['/', 'Dashboard'], ['/board', 'Leaderboard']]],
  ['Arena', 'Compete and connect', [['/rivalry', 'Quick Rivalry'], ['/events', 'Competitions'], ['/friends', 'Friends and compare'], ['/board', 'Global ranks']]],
  ['Training', 'Move and learn', [['/workout', 'Camera workout'], ['/run', 'Outdoor run']]],
  ['Personal', 'Fuel and coaching', [['/studio', 'Avatar studio'], ['/food', 'Nutrition and water'], ['/coach', 'AI voice coach']]],
]
export default function Menu() {
  return (
    <nav aria-label="Main" className="menu">{GROUPS.map(([name, hint, links]) =>
      <div key={name} className="tile" tabIndex={0}>
        <strong>{name}</strong><span>{hint}</span>
        <div className="drop">{links.map(([to, label]) =>
          <NavLink key={label} to={to} end onClick={() => document.activeElement.blur()}>{label}<b aria-hidden="true">→</b></NavLink>)}</div>
      </div>)}
    </nav>)
}
