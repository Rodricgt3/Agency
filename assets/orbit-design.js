(() => {
  'use strict';
  const menu = document.querySelector('.site-nav details');
  const bar = document.querySelector('.site-nav');
  const home = Boolean(document.querySelector('.garage'));
  document.documentElement.classList.add('orbit-ui');

  if (menu) {
    const summary = menu.querySelector('summary');
    document.addEventListener('click', event => {
      if (!menu.contains(event.target) || event.target.closest('nav a')) menu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) { menu.open = false; summary.focus(); }
    });
    menu.addEventListener('toggle', () => summary.setAttribute('aria-expanded', String(menu.open)));
    addEventListener('pageshow', () => { menu.open = false; });
  }

  const path = location.pathname;
  document.querySelectorAll('.primary-links a').forEach(a => {
    const section = new URL(a.href).pathname.replace(/index\.html$/, '');
    if (path.startsWith(section)) a.setAttribute('aria-current', 'page');
  });

  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in-view');
      sectionObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5% 0px', threshold: .08 });
  const revealSelector = '.experience section>small,.experience section h2,.experience .statement p,.offers>div>a,.fomo-grid article,.live .card,.ps-service-heading,.private-card,.leasing-panel,.ps-details>section';
  for (const element of document.querySelectorAll(revealSelector)) {
    element.classList.add('editorial-reveal');
    sectionObserver.observe(element);
  }

  const sections = home ? [...document.querySelectorAll('.experience>section')] : [];
  const updateSection = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const label = entry.target.querySelector('small')?.textContent ?? '';
      if (label) bar.dataset.section = label;
    }
  }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });
  sections.forEach(section => updateSection.observe(section));

  const choices = [...document.querySelectorAll('.choices button')];
  const description = document.querySelector('.service-view p');
  function choose(button) {
    choices.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    description.textContent = button.dataset.copy;
    description.animate([{ opacity: .2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
    document.dispatchEvent(new CustomEvent('rc:service-change', { detail: { index: choices.indexOf(button) } }));
  }
  choices.forEach(button => button.addEventListener('click', () => choose(button)));
  if (choices.length) choose(choices[0]);

  document.querySelectorAll('details:not(.site-nav details)').forEach(details => {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      details.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    });
  });

  // Scroll reads never drive a permanent animation loop.
  let scheduled = false;
  function updateBar() {
    scheduled = false;
    bar?.classList.toggle('is-scrolled', scrollY > 24);
  }
  addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
  updateBar();
})();

if (document.querySelector('.site-nav') && 'IntersectionObserver' in window) {
  const cue = document.createElement('span');
  cue.className = 'agency-scroll-cue';
  cue.setAttribute('aria-hidden', 'true');
  cue.append('Desliza para seguir ');
  const arrow = document.createElement('span');
  arrow.textContent = '↓';
  cue.append(arrow);
  const end = document.createElement('span');
  end.className = 'agency-scroll-end';
  end.setAttribute('aria-hidden', 'true');
  document.body.append(cue, end);
  const observer = new IntersectionObserver(([entry]) => cue.classList.toggle('at-end', entry.isIntersecting));
  observer.observe(end);
}
