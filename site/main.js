(function () {
  'use strict';

  const doc = document.documentElement;
  doc.classList.add('js');

  const header = document.getElementById('siteHeader');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primaryNav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeMenu() {
    if (!header || !menuToggle || !nav) return;
    header.classList.remove('nav-open');
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开导航');
    document.body.classList.remove('menu-open');
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      const open = nav.classList.toggle('is-open');
      header.classList.toggle('nav-open', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
      document.body.classList.toggle('menu-open', open);
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) closeMenu();
    });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    if (!copied) throw new Error('copy failed');
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', async function () {
      const label = button.querySelector('span');
      const original = label ? label.textContent : '';
      try {
        await copyText(button.getAttribute('data-copy') || '');
        button.classList.add('copied');
        if (label) label.textContent = '已复制';
        window.setTimeout(function () {
          button.classList.remove('copied');
          if (label) label.textContent = original;
        }, 1600);
      } catch (_) {
        if (label) label.textContent = '请选择';
        window.setTimeout(function () {
          if (label) label.textContent = original;
        }, 1600);
      }
    });
  });

  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(navLinks.map(function (link) {
      return [link.getAttribute('href').slice(1), link];
    }));
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) { link.removeAttribute('aria-current'); });
          const active = map.get(entry.target.id);
          if (active) active.setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );
    sections.forEach(function (section) { navObserver.observe(section); });
  }
})();
