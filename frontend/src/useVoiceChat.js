import { useEffect, useRef, useState } from 'react'

// peer-to-peer voice (WebRTC). The lobby poll carries the connection offers.
export default function useVoiceChat(me) {
  const [mic, setMic] = useState(false), [speaker, setSpeaker] = useState(true)
  const peers = useRef({}), outbox = useRef([]), stream = useRef(), muted = useRef(false)
  function peer(name) {
    if (peers.current[name]) return peers.current[name]
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }), audio = new Audio()
    audio.autoplay = true; audio.muted = muted.current
    pc.ontrack = e => { audio.srcObject = e.streams[0]; audio.play().catch(() => {}) }
    stream.current.getTracks().forEach(t => pc.addTrack(t, stream.current))
    return (peers.current[name] = { pc, audio })
  }
  async function send(name, pc) {
    await new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && r(); setTimeout(r, 2500) })
    outbox.current.push({ to: name, data: pc.localDescription.toJSON() })
  }
  // people with the mic on say hello; the earlier name makes the call
  async function handle(signals, names) {
    if (!stream.current) return
    for (const n of names) if (n !== me && !peers.current[n]) {
      if (me < n) { const { pc } = peer(n); await pc.setLocalDescription(await pc.createOffer()); send(n, pc) }
    }
    for (const { from, data } of signals) {
      try {
        if (data.type === 'offer') { peers.current[from]?.pc.close(); delete peers.current[from]; const { pc } = peer(from); await pc.setRemoteDescription(data); await pc.setLocalDescription(await pc.createAnswer()); send(from, pc) }
        else await peers.current[from]?.pc.setRemoteDescription(data)
      } catch { delete peers.current[from] }
    }
  }
  async function toggleMic() {
    if (!stream.current) stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    else stream.current.getTracks().forEach(t => (t.enabled = !mic))
    setMic(!mic)
  }
  function toggleSpeaker() { muted.current = speaker; Object.values(peers.current).forEach(p => (p.audio.muted = speaker)); setSpeaker(!speaker) }
  function hangUp() { Object.values(peers.current).forEach(p => p.pc.close()); peers.current = {}; stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setMic(false) }
  useEffect(() => hangUp, [])
  return { mic, speaker, toggleMic, toggleSpeaker, hangUp, handle, outbox }
}
