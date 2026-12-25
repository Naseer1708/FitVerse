
const BASE = (
  import.meta.env.API_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? 'http://localhost:8000'
    : 'https://fitverse-api-lr1q.onrender.com')
).replace(/\/+$/, '')

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const token = sessionStorage.getItem('token')
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(!(body instanceof FormData) && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body instanceof FormData ? body : body && JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach the server. Check that the backend is running.') })
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) { sessionStorage.removeItem('token'); location.reload() }
  if (!res.ok) throw Object.assign(new Error(Array.isArray(data.detail)
    ? data.detail.map(d => `${d.loc.at(-1)}: ${d.msg}`).join('. ') : data.detail || 'Request failed'), { status: res.status })
  return data
}
