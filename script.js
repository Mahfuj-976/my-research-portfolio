/* ==========================================================================
   Md. Mahfujur Rahman — Portfolio Script (v2)
   Modules: theme · navbar/menu · photo fallback · scroll UI · reveal
            · skill bars · counters · active link · typed text
   ========================================================================== */

(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  /* ── 1. Theme (light / dark) ─────────────────────────────────────────── */
  const initTheme = () => {
    const root = document.documentElement;
    const btn = $('#themeToggle');
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (_) { /* storage unavailable */ }

    const preferred = saved || 'light';
    root.setAttribute('data-theme', preferred);

    btn?.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (_) { /* ignore */ }
    });
  };

  /* ── 2. Navbar: shadow on scroll + mobile menu ───────────────────────── */
  const initNavbar = () => {
    const nav = $('#navbar');
    const menuBtn = $('#menuBtn');
    const links = $('#navLinks');

    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const setOpen = (open) => {
      links.classList.toggle('open', open);
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn?.addEventListener('click', () => setOpen(!links.classList.contains('open')));
    $$('a', links).forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', e => {
      if (!nav.contains(e.target)) setOpen(false);
    });
  };

  /* ── 3. Photo fallback (initials if image is missing) ────────────────── */
  const initPhoto = () => {
    const frame = $('#photoFrame');
    const img = $('#heroImg');
    if (!frame || !img) return;
    const ok = () => frame.classList.add('has-image');
    if (img.complete && img.naturalWidth > 0) ok();
    else img.addEventListener('load', ok);
    img.addEventListener('error', () => frame.classList.remove('has-image'));
  };

  /* ── 4. Scroll progress + back-to-top ────────────────────────────────── */
  const initScrollUI = () => {
    const bar = $('#scrollProgress');
    const toTop = $('#toTop');
    let ticking = false;

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
      toTop.classList.toggle('show', window.scrollY > 600);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    update();
  };

  /* ── 5. Reveal on scroll ─────────────────────────────────────────────── */
  const initReveal = () => {
    const items = $$('.reveal');
    if (!hasIO || reduceMotion) { items.forEach(el => el.classList.add('visible')); return; }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    // light stagger for siblings inside grids
    $$('.skills-grid, .projects-grid, .edu-grid, .teach-grid, .act-grid, .contact-grid').forEach(grid => {
      $$('.reveal', grid).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; });
    });
    items.forEach(el => io.observe(el));
  };

  /* ── 6. Skill bars ───────────────────────────────────────────────────── */
  const initSkillBars = () => {
    const fills = $$('.bar-track i');
    const fill = el => { el.style.width = el.dataset.width + '%'; };
    if (!hasIO || reduceMotion) { fills.forEach(fill); return; }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { fill(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.5 });
    fills.forEach(el => io.observe(el));
  };

  /* ── 7. Count-up numbers ─────────────────────────────────────────────── */
  const initCounters = () => {
    if (!hasIO || reduceMotion) return;
    const fmt = (el, v) => { el.textContent = v.toFixed(+el.dataset.decimals || 0) + (el.dataset.suffix || ''); };

    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / 1400, 1);
        fmt(el, target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    $$('.stat-num[data-count]').forEach(el => io.observe(el));
  };

  /* ── 8. Highlight nav link of the section in view ────────────────────── */
  const initActiveLink = () => {
    if (!hasIO) return;
    const links = $$('.nav-links a');
    const map = new Map();
    links.forEach(a => { const s = $(a.getAttribute('href')); if (s) map.set(s, a); });

    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          map.get(en.target)?.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, section) => io.observe(section));
  };

  /* ── 9. Typed text ───────────────────────────────────────────────────── */
  const initTyped = () => {
    const el = $('#typedText');
    if (!el) return;
    const phrases = [
      'Aspiring Lecturer in Computer Science',
      'AI & Machine Learning Researcher',
      'Competitive Programming Mentor',
      'Teaching Assistant & Educator'
    ];
    if (reduceMotion) {
      el.textContent = phrases[0];
      return;
    }

    let p = 0, c = 0, del = false;
    const tick = () => {
      const w = phrases[p];
      c += del ? -1 : 1;
      el.textContent = w.slice(0, c);
      let d = del ? 24 : 42;
      if (!del && c === w.length) { d = 1200; del = true; }
      else if (del && c === 0) { del = false; p = (p + 1) % phrases.length; d = 250; }
      setTimeout(tick, d);
    };
    setTimeout(tick, 600);
  };

  /* ── Init ────────────────────────────────────────────────────────────── */
  initTheme();   // run immediately to avoid a theme flash
  document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initPhoto();
    initScrollUI();
    initReveal();
    initSkillBars();
    initCounters();
    initActiveLink();
    initTyped();
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  });
})();
