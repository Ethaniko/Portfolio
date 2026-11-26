(() => {
  'use strict';
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  let theme = 'dark';
  try { theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark'; } catch {}
  function applyTheme(value) {
    html.className = value;
    document.getElementById('themeColorMeta').content = value === 'dark' ? '#101110' : '#f7f8f4';
    themeToggle.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' theme');
  }
  applyTheme(theme);
  themeToggle.addEventListener('click', () => {
    theme = html.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(theme);
    try { localStorage.setItem('theme', theme); } catch {}
  });
  const hamburger = document.getElementById('hamburger');
  const overlay = document.getElementById('navOverlay');
  const drawer = document.getElementById('mobileDrawer');
  const main = document.getElementById('main');
  const footer = document.querySelector('footer');
  hamburger.setAttribute('aria-controls', 'mobileDrawer');
  function toggleMenu(open) {
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    overlay.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    main.inert = open;
    footer.inert = open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) drawer.querySelector('a').focus();
  }
  hamburger.addEventListener('click', () => toggleMenu(!drawer.classList.contains('open')));
  overlay.addEventListener('click', () => { toggleMenu(false); hamburger.focus(); });
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    toggleMenu(false);
    const section = document.querySelector(a.getAttribute('href'));
    if (section) { section.tabIndex = -1; section.focus({preventScroll:true}); }
  }));
  document.addEventListener('keydown', e => {
    if (!drawer.classList.contains('open')) return;
    if (e.key === 'Escape') { toggleMenu(false); hamburger.focus(); }
    if (e.key === 'Tab') {
      const focusable = [hamburger, ...drawer.querySelectorAll('a')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) toggleMenu(false); });
  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('[data-section]')];
  function updateNav() {
    let current = 'home';
    const atBottom = Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 24;
    if (atBottom && sections.length) {
      current = sections[sections.length - 1].id;
    } else {
      sections.forEach(section => { if (section.getBoundingClientRect().top <= 150) current = section.id; });
    }
    navLinks.forEach(a => {
      const active = a.dataset.section === current;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateNav, {passive:true});
  updateNav();
})();
