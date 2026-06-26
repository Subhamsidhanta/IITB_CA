/* ============================================================
   NEXUS-7 — JavaScript
   Handles: Loader, Nav, Canvas animations, Counters,
            Terminal typer, Testimonials, Form, Scroll reveals
   ============================================================ */

(() => {
  'use strict';

  /* ── LOADER ─────────────────────────────────────────────── */
  const loader     = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  const loaderPct  = document.getElementById('loaderPercent');
  let pct = 0;
  const loaderInterval = setInterval(() => {
    pct += Math.random() * 12 + 3;
    if (pct >= 100) { pct = 100; clearInterval(loaderInterval); finishLoad(); }
    loaderFill.style.width = pct + '%';
    loaderPct.textContent  = Math.floor(pct) + '%';
  }, 120);
  function finishLoad() {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      initHeroCanvas();
      startTerminal();
      initNeuralCanvas();
    }, 400);
  }
  document.body.style.overflow = 'hidden';

  /* ── HERO CLOCK ─────────────────────────────────────────── */
  const heroTime = document.getElementById('heroTime');
  function updateClock() {
    const now = new Date();
    heroTime.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map(n => String(n).padStart(2,'0')).join(':');
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ── NAVIGATION ─────────────────────────────────────────── */
  const nav       = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const navCta    = document.getElementById('navCta');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', open);
    navCta.classList.toggle('open', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });

  navLinks.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navCta.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }));

  /* ── HERO CANVAS (particle / circuit grid) ───────────────── */
  function initHeroCanvas() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles, lines;

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      buildParticles();
    }

    function buildParticles() {
      const count = Math.floor((W * H) / 8000);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
        type: Math.random() < 0.15 ? 'amber' : (Math.random() < 0.1 ? 'crimson' : 'cyan'),
      }));
    }

    function getColor(type, alpha) {
      if (type === 'amber')   return `rgba(255,170,0,${alpha})`;
      if (type === 'crimson') return `rgba(255,34,68,${alpha})`;
      return `rgba(0,229,255,${alpha})`;
    }

    let raf;
    function draw() {
      ctx.clearRect(0, 0, W, H);

      // subtle radial
      const grad = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H)*0.7);
      grad.addColorStop(0, 'rgba(0,229,255,0.03)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = getColor(particles[i].type, (1 - dist / 120) * 0.25);
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // particles
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = getColor(p.type, 0.8);
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', () => { resize(); }, { passive: true });
  }

  /* ── NEURAL CANVAS ─────────────────────────────────────── */
  function initNeuralCanvas() {
    const canvas = document.getElementById('neuralCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, nodes;

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      buildNodes();
    }

    function buildNodes() {
      const count = Math.min(80, Math.floor((W * H) / 10000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2 + 1,
        pulse: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
      }));
    }

    function draw(ts) {
      ctx.clearRect(0, 0, W, H);

      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy; n.pulse += n.speed;
        if (n.x < 0) n.x = W; if (n.x > W) n.x = 0;
        if (n.y < 0) n.y = H; if (n.y > H) n.y = 0;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d  = Math.hypot(dx, dy);
          if (d < 140) {
            const alpha = (1 - d / 140) * 0.4;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(0,229,255,${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      nodes.forEach(n => {
        const glow = (Math.sin(n.pulse) + 1) / 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + glow * 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,255,${0.5 + glow * 0.5})`;
        ctx.fill();
        // halo
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + glow * 8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,255,${0.05 + glow * 0.1})`;
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    resize();
    requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
  }

  /* ── SCROLL REVEAL ─────────────────────────────────────── */
  const revealClasses = ['.reveal', '.reveal-left', '.reveal-right'];
  function addRevealClasses() {
    // Identity
    document.querySelector('.identity-visual')?.classList.add('reveal-left');
    document.querySelector('.identity-content')?.classList.add('reveal-right');
    // Augment cards
    document.querySelectorAll('.aug-card').forEach((c, i) => {
      c.classList.add('reveal');
      c.style.transitionDelay = (i * 0.08) + 's';
    });
    // Specs
    document.querySelector('.specs-terminal')?.classList.add('reveal-left');
    document.querySelector('.specs-list')?.classList.add('reveal-right');
    document.querySelectorAll('.spec-row').forEach((r, i) => {
      r.classList.add('reveal');
      r.style.transitionDelay = (i * 0.06) + 's';
    });
    // n-stats
    document.querySelectorAll('.n-stat').forEach((s, i) => {
      s.classList.add('reveal');
      s.style.transitionDelay = (i * 0.1) + 's';
    });
    // section headers
    document.querySelectorAll('.section-header').forEach(h => h.classList.add('reveal'));
    // testi
    document.querySelector('.testi-track')?.classList.add('reveal');
    // contact
    document.querySelector('.contact-inner')?.classList.add('reveal');
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); }
    });
  }, { threshold: 0.15 });

  function observeReveal() {
    revealClasses.forEach(cls => {
      document.querySelectorAll(cls).forEach(el => observer.observe(el));
    });
  }

  /* ── AUG BAR ANIMATION ──────────────────────────────────── */
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.aug-bar-fill').forEach(bar => {
          const target = parseFloat(bar.style.getPropertyValue('--fill'));
          bar.style.width = Math.min(target, 100) + '%';
        });
      }
    });
  }, { threshold: 0.3 });

  /* ── COUNTER ANIMATION ──────────────────────────────────── */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 2000;
      const start = Date.now();
      const update = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = Math.floor(ease * target);
        // Format large numbers
        el.textContent = val >= 1000000
          ? (val / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
          : val >= 1000
          ? (val / 1000).toFixed(0) + 'k'
          : val;
        if (progress < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  /* ── TERMINAL TYPER ─────────────────────────────────────── */
  const TERMINAL_LINES = [
    { text: '> Establishing uplink...', type: 'output', delay: 400 },
    { text: '> CONNECTED', type: 'output ok', delay: 300 },
    { text: '> Loading augmentation modules...', type: 'output', delay: 600 },
    { text: '> [████████████] 100%', type: 'output ok', delay: 500 },
    { text: '> Scanning neural signature...', type: 'output', delay: 800 },
    { text: '> MATCH FOUND — NexusOS v7.4.2', type: 'output ok', delay: 300 },
    { text: '> Processor:  QBC-7 @ 240 GHz ✓', type: 'output ok', delay: 200 },
    { text: '> Memory:     4 PB Engram ✓', type: 'output ok', delay: 200 },
    { text: '> Power:      Bio-kinetic ✓', type: 'output ok', delay: 200 },
    { text: '> Security:   4096-bit ✓', type: 'output ok', delay: 200 },
    { text: '> WARNING: Unknown consciousness detected', type: 'output warn', delay: 400 },
    { text: '> WELCOME. PREPARE FOR AUGMENTATION.', type: 'output ok', delay: 300 },
    { text: '_', type: 'cursor', delay: 0 },
  ];

  let terminalDone = false;
  const terminalObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !terminalDone) {
      terminalDone = true;
      startTerminal();
    }
  }, { threshold: 0.3 });

  function startTerminal() {
    const body = document.getElementById('terminalBody');
    if (!body) return;
    // clear existing output lines (keep prompt)
    const existing = body.querySelectorAll('.t-output, .t-cursor');
    existing.forEach(e => e.remove());

    let accumulated = 0;
    TERMINAL_LINES.forEach((line, i) => {
      accumulated += line.delay + 100;
      setTimeout(() => {
        if (line.type === 'cursor') {
          const span = document.createElement('span');
          span.className = 't-cursor';
          body.appendChild(span);
        } else {
          const div = document.createElement('div');
          div.className = `t-line t-${line.type}`;
          div.textContent = line.text;
          div.style.animationDelay = '0s';
          body.appendChild(div);
          body.scrollTop = body.scrollHeight;
        }
      }, accumulated);
    });
  }

  /* ── TESTIMONIALS ───────────────────────────────────────── */
  const slides    = document.querySelectorAll('.testi-slide');
  const dots      = document.querySelectorAll('.testi-dot');
  const prevBtn   = document.getElementById('prevTesti');
  const nextBtn   = document.getElementById('nextTesti');
  let currentSlide = 0;
  let autoSlide;

  function goToSlide(idx) {
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    currentSlide = (idx + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => { goToSlide(currentSlide - 1); resetAuto(); });
    nextBtn.addEventListener('click', () => { goToSlide(currentSlide + 1); resetAuto(); });
    dots.forEach(d => d.addEventListener('click', () => { goToSlide(+d.dataset.idx); resetAuto(); }));
  }

  function startAuto() { autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000); }
  function resetAuto() { clearInterval(autoSlide); startAuto(); }
  startAuto();

  /* ── CONTACT FORM ───────────────────────────────────────── */
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name  = document.getElementById('nameInput').value.trim();
      const email = document.getElementById('emailInput').value.trim();
      if (!name || !email) { return; }
      form.classList.add('hidden');
      success.classList.remove('hidden');
    });
  }

  /* ── GLITCH random trigger ──────────────────────────────── */
  function triggerGlitch() {
    const el = document.querySelector('.title-line--1');
    if (!el) return;
    const original = el.textContent;
    const chars = '█▓▒░▄▀■□▪▫';
    let count = 0;
    const glitchInterval = setInterval(() => {
      el.textContent = original.split('').map(c =>
        Math.random() < 0.3 ? chars[Math.floor(Math.random() * chars.length)] : c
      ).join('');
      if (++count > 6) { clearInterval(glitchInterval); el.textContent = original; }
    }, 60);
  }
  setInterval(triggerGlitch, 7000);

  /* ── HUD corner brackets decoration ────────────────────── */
  function addCornerBrackets() {
    const sections = document.querySelectorAll('.aug-card--featured, .n-stat:nth-child(3)');
    // no-op decoration handled purely in CSS
  }

  /* ── MOUSE PARALLAX on hero ─────────────────────────────── */
  const heroSection = document.getElementById('home');
  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const { innerWidth: W, innerHeight: H } = window;
      const xRatio = (e.clientX / W - 0.5) * 20;
      const yRatio = (e.clientY / H - 0.5) * 10;
      const title  = document.getElementById('heroTitle');
      if (title) title.style.transform = `translate(${xRatio * 0.3}px, ${yRatio * 0.3}px)`;
    }, { passive: true });
    heroSection.addEventListener('mouseleave', () => {
      const title = document.getElementById('heroTitle');
      if (title) title.style.transform = 'none';
    });
  }

  /* ── CURSOR GLOW ────────────────────────────────────────── */
  const cursorGlow = document.createElement('div');
  cursorGlow.style.cssText = `
    position: fixed; width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%);
    pointer-events: none; z-index: 9997; transition: transform 0.15s ease;
    transform: translate(-150px, -150px); top: 0; left: 0;
  `;
  document.body.appendChild(cursorGlow);
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
  }, { passive: true });

  /* ── INIT ─────────────────────────────────────────────────── */
  window.addEventListener('DOMContentLoaded', () => {
    addRevealClasses();
    observeReveal();

    document.querySelectorAll('.aug-card').forEach(c => barObserver.observe(c));
    document.querySelectorAll('.n-stat-num[data-target]').forEach(el => counterObserver.observe(el));

    const termEl = document.getElementById('specsTerminal');
    if (termEl) terminalObserver.observe(termEl);
  });

  // Re-run if already loaded (script is deferred)
  if (document.readyState !== 'loading') {
    addRevealClasses();
    observeReveal();
    document.querySelectorAll('.aug-card').forEach(c => barObserver.observe(c));
    document.querySelectorAll('.n-stat-num[data-target]').forEach(el => counterObserver.observe(el));
    const termEl = document.getElementById('specsTerminal');
    if (termEl) terminalObserver.observe(termEl);
  }

})();
