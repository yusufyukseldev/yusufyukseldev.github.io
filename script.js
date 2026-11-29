/* =========================================================
   Yusuf Yüksel — Portfolio
   Minimal vanilla JS: theme toggle, image fallbacks,
   showcase tabs, lightbox, nav state.
   ========================================================= */
(function () {
  'use strict';

  const root = document.documentElement;

  /* ---------- Theme toggle (persisted) ---------- */
  const themeBtn = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeColor) themeColor.setAttribute('content', theme === 'light' ? '#ffffff' : '#0a0a0b');
    if (themeBtn) themeBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  }

  applyTheme(root.getAttribute('data-theme') || 'dark');

  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  });

  /* ---------- Image fallbacks ---------- */
  // Calls onMissing if the image fails (or already failed before this script ran).
  function watchImage(img, onMissing) {
    if (!img) return;
    const failed = () => img.complete && img.naturalWidth === 0;
    if (failed()) { onMissing(); return; }
    img.addEventListener('error', onMissing, { once: true });
  }

  const avatar = document.querySelector('.avatar');
  watchImage(avatar?.querySelector('img'), () => avatar.classList.add('is-fallback'));

  document.querySelectorAll('.shot').forEach((shot) => {
    const img = shot.querySelector('img');
    // Lazy images in hidden tabs haven't loaded yet; only flag on a real error.
    img.addEventListener('error', () => markMissing(shot), { once: true });
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') markMissing(shot);
  });

  function markMissing(shot) {
    shot.classList.add('is-missing');
    shot.setAttribute('aria-label', 'Image not available yet');
  }

  /* ---------- Showcase tabs (WAI-ARIA pattern) ---------- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

  function selectTab(tab, focus) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox?.querySelector('.lightbox__img');

  document.querySelectorAll('.shot').forEach((shot) => {
    shot.addEventListener('click', () => {
      if (shot.classList.contains('is-missing') || !lightbox?.showModal) return;
      const img = shot.querySelector('img');
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightbox.showModal();
    });
  });

  lightbox?.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
  // Click outside the image (on the backdrop) closes it.
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  /* ---------- Nav: border on scroll + active section ---------- */
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) observer.observe(target);
    });
  }
})();
