// Cursor spotlight, subtle magnetic 3D card tilt, and IntersectionObserver scroll reveals
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  let last
  addEventListener('pointermove', e => {
    document.body.style.setProperty('--x', e.clientX + 'px')
    document.body.style.setProperty('--y', e.clientY + 'px')
    const card = e.target.closest?.('.tilt-card')
    if (last && last !== card) last.style.transform = ''
    last = card
    if (!card || card.querySelector('input,canvas,select,textarea')) return
    const r = card.getBoundingClientRect()
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -7
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 7
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`
  }, { passive: true })
}

let observer
export function observeReveals() {
  if (typeof IntersectionObserver === 'undefined') {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('in'))
    return
  }
  observer?.disconnect()
  observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12 })
  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el))
}
