(() => {
  const hero = document.querySelector('.live-hero');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function updateHero() {
    frame = 0;
    const distance = Math.min(window.scrollY, hero.offsetHeight);
    const drift = motion.matches ? 0 : Math.round(distance * .18);
    hero.style.setProperty('--live-drift', `${drift}px`);
  }

  function scheduleHero() {
    if (!frame) frame = requestAnimationFrame(updateHero);
  }

  addEventListener('scroll', scheduleHero, { passive: true });
  addEventListener('resize', scheduleHero);
  addEventListener('pageshow', scheduleHero);
  motion.addEventListener('change', scheduleHero);
  updateHero();

  if (!('IntersectionObserver' in window)) return;
  const entries = document.querySelectorAll('.live section > .eyebrow, .live section > h2, .live section > .grid > article');
  const reveal = new IntersectionObserver(changes => {
    for (const entry of changes) {
      if (!entry.isIntersecting) continue;
      if (!motion.matches) entry.target.classList.add('studio-revealed');
      reveal.unobserve(entry.target);
    }
  }, { threshold: .1 });

  for (const entry of entries) {
    // Reveal neighboring cards in sequence without animating form or quote controls.
    const index = entry.matches('article') ? Array.from(entry.parentElement.children).indexOf(entry) : 0;
    entry.style.setProperty('--studio-delay', `${index % 3 * 75}ms`);
    reveal.observe(entry);
  }
})();
