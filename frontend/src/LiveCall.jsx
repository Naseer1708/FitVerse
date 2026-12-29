import { useEffect, useRef, useState } from 'react'
import { api } from './api'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// a live phone-style call with your Sarvam Voice Agent
export default function LiveCall() {
  const [cfg, setCfg] = useState(null), [state, setState] = useState('off'), [lines, setLines] = useState([]), agent = useRef()
  useEffect(() => { api('/agent/live-config').then(setCfg).catch(() => {}); return () => { agent.current?.stop().catch(() => {}) } }, [])
  async function start() {
    setState('connecting'); setLines([])
    try {
      const sdk = await import('@sarvam/voice-agents-sdk/browser')
      const a = (agent.current = new sdk.ConversationAgent({
        apiKey: '', baseUrl: `${BASE}/agent/live/`, customHeaders: { Authorization: `Bearer ${sessionStorage.getItem('token')}` },
        config: { org_id: cfg.org_id, workspace_id: cfg.workspace_id, app_id: cfg.app_id, user_identifier: cfg.user, user_identifier_type: 'custom',
          interaction_type: sdk.InteractionType.CALL, input_sample_rate: 16000, output_sample_rate: 16000 },
        audioInterface: new sdk.BrowserAudioInterface(),
        transcriptCallback: async m => setLines(l => [...l, `${m.role === sdk.Role.USER ? 'You' : 'Coach'}: ${m.content}`].slice(-6)),
        endCallback: async () => setState('off'),
      }))
      await a.start()
      if (!(await a.waitForConnect(15))) throw new Error('The call did not connect')
      setState('live')
    } catch (e) { setLines([e.message]); await agent.current?.stop().catch(() => {}); setState('off') }
  }
  const end = () => agent.current?.stop().finally(() => setState('off'))
  if (!cfg?.ready) return null
  return (
    <section className="space-y-2"><h2>Live coach call</h2><p>Talk naturally with your Sarvam Voice Agent.</p>
      <button className="btn" disabled={state === 'connecting'} onClick={state === 'live' ? end : start}>{state === 'live' ? 'End call' : state === 'connecting' ? 'Connecting…' : 'Call coach'}</button>
      <div aria-live="polite" data-notranslate>{lines.map((l, i) => <p key={i}>{l}</p>)}</div></section>)
}
