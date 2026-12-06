import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const CELL = 4;
const DOT = 2;
const cleanups = [];
function teardown() {
  while (cleanups.length) {
    try { cleanups.pop()(); } catch {}
  }
}

function sampleField(mode, x, y, cols, rows, t, opt) {
  const u = x / cols;
  const v = y / rows;
  const n = 0.5 + 0.5 * (Math.sin(x * 0.085 + t * 0.65) * Math.cos(y * 0.105 - t * 0.45) * 0.6 + Math.sin((x - y) * 0.045 + t * 0.3) * 0.4);

  if (mode === 'rain') {
    const seed = Math.sin(x * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    const speed = 0.035 + r * 0.075;
    let s = (v * 0.82 - t * speed + r * 7) % 1;
    if (s < 0) s += 1;
    const streak = r > 0.54 ? Math.pow(s, 10) : 0;
    const fall = 1 - Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 1.25);
    return Math.max(streak * 1.15, fall * fall * n * 0.36);
  }

  if (mode === 'lines') {
    const a = opt.angle;
    const p = (u * Math.cos(a) + v * Math.sin(a)) * 8.5 - t * 0.24 + n * 1.5;
    const band = Math.pow(0.5 + 0.5 * Math.sin(p * Math.PI), 6);
    const fall = 1 - Math.min(0.55, Math.hypot((u - 0.5) * 0.75, v - 0.5) * 0.85);
    return band * fall * 1.05 + fall * 0.14 * n;
  }

  const aspect = rows > 0 ? Math.min(cols / rows, 1.35) : 1;
  const d = Math.hypot((u - opt.fx) * aspect, v - opt.fy) / opt.radius;
  const base = Math.max(0, 1 - d);
  let val = (Math.pow(base, 1.8) * (0.3 + 0.85 * n * n) + 0.08 * n) * opt.gain;
  if (opt.pointerBoost > 0.01) {
    const pd = Math.hypot((u - opt.targetFx) * aspect, v - opt.targetFy) / 0.42;
    const pBase = Math.max(0, 1 - pd);
    val += Math.pow(pBase, 2.2) * 0.42 * opt.pointerBoost;
  }

  return val;
}

function initDitherCanvases() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const canvases = document.querySelectorAll('canvas[data-dither]');

  canvases.forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const mode = canvas.dataset.mode || 'glow';
    const [initFx, initFy] = (canvas.dataset.focus || '0.5,0.4').split(',').map(Number);
    const interactive = canvas.dataset.interactive === 'true' && finePointer;
    const opt = {
      fx: initFx,
      fy: initFy,
      targetFx: initFx,
      targetFy: initFy,
      pointerBoost: 0,
      targetBoost: 0,
      radius: Number(canvas.dataset.radius || (mode === 'glow' && initFy < 0.25 ? 1.2 : 0.9)),
      gain: Number(canvas.dataset.gain || 1),
      angle: Number(canvas.dataset.angle || 0.6)
    };

    let cols = 0;
    let rows = 0;
    let visible = false;
    let lastFrame = 0;
    let rafId = 0;
    let destroyed = false;
    const start = performance.now() - Math.random() * 16000;
    const resolveHue = () => canvas.dataset.hue || getComputedStyle(document.documentElement).getPropertyValue('--dither-hue').trim() || '#ffcc4d';

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
    };

    const draw = (now) => {
      if (!cols || !rows) return;
      const t = (now - start) / 1000;

      if (interactive) {
        opt.fx += (initFx + (opt.targetFx - initFx) * 0.16 - opt.fx) * 0.08;
        opt.fy += (initFy + (opt.targetFy - initFy) * 0.16 - opt.fy) * 0.08;
        opt.pointerBoost += (opt.targetBoost - opt.pointerBoost) * 0.1;
      }

      ctx.clearRect(0, 0, cols * CELL, rows * CELL);
      ctx.fillStyle = resolveHue();
      ctx.beginPath();
      for (let y = 0; y < rows; y++) {
        const bayerRow = (y & 3) * 4;
        for (let x = 0; x < cols; x++) {
          if (sampleField(mode, x, y, cols, rows, t, opt) > BAYER[bayerRow + (x & 3)]) ctx.rect(x * CELL, y * CELL, DOT, DOT);
        }
      }
      ctx.fill();
    };

    const loop = (now) => {
      if (!visible || destroyed) return;
      if (now - lastFrame > 65) {
        draw(now);
        lastFrame = now;
      }
      rafId = requestAnimationFrame(loop);
    };

    resize();
    draw(performance.now());

    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(canvas);

    let io = null;
    if (!reduce) {
      io = new IntersectionObserver(([entry]) => {
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was) rafId = requestAnimationFrame(loop);
      });
      io.observe(canvas);
    }

    const host = canvas.parentElement;
    const onMove = (e) => {
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      opt.targetFx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      opt.targetFy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      opt.targetBoost = 1;
    };
    const onLeave = () => {
      opt.targetFx = initFx;
      opt.targetFy = initFy;
      opt.targetBoost = 0;
    };

    if (interactive && host && !reduce) {
      host.addEventListener('pointermove', onMove, { passive: true });
      host.addEventListener('pointerleave', onLeave, { passive: true });
    }

    const onTheme = () => draw(performance.now());
    window.addEventListener('site-theme-change', onTheme);

    cleanups.push(() => {
      destroyed = true;
      visible = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      if (interactive && host && !reduce) {
        host.removeEventListener('pointermove', onMove);
        host.removeEventListener('pointerleave', onLeave);
      }
      window.removeEventListener('site-theme-change', onTheme);
    });
  });
}

function initSpotlightCards() {
  if (!window.matchMedia('(hover: hover)').matches) return;

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    card.addEventListener('pointermove', onMove, { passive: true });
    cleanups.push(() => card.removeEventListener('pointermove', onMove));
  });
}

function initSmoothScrollAndGsap() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (reduce) return;
  let lenis = null;
  let tick = null;

  if (!isTouch) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false
    });
    lenis.on('scroll', ScrollTrigger.update);
    tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  const ctx = gsap.context(() => {
    const bar = document.getElementById('scroll-progress');
    if (bar) {
      gsap.to(bar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true }
      });
    }

    if (!isTouch) {
      document.querySelectorAll('[data-scroll-stage]').forEach((el) => {
        gsap.to(el, {
          y: -30,
          scale: 0.965,
          opacity: 0.65,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 18%', end: 'bottom top', scrub: true }
        });
      });

      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const shift = Number(el.dataset.parallax || -32);
        gsap.to(el, {
          y: shift,
          ease: 'none',
          scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    }

    document.querySelectorAll('[data-clip-reveal]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)', y: 26, opacity: 0 }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'clipPath,transform',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    document.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.fromTo(el, { y: 34, opacity: 0, scale: 0.98 }, {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 89%', once: true }
      });
    });

    document.querySelectorAll('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;
      gsap.fromTo(items, { y: 20, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.055,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: group, start: 'top 86%', once: true }
      });
    });
  });

  ScrollTrigger.refresh();

  cleanups.push(() => {
    ctx.revert();
    if (tick) gsap.ticker.remove(tick);
    lenis?.destroy();
  });
}

function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const onClick = async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try { await navigator.clipboard.writeText(value); } catch { return; }
      const label = btn.querySelector('[data-copy-label]') || btn;
      const prev = label.textContent || '';
      label.textContent = 'Copied';
      btn.setAttribute('data-copied', 'true');
      setTimeout(() => {
        label.textContent = prev;
        btn.removeAttribute('data-copied');
      }, 1500);
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('portfolio-theme', theme); } catch {}
  window.dispatchEvent(new CustomEvent('site-theme-change', { detail: theme }));
}

function initThemeButtons() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    const onClick = () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });
}

function initAll() {
  teardown();
  initDitherCanvases();
  initSpotlightCards();
  initSmoothScrollAndGsap();
  initCopyButtons();
  initThemeButtons();
}

document.addEventListener('astro:before-swap', teardown);
document.addEventListener('astro:after-swap', () => {
  try {
    const saved = localStorage.getItem('portfolio-theme');
    document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
  } catch {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
});

document.addEventListener('astro:page-load', initAll);
window.__toggleSiteTheme = () => {
  const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
};