import { useState } from 'react'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export function DobField() {
  const [d, setD] = useState(''), [m, setM] = useState(''), [y, setY] = useState('')
  const max = m ? new Date(Number(y) || 2000, Number(m), 0).getDate() : 31
  const day = d > max ? '' : d
  const pad = n => String(n).padStart(2, '0')
  const pick = (label, value, set, options) => <select className="field" aria-label={label} required value={value} onChange={e => set(e.target.value && Number(e.target.value))}>
    <option value="">{label}</option>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>
  const now = new Date().getFullYear()
  return (
    <fieldset className="col-span-2 text-sm"><legend className="mb-1">Date of birth</legend>
      <div className="grid grid-cols-3 gap-2">
        {pick('Day', day, setD, Array.from({ length: max }, (_, i) => [i + 1, i + 1]))}
        {pick('Month', m, setM, MONTHS.map((n, i) => [i + 1, n]))}
        {pick('Year', y, setY, Array.from({ length: 98 }, (_, i) => [now - 13 - i, now - 13 - i]))}
      </div>
      <input type="hidden" name="birth_date" value={day && m && y ? `${y}-${pad(m)}-${pad(day)}` : ''} />
    </fieldset>)
}

const CODES = 'IN US GB CA AU AE SA QA KW OM SG MY ID TH VN PH JP KR CN HK TW PK BD LK NP BT MV AF IR IQ IL JO LB TR EG ZA NG KE ET GH TZ UG MA DZ TN DE FR IT ES PT NL BE CH AT SE NO DK FI IE PL CZ HU RO BG GR UA RU BR AR CL CO PE MX CU NZ FJ MU'.split(' ')
const names = new Intl.DisplayNames(['en'], { type: 'region' })
const COUNTRIES = CODES.map(c => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1]))
const Flag = ({ code }) => <img src={`https://flagcdn.com/24x18/${code.toLowerCase()}.png`} width="24" height="18" alt="" />

export function CountryField() {
  const [value, setValue] = useState('India'), [open, setOpen] = useState(false)
  const q = value.trim().toLowerCase()
  const exact = COUNTRIES.find(c => c[1].toLowerCase() === q)
  const list = COUNTRIES.filter(c => c[1].toLowerCase().includes(q)).sort((a, b) => b[1].toLowerCase().startsWith(q) - a[1].toLowerCase().startsWith(q)).slice(0, 6)
  const choose = n => { setValue(n); setOpen(false) }
  return (
    <label className="block text-sm relative">Country
      <span className="flex items-center gap-2 mt-1">{exact && <Flag code={exact[0]} />}
        <input className="field" name="country" required minLength="2" autoComplete="off" value={value} onFocus={e => { e.target.select(); setOpen(true) }}
          onBlur={() => setOpen(false)} onChange={e => { setValue(e.target.value); setOpen(true) }}
          onKeyDown={e => { if (e.key === 'Enter' && open && list[0]) { e.preventDefault(); choose(list[0][1]) } }} /></span>
      {open && q && list.length > 0 && <ul className="suggest" data-notranslate>{list.map(([c, n]) => <li key={c} onMouseDown={e => { e.preventDefault(); choose(n) }}><Flag code={c} />{n}</li>)}</ul>}
    </label>)
}
