(() => {
  const gallery = document.querySelector('.plans-gallery');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function arrangeCards() {
    frame = 0;
    const bounds = gallery.getBoundingClientRect();
    const offset = window.innerHeight * .86 - bounds.top;
    const progress = motion.matches ? 0 : Math.min(1, Math.max(0, Math.min(offset, window.scrollY) / (bounds.height * .92)));
    gallery.style.setProperty('--plans-scroll', progress.toFixed(4));
  }

  function scheduleArrangement() {
    if (!frame) frame = requestAnimationFrame(arrangeCards);
  }
  addEventListener('scroll', scheduleArrangement, { passive: true });
  addEventListener('resize', scheduleArrangement);
  addEventListener('pageshow', scheduleArrangement);
  motion.addEventListener('change', scheduleArrangement);
  arrangeCards();

  if (!('IntersectionObserver' in window)) return;
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!motion.matches) entry.target.classList.add('plans-revealed');
      reveal.unobserve(entry.target);
    }
  }, { threshold: .15 });
  for (const target of document.querySelectorAll('.plans-catalog h2, .plans-grid article, .plans-index-layout a')) {
    reveal.observe(target);
  }
})();
