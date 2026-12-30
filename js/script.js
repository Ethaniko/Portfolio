(() => {
  'use strict';

  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.getElementById('themeColorMeta');

  let theme = 'dark';
  try {
    theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  } catch {}

  function applyTheme(value) {
    html.className = value;
    if (themeMeta) {
      themeMeta.content = value === 'dark' ? '#050506' : '#e8eaef';
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' theme'
      );
    }
  }

  applyTheme(theme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      theme = html.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(theme);
      try {
        localStorage.setItem('theme', theme);
      } catch {}
    });
  }

  const hamburger = document.getElementById('hamburger');
  const overlay = document.getElementById('navOverlay');
  const drawer = document.getElementById('mobileDrawer');
  const main = document.getElementById('main');
  const footer = document.querySelector('footer');

  function toggleMenu(open) {
    if (!hamburger || !overlay || !drawer) return;
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    overlay.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (main) main.inert = open;
    if (footer) footer.inert = open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      const firstLink = drawer.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      toggleMenu(!drawer.classList.contains('open'));
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      toggleMenu(false);
      if (hamburger) hamburger.focus();
    });
  }

  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggleMenu(false);
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!drawer || !drawer.classList.contains('open')) return;
    if (e.key === 'Escape') {
      toggleMenu(false);
      if (hamburger) hamburger.focus();
    }
    if (e.key === 'Tab') {
      const focusable = [hamburger, ...drawer.querySelectorAll('a')].filter(Boolean);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) toggleMenu(false);
  });

  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('[data-section]')];

  function updateNav() {
    let current = 'home';
    const atBottom =
      Math.ceil(window.innerHeight + window.scrollY) >=
      document.documentElement.scrollHeight - 24;

    if (atBottom && sections.length) {
      current = sections[sections.length - 1].id;
    } else {
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= 140) current = section.id;
      });
    }

    navLinks.forEach((link) => {
      const active = link.dataset.section === current;
      link.classList.toggle('active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  const copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    const label = copyBtn.querySelector('.copy-label');
    let resetTimer;
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.classList.add('is-copied');
        if (label) label.textContent = 'Copied';
      } catch {
        if (label) label.textContent = email;
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy email';
      }, 2000);
    });
  }

  const inquiryForm = document.getElementById('inquiryForm');
  const inquiryName = document.getElementById('inquiryName');
  const inquiryEmail = document.getElementById('inquiryEmail');
  const inquiryMessage = document.getElementById('inquiryMessage');
  const serviceSelect = document.getElementById('serviceSelect');
  const copyBriefBtn = document.getElementById('copyBrief');
  const formFeedback = document.getElementById('formFeedback');
  const contactEmail = copyBtn?.dataset.email || 'info@ahmadadeel.com';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (serviceSelect) serviceSelect.value = trigger.dataset.selectService;
      if (inquiryName) {
        setTimeout(() => inquiryName.focus({ preventScroll: true }), 420);
      }
    });
  });

  function setInvalid(field, invalid) {
    if (!field) return;
    if (invalid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function showFeedback(text) {
    if (!formFeedback) return;
    formFeedback.textContent = text;
    formFeedback.hidden = false;
  }

  function formatBrief() {
    const name = inquiryName.value.trim();
    const email = inquiryEmail.value.trim();
    const service = serviceSelect.value;
    const message = inquiryMessage.value.trim();
    const subject = name ? `${service} — ${name}` : service;
    const lines = [
      name && `Name: ${name}`,
      email && `Email: ${email}`,
      `Project: ${service}`,
      message && '',
      message
    ].filter((line) => line !== false);

    return { name, email, subject, body: lines.join('\n') };
  }

  if (inquiryForm) {
    [inquiryName, inquiryEmail].forEach((input) => {
      input.addEventListener('input', () => {
        setInvalid(input, false);
        if (!formFeedback.hidden && inquiryName.value.trim() && emailPattern.test(inquiryEmail.value.trim())) {
          formFeedback.hidden = true;
          formFeedback.textContent = '';
        }
      });
    });

    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { name, email, subject, body } = formatBrief();
      const validEmail = emailPattern.test(email);

      setInvalid(inquiryName, !name);
      setInvalid(inquiryEmail, !validEmail);

      if (!name || !email) {
        showFeedback('Add your name and email so I can reply.');
        (name ? inquiryEmail : inquiryName).focus();
        return;
      }
      if (!validEmail) {
        showFeedback('Enter a valid email address.');
        inquiryEmail.focus();
        return;
      }

      window.location.href =
        `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showFeedback('Opening your email app. If nothing opens, copy the message for Discord.');
    });
  }

  if (copyBriefBtn && inquiryForm) {
    const label = copyBriefBtn.querySelector('.copy-label');
    let resetTimer;
    copyBriefBtn.addEventListener('click', async () => {
      const { body } = formatBrief();
      try {
        await navigator.clipboard.writeText(body);
        copyBriefBtn.classList.add('is-copied');
        if (label) label.textContent = 'Copied';
      } catch {
        if (label) label.textContent = 'Copy failed';
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBriefBtn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy for Discord';
      }, 2000);
    });
  }

  const projectsDrop = document.getElementById('projectsDrop');
  const projectsTrigger = document.getElementById('projectsTrigger');
  if (projectsDrop && projectsTrigger) {
    const setDrop = (open) => {
      projectsDrop.classList.toggle('is-open', open);
      projectsTrigger.setAttribute('aria-expanded', String(open));
    };
    projectsTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setDrop(!projectsDrop.classList.contains('is-open'));
    });
    document.addEventListener('click', (e) => {
      if (!projectsDrop.contains(e.target)) setDrop(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && projectsDrop.classList.contains('is-open')) {
        setDrop(false);
        projectsTrigger.focus();
      }
    });
  }

  const revealTargets = document.querySelectorAll('[data-reveal]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px 40px 0px' }
    );
    revealTargets.forEach((el) => {
      if (el.getBoundingClientRect().top <= window.innerHeight + 40) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });
  }
})();
