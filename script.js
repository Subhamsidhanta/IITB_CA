/* ═══════════════════════════════════════════════════════════════
   TECHFEST IIT BOMBAY — PARALLAX SCROLLING JAVASCRIPT ENGINE
   ═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── STATE ─── */
  const state = {
    scrollY: 0,
    mouseX: 0,
    mouseY: 0,
    cursorX: 0,
    cursorY: 0,
    cursorRingX: 0,
    cursorRingY: 0,
    ticking: false,
    countersStarted: false,
  };

  /* ─── ELEMENT REFS ─── */
  const $  = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const elNav          = $('#main-nav');
  const elProgress     = $('#scroll-progress');
  const elCursorDot    = $('#cursor-dot');
  const elCursorRing   = $('#cursor-ring');
  const elParticles    = $('#particles');

  /* Parallax refs */
  const pStars    = $('#p-stars');
  const pNebula   = $('#p-nebula');
  const pGrid     = $('#p-grid');
  const pOrbs     = $('#p-orbs');
  const pContent  = $('#p-content');
  const pBgNum    = $('#p-bgnum');
  const pAboutBg  = $('#p-about-bg');
  const pDomBg    = $('#p-domains-bg');
  const pStatsBg  = $('#p-stats-bg');
  const pStatsMesh= $('#p-stats-mesh');
  const pRewardBg = $('#p-rewards-bg');
  const pApplyBg  = $('#p-apply-bg');

  /* ─── INIT ─── */
  init();

  function init() {
    spawnParticles();
    setupScrollListener();
    setupMouseListener();
    setupIntersectionObserver();
    setupCursorHover();
    animateCursor();
  }

  /* ─────────────────────────────────────────
     PARTICLES
  ───────────────────────────────────────── */
  function spawnParticles() {
    if (!elParticles) return;
    const count = 30;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const xPos = Math.random() * 100;
      const drift = (Math.random() - 0.5) * 150;
      const duration = 8 + Math.random() * 14;
      const delay = Math.random() * 12;
      const size = 1.5 + Math.random() * 2.5;
      p.style.cssText = `
        left: ${xPos}%;
        bottom: 0;
        width: ${size}px;
        height: ${size}px;
        --drift: ${drift}px;
        animation-duration: ${duration}s;
        animation-delay: ${delay}s;
        opacity: 0;
        background: ${Math.random() > 0.7 ? 'var(--accent-purple)' : 'var(--accent)'};
      `;
      elParticles.appendChild(p);
    }
  }

  /* ─────────────────────────────────────────
     SCROLL ENGINE (rAF-throttled)
  ───────────────────────────────────────── */
  function setupScrollListener() {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // initial run
  }

  function onScroll() {
    state.scrollY = window.scrollY;
    if (!state.ticking) {
      requestAnimationFrame(updateOnScroll);
      state.ticking = true;
    }
  }

  function updateOnScroll() {
    const sy = state.scrollY;
    const docH = document.body.scrollHeight - window.innerHeight;

    /* ── Scroll progress bar ── */
    const pct = docH > 0 ? (sy / docH) * 100 : 0;
    if (elProgress) elProgress.style.width = pct + '%';

    /* ── Nav scrolled class ── */
    if (elNav) elNav.classList.toggle('scrolled', sy > 60);

    /* ── Hero parallax layers ── */
    if (pStars)   pStars.style.transform   = `translateY(${sy * 0.08}px)`;
    if (pNebula)  pNebula.style.transform  = `translateY(${sy * 0.15}px)`;
    if (pGrid)    pGrid.style.transform    = `translateY(${sy * 0.06}px)`;
    if (pOrbs)    pOrbs.style.transform   = `translateY(${sy * 0.25}px)`;
    if (pContent) pContent.style.transform = `translateY(${sy * 0.35}px)`;
    if (pBgNum)   pBgNum.style.transform   = `translateY(${sy * 0.12}px)`;

    /* ── Section backgrounds ── */
    const aboutSection = $('#about');
    if (aboutSection && pAboutBg) {
      const off = sy - aboutSection.offsetTop;
      pAboutBg.style.transform = `translateY(${off * 0.12}px)`;
    }

    const domsSection = $('#domains');
    if (domsSection && pDomBg) {
      const off = sy - domsSection.offsetTop;
      pDomBg.style.transform = `translateY(${off * 0.1}px)`;
    }

    const statsSection = $('#stats');
    if (statsSection && pStatsBg) {
      const off = sy - statsSection.offsetTop;
      pStatsBg.style.transform = `translateY(${off * 0.14}px)`;
      if (pStatsMesh) pStatsMesh.style.transform = `translateY(${off * 0.05}px)`;
    }

    const rewardsSection = $('#rewards');
    if (rewardsSection && pRewardBg) {
      const off = sy - rewardsSection.offsetTop;
      pRewardBg.style.transform = `translateY(${off * 0.12}px)`;
    }

    const applySection = $('#apply');
    if (applySection && pApplyBg) {
      const off = sy - applySection.offsetTop;
      pApplyBg.style.transform = `translateY(${off * 0.15}px)`;
    }

    /* ── Counter trigger ── */
    const statsSection2 = $('#stats');
    if (statsSection2 && !state.countersStarted) {
      const rect = statsSection2.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.7) {
        startCounters();
        state.countersStarted = true;
      }
    }

    state.ticking = false;
  }

  /* ─────────────────────────────────────────
     MOUSE PARALLAX (Hero subtle tilt)
  ───────────────────────────────────────── */
  function setupMouseListener() {
    window.addEventListener('mousemove', (e) => {
      state.mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
      state.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      state.cursorX = e.clientX;
      state.cursorY = e.clientY;
      applyMouseParallax();
    });
  }

  function applyMouseParallax() {
    const mx = state.mouseX;
    const my = state.mouseY;
    if (pOrbs) {
      pOrbs.style.transform = `translateY(${state.scrollY * 0.25}px) translate(${mx * 15}px, ${my * 10}px)`;
    }
    if (pBgNum) {
      pBgNum.style.transform = `translateY(${state.scrollY * 0.12}px) translate(${mx * 8}px, ${my * 5}px)`;
    }
    // Tilt nebula slightly
    if (pNebula) {
      pNebula.style.transform = `translateY(${state.scrollY * 0.15}px) translate(${mx * 6}px, ${my * 4}px)`;
    }
  }

  /* ─────────────────────────────────────────
     CUSTOM CURSOR
  ───────────────────────────────────────── */
  function animateCursor() {
    const lerp = (a, b, t) => a + (b - a) * t;

    function loop() {
      state.cursorRingX = lerp(state.cursorRingX, state.cursorX, 0.18);
      state.cursorRingY = lerp(state.cursorRingY, state.cursorY, 0.18);

      if (elCursorDot) {
        elCursorDot.style.left = state.cursorX + 'px';
        elCursorDot.style.top  = state.cursorY + 'px';
      }
      if (elCursorRing) {
        elCursorRing.style.left = state.cursorRingX + 'px';
        elCursorRing.style.top  = state.cursorRingY + 'px';
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  function setupCursorHover() {
    const hoverEls = $$('a, button, .domain-card, .reward-tile, .stat-item, .pill, [tabindex="0"]');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => elCursorRing && elCursorRing.classList.add('hover'));
      el.addEventListener('mouseleave', () => elCursorRing && elCursorRing.classList.remove('hover'));
    });
  }

  /* ─────────────────────────────────────────
     INTERSECTION OBSERVER — Reveal
  ───────────────────────────────────────── */
  function setupIntersectionObserver() {
    const revealEls = $$('.reveal-up, .reveal-fade, .reveal-card');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -50px 0px',
    });

    revealEls.forEach(el => observer.observe(el));
  }

  /* ─────────────────────────────────────────
     ANIMATED COUNTERS
  ───────────────────────────────────────── */
  function startCounters() {
    const counterEls = $$('.stat-number');

    counterEls.forEach(el => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const duration = 2000;
      const start = performance.now();

      function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
      }

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutQuart(progress);
        const value = Math.round(eased * target);

        // Format large numbers
        el.textContent = target >= 10000
          ? value.toLocaleString('en-IN')
          : value.toString();

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target >= 10000
            ? target.toLocaleString('en-IN')
            : target.toString();
        }
      }

      requestAnimationFrame(tick);
    });
  }

  /* ─────────────────────────────────────────
     STAGGERED RANK NODES OBSERVER
  ───────────────────────────────────────── */
  (function setupRankNodes() {
    const nodes = $$('.rank-node');
    const rankObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          entry.target.style.animationDelay = (idx * 0.12) + 's';
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateX(0)';
          rankObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    nodes.forEach((node, idx) => {
      node.style.opacity = '0';
      node.style.transform = idx % 2 === 0 ? 'translateX(-40px)' : 'translateX(40px)';
      node.style.transition = `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${idx * 0.12}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${idx * 0.12}s`;
      rankObserver.observe(node);
    });
  })();

  /* ─────────────────────────────────────────
     DOMAIN CARD TILT (subtle 3D)
  ───────────────────────────────────────── */
  $$('.domain-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = (e.clientX - rect.left) / rect.width  - 0.5;
      const cy = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-8px) rotateX(${-cy * 6}deg) rotateY(${cx * 6}deg)`;
      card.style.transformStyle = 'preserve-3d';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ─────────────────────────────────────────
     REWARD TILE HOVER GLOW
  ───────────────────────────────────────── */
  $$('.reward-tile').forEach((tile, idx) => {
    const glows = [
      'rgba(245,200,66,0.08)',
      'rgba(0,245,196,0.08)',
      'rgba(139,92,246,0.08)',
      'rgba(255,107,53,0.08)',
      'rgba(0,245,196,0.07)',
      'rgba(245,200,66,0.07)',
    ];
    tile.addEventListener('mouseenter', () => {
      tile.style.background = glows[idx % glows.length]
        ? `linear-gradient(135deg, var(--bg-card), color-mix(in srgb, var(--bg-card) 85%, ${glows[idx % glows.length]}))`
        : '';
    });
    tile.addEventListener('mouseleave', () => {
      tile.style.background = '';
    });
  });

  /* ─────────────────────────────────────────
     SMOOTH ANCHOR SCROLLING
  ───────────────────────────────────────── */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ─────────────────────────────────────────
     ACTIVE NAV HIGHLIGHT
  ───────────────────────────────────────── */
  (function setupActiveNav() {
    const sections = $$('section[id]');
    const navLinks = $$('#main-nav .nav-links a');

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.style.color = link.getAttribute('href') === `#${id}`
              ? 'var(--accent)'
              : '';
          });
        }
      });
    }, { threshold: 0.4 });

    sections.forEach(s => sectionObserver.observe(s));
  })();

  /* ─────────────────────────────────────────
     STAR TWINKLE (CSS-based, JS seeds it)
  ───────────────────────────────────────── */
  (function addStarTwinkle() {
    const style = document.createElement('style');
    style.textContent = `
      .hero-stars::after {
        content: '';
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(1px 1px at 33% 44%, rgba(0,245,196,0.8) 0%, transparent 0%),
          radial-gradient(1px 1px at 67% 22%, rgba(139,92,246,0.8) 0%, transparent 0%),
          radial-gradient(1.5px 1.5px at 82% 66%, rgba(255,107,53,0.7) 0%, transparent 0%),
          radial-gradient(1px 1px at 12% 78%, rgba(0,245,196,0.6) 0%, transparent 0%),
          radial-gradient(1px 1px at 50% 35%, rgba(255,255,255,0.7) 0%, transparent 0%);
        animation: star-twinkle 3s ease-in-out infinite alternate;
      }
      @keyframes star-twinkle {
        0%   { opacity: 1; }
        100% { opacity: 0.3; }
      }
    `;
    document.head.appendChild(style);
  })();

})();
