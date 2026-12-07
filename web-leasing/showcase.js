const hero = document.querySelector('#inicio')
const artwork = hero.querySelector('.hero-art')
const contact = document.querySelector('#contacto')
const dock = document.querySelector('.contact-dock')
const motion = matchMedia('(prefers-reduced-motion: reduce)')

function updateScrollEffects() {
  const heroBottom = hero.getBoundingClientRect().bottom
  const nearContact = contact.getBoundingClientRect().top < window.innerHeight * .85
  const pastHero = window.scrollY > 110 && heroBottom < window.innerHeight * .72
  // Keep the floating link available while it has keyboard focus.
  dock.hidden = (!pastHero || nearContact) && !dock.contains(document.activeElement)

  // Use the artwork's distance from the top so stacked mobile layouts have time to resolve.
  const distance = Math.max(160, (artwork.offsetTop - hero.offsetTop) * .8 + artwork.offsetHeight * .15)
  const progress = motion.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / distance))
  artwork.style.setProperty('--arrange', progress.toFixed(4))
}

let frame = 0
function scheduleScrollEffects() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    updateScrollEffects()
  })
}
window.addEventListener('scroll', scheduleScrollEffects, { passive: true })
window.addEventListener('resize', scheduleScrollEffects)
window.addEventListener('pageshow', scheduleScrollEffects)
motion.addEventListener('change', scheduleScrollEffects)
dock.addEventListener('focusout', scheduleScrollEffects)
updateScrollEffects()

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      if (!motion.matches) entry.target.classList.add('is-revealed')
      reveal.unobserve(entry.target)
    }
  }, { threshold: .18 })
  document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element))
}
