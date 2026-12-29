import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { getModules } from './Extra'
import { useI18n } from './i18n'
import {
  IconBell, IconGrid, IconClose, IconCheck, IconUsers, IconWarning,
  IconSwords, IconTrophy, IconAward,
} from './Icons'

const KIND_ICON = {
  friend: IconUsers,
  warn: IconWarning,
  invite: IconSwords,
  contest: IconTrophy,
  badge: IconAward,
}

export default function TopActions({ user }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(null) // 'notif' | 'cmd' | null
  const [notif, setNotif] = useState({ unread: 0, items: [] })

  const loadNotif = () => api('/notifications').then(setNotif).catch(() => {})
  useEffect(() => {
    loadNotif()
    const id = setInterval(loadNotif, 15000)
    return () => clearInterval(id)
  }, [])

  const readAll = () => api('/notifications/read', {}).then(loadNotif).catch(() => {})
  const readOne = n => api(`/notifications/${n.id}/read`, {}).then(loadNotif).catch(() => {})
  const modules = getModules(t, user?.role === 'admin')

  return (
    <>
      <button
        className="icon-btn"
        aria-label="Command Center"
        title="Command Center"
        onClick={() => setOpen(o => (o === 'cmd' ? null : 'cmd'))}
      >
        <IconGrid size={19} />
        <span className="hidden xl:inline">Command</span>
      </button>

      <button
        className="icon-btn"
        aria-label={`Notifications (${notif.unread} unread)`}
        title="Notifications"
        onClick={() => { setOpen(o => (o === 'notif' ? null : 'notif')); loadNotif() }}
      >
        <IconBell size={19} />
        {notif.unread > 0 && <span className="notif-badge">{notif.unread > 9 ? '9+' : notif.unread}</span>}
      </button>

      {open === 'notif' && (
        <div className="popover" role="dialog" aria-label="Notifications">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <IconBell size={18} className="text-gold" />
              <b className="text-base">Notifications</b>
              {notif.unread > 0 && <span className="badge gold">{notif.unread} new</span>}
            </div>
            <div className="flex items-center gap-1.5">
              {notif.unread > 0 && (
                <button className="text-xs text-gold underline bg-transparent border-0 cursor-pointer" onClick={readAll}>Mark all read</button>
              )}
              <button className="icon-btn !h-8 !w-8 !p-0" onClick={() => setOpen(null)} aria-label="Close"><IconClose size={16} /></button>
            </div>
          </div>
          {!notif.items.length ? (
            <p className="text-sm text-mute py-6 text-center">No notifications yet. Friend requests, squad invites, contest alerts, and warnings appear here.</p>
          ) : (
            <div className="space-y-2">
              {notif.items.map(n => {
                const Ico = KIND_ICON[n.kind] || IconBell
                const color = n.kind === 'warn' ? 'text-rose-300 bg-rose-500/15' : n.kind === 'invite' ? 'text-emerald-300 bg-emerald-500/15' : 'text-amber-300 bg-amber-500/15'
                return (
                  <Link
                    key={n.id}
                    to={n.link || '/'}
                    onClick={() => { readOne(n); setOpen(null) }}
                    className={`flex gap-3 p-3 rounded-xl border no-underline transition ${n.read ? 'border-white/5 bg-white/[0.02]' : 'border-[#ffb547]/35 bg-[#ffb547]/[0.07]'}`}
                  >
                    <div className={`w-9 h-9 rounded-xl grid place-items-center shrink-0 ${color}`}><Ico size={17} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <b className="text-sm text-white truncate">{n.title}</b>
                        {n.read && <IconCheck size={13} className="text-mute shrink-0" />}
                      </div>
                      <p className="text-xs text-mute m-0 mt-0.5 leading-snug">{n.body}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {open === 'cmd' && (
        <div className="popover !w-[min(520px,calc(100vw-1.6rem))]" role="dialog" aria-label="Command Center">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <IconGrid size={18} className="text-gold" />
              <b className="text-base">Command Center</b>
              <span className="badge gold">{modules.length} Modules</span>
            </div>
            <button className="icon-btn !h-8 !w-8 !p-0" onClick={() => setOpen(null)} aria-label="Close"><IconClose size={16} /></button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {modules.map(([to, Icon, name, hint]) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(null)}
                className="flex flex-col gap-1.5 p-3 rounded-xl border border-white/10 bg-white/[0.03] hover:border-[#ffb547]/50 hover:bg-white/[0.08] no-underline text-white transition"
              >
                <span className="w-8 h-8 rounded-lg grid place-items-center bg-[#ffb547]/15 text-gold"><Icon size={17} /></span>
                <b className="text-sm">{name}</b>
                <small className="text-[11px] text-mute leading-tight">{hint}</small>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
