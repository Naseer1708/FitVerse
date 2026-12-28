import { useEffect } from 'react'
import { useI18n } from './i18n'
import { api } from './api'

// Translates the rest of the page with Sarvam. Names and chat messages are never sent.
const SKIP = 'script,style,textarea,.lang-select,.bubble,.friendbar,.results,.hovercard,.versus,td,[data-notranslate]'
const cache = {}, originals = new WeakMap()

export default function AutoTranslate() {
  const { lang } = useI18n()
  useEffect(() => {
    const known = (cache[lang] ||= new Map())
    let timer, busy = false, dead = false, failed = false
    const items = () => {
      const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n; (n = walk.nextNode());) if (!n.parentElement.closest(SKIP)) out.push([n, 'nodeValue'])
      document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(e => out.push([e, 'placeholder']))
      return out
    }
    async function run() {
      if (busy || dead) return
      const need = new Set()
      for (const [node, key] of items()) {
        const saved = originals.get(node) || {}, now = node[key]
        const source = saved[key] && saved[key].shown === now ? saved[key].source : now
        const text = source.trim()
        const target = lang === 'en-IN' || !text ? source : known.has(text) ? source.replace(text, () => known.get(text)) : null
        if (target === null) { if (/[A-Za-z]{2}/.test(text) && text.length <= 200) need.add(text); continue }
        if (target !== now) node[key] = target
        saved[key] = { source, shown: target }; originals.set(node, saved)
      }
      if (!need.size || failed) return
      busy = true
      const texts = [...need].slice(0, 40)
      try {
        const { out } = await api('/i18n', { language: lang, texts })
        texts.forEach((t, i) => known.set(t, out[i]))
      } catch { failed = true }
      busy = false; run()
    }
    const watch = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(run, 250) })
    watch.observe(document.body, { subtree: true, childList: true, characterData: true })
    run()
    return () => { dead = true; watch.disconnect(); clearTimeout(timer) }
  }, [lang])
  return null
}
