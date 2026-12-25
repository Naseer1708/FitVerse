// cursor spotlight and 3D tilt for cards (mouse only)
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  let last
  addEventListener('pointermove', e => {
    document.body.style.setProperty('--x', e.clientX + 'px')
    document.body.style.setProperty('--y', e.clientY + 'px')
    const card = e.target.closest?.('.panel')
    if (last && last !== card) last.style.transform = ''
    last = card
    if (!card || card.querySelector('input,canvas')) return
    const r = card.getBoundingClientRect()
    card.style.transform = `perspective(800px) rotateX(${((e.clientY - r.top) / r.height - .5) * -8}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 8}deg) translateY(-4px)`
  })
}
