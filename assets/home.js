// Homepage motion: Material 3 Expressive choreography with nav scroll gauge,
// interactive product switcher, and tighter scroll-linked transitions.
{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const io = t => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
  const out = t => 1 - (1 - t) ** 3;

  $('#yr').textContent = new Date().getFullYear();

  // DXLAB rate calculator — active in every mode including reduced motion
  const hrs = $('#hrs');
  const calc = () => {
    $('#ho').textContent = hrs.value;
    $('#rate').textContent = '$' + Math.round(72000 / 48 / hrs.value);
    hrs.style.setProperty('--f', ((hrs.value - 10) / 35) * 100 + '%');
  };
  hrs.addEventListener('input', calc);
  calc();

  const head = $('.bar');
  const root = document.documentElement;

  const placePill = (container, pill, btn) => {
    if (!container || !pill || !btn) return;
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  };

  if (!root.classList.contains('live') || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove('live');
  } else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const run = $('.run');
    const stage = $('.stage');
    const hero = $('.hero');
    const panel = $('.panel');
    const st = $$('.st');
    const tiles = $$('.tile');
    const dots = $$('.dot');
    const calcB = $('.calc');
    const ph = $('.ph');
    const stageNav = $('.stage-nav');
    const stagePill = $('.stage-pill');
    const stageBtns = $$('.stage-nav button');

    // Steps: 0 collage, 1..N individual products, END all together again
    const TINT = ['#dce8ff', '#e1f3ea', '#ffe9e1', '#dce8ff', '#ece8fb', '#fff1cc', '#eef2f8'];
    // Outer-perimeter orb positions so copy and screenshots sit on crisp pastel grounds
    const DOT = [
      [[-0.02, 0.94, 0.14], [1.01, 0.72, 0.13], [0.82, 1.08, 0.12]],
      [[-0.03, 1.04, 0.13], [1.02, 0.12, 0.11], [0.62, 1.12, 0.12]],
      [[-0.04, 1.04, 0.13], [1.02, 0.16, 0.12], [0.68, 1.12, 0.11]],
      [[-0.03, 1.04, 0.14], [1.01, 0.12, 0.11], [0.72, 1.12, 0.13]],
      [[-0.04, 1.04, 0.13], [1.02, 0.14, 0.12], [0.60, 1.12, 0.11]],
      [[-0.04, 1.06, 0.14], [1.02, 0.16, 0.13], [0.64, 1.12, 0.11]],
      [[-0.03, 1.02, 0.14], [1.02, 0.12, 0.11], [0.68, 1.12, 0.12]]
    ];
    const N = tiles.length;
    const END = N + 1;
    const MOVE = 1.0;
    const HOLD = 0.55;
    const LEN = END * MOVE + N * HOLD + 0.35;
    const at = k => k * (MOVE + HOLD);

    let W, H, S = [], TW, pan0, pan1, p = 0, small;
    let shown = -1;
    let activeTab = 1;

    const setStageTab = idx => {
      if (!stageNav || !stageBtns.length) return;
      const clamped = clamp(idx, 1, stageBtns.length);
      activeTab = clamped;
      stageBtns.forEach((btn, i) => {
        const on = i + 1 === clamped;
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.tabIndex = on ? 0 : -1;
        if (on) {
          placePill(stageNav, stagePill, btn);
          if (stageNav.scrollWidth > stageNav.clientWidth) {
            stageNav.scrollTo({ left: Math.max(0, btn.offsetLeft - 12), behavior: 'smooth' });
          }
        }
      });
    };

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      small = W < 861;
      const nav = small ? 64 : 72;
      const top = nav + hero.offsetHeight;
      pan0 = small
        ? [top, 12, -60, 12, 28]
        : [top, Math.max(40, (W - 1320) / 2), -60, Math.max(40, (W - 1320) / 2), 36];
      pan1 = small ? [nav + 4, 8, 8, 8, 26] : [nav + 10, 16, 16, 16, 30];

      const G = parseFloat(getComputedStyle(head).paddingLeft);
      const box = (x, y, w, o = 1) => ({ x, y, w, o });
      TW = small ? W - 40 : Math.min(W * 0.54, (H - nav - 165) * 1.6);

      // Mobile screenshot starts cleanly below the copy and switcher bar
      const under = Math.max(...st.slice(0, N).map(s => s.offsetTop + s.offsetHeight)) + 16;
      const my = Math.max(under, H - Math.min(TW / 1.6 + 170, H * 0.5));
      const mw = Math.min(TW, Math.max(160, (H - 64 - my) * 1.6));
      const main = small
        ? box((W - mw) / 2, my, mw)
        : box(W - G - TW + 8, nav + 24 + (H - nav - 24 - TW / 1.6) / 2, TW);

      const tw = small ? 52 : Math.max(84, W * 0.068);
      const ty = H - (small ? 24 : 44) - tw / 1.6;
      const thumb = i => box((small ? 28 : G + 4) + i * (tw + (small ? 8 : 12)), ty, tw);

      // Closing collage: 2 across top, remaining in a row below
      const gap = small ? 10 : 22;
      const full = small
        ? W - 56
        : Math.min(W * 0.55, (H - nav - 190) * 1.6 / (1 / 2 + 1 / (N - 2)));
      const g1 = (full - gap) / 2;
      const g2 = (full - gap * (N - 3)) / (N - 2);
      const gx = small ? 28 : W - G - full;
      const gy = small
        ? Math.max(H * 0.44, st[N].offsetTop + st[N].offsetHeight + 18)
        : nav + 26 + (H - nav - 26 - (g1 + g2) / 1.6 - gap) / 2;
      const grid = i =>
        i < 2
          ? box(gx + i * (g1 + gap), gy, g1)
          : box(gx + (i - 2) * (g2 + gap), gy + g1 / 1.6 + gap, g2);

      const cw = small ? W * 0.62 : Math.min(W * 0.36, 500);
      const cy = top + (small ? 26 : 44);
      const c = W / 2;
      const open = small
        ? [
            box(c - cw * 0.76, cy + cw * 0.42, cw),
            box(c + cw * 0.2, cy + cw * 1.02, cw),
            box(c - cw * 0.26, cy, cw),
            box(c - cw * 0.84, cy + cw * 1.14, cw),
            box(c - cw * 0.22, cy + cw * 0.76, cw)
          ]
        : [
            box(c - cw * 1.27, cy + 38, cw * 1.02),
            box(c + cw * 0.42, cy + cw * 0.74, cw),
            box(c - cw * 0.62, cy, cw * 1.24),
            box(c - cw * 1.42, cy + cw * 0.74, cw),
            box(c + cw * 0.27, cy + 38, cw * 1.02)
          ];

      S = tiles.map((_, i) =>
        Array.from({ length: END + 1 }, (_, k) =>
          k === 0
            ? open[i]
            : k === END
              ? grid(i)
              : k === i + 1
                ? main
                : k > i + 1
                  ? thumb(i)
                  : box(main.x - main.w * 0.12, H + 60, main.w * 1.24, 0)
        )
      );
      tiles.forEach(t => {
        t.style.width = TW + 'px';
      });
    };

    const draw = () => {
      const k = Math.min(N, Math.floor(p / (MOVE + HOLD)));
      const l = p - at(k);
      const t = clamp(l / MOVE);
      const e = io(t);
      const n = k + 1;
      const settled = t >= 1 ? n : t <= 0 ? k : -1;

      const q = k === 0 ? io(seg(t, 0, 0.7)) : 1;
      const I = pan0.map((v, i) => mix(v, pan1[i], q));
      panel.style.clipPath = `inset(${I[0]}px ${I[1]}px ${I[2]}px ${I[3]}px round ${I[4]}px)`;
      panel.style.backgroundColor = gsap.utils.interpolate(TINT[k], TINT[n], e);

      hero.style.transform = `translate3d(0, ${-q * H * 0.46}px, 0)`;
      hero.style.opacity = String(k === 0 ? 1 - seg(t, 0.06, 0.34) : 0);
      hero.style.visibility = k === 0 && t < 0.38 ? 'visible' : 'hidden';

      // Show product pill bar once the hero clears
      if (stageNav) {
        const navVisible = k > 0 || t > 0.46;
        stageNav.classList.toggle('is-on', navVisible);
        const tabIdx = k === 0 ? 1 : t > 0.4 ? n : k;
        if (tabIdx !== activeTab) setStageTab(tabIdx);
      }

      const M = Math.max(W, small ? H * 0.7 : 0);
      dots.forEach((d, i) => {
        const a = DOT[k][i];
        const b = DOT[n][i];
        d.style.transform = `translate3d(${mix(a[0], b[0], e) * W}px, ${(mix(a[1], b[1], e) - (small && i === 1 ? 0.14 * (k ? 1 : e) : 0)) * H}px, 0) scale(${(mix(a[2], b[2], e) * M) / 50})`;
      });

      tiles.forEach((el, i) => {
        const a = S[i][k];
        const b = S[i][n];
        let f = e;
        let o = 1;
        if (b.o && !a.o) f = out(seg(t, 0.06, 0.94));
        else if (a.o && !b.o) f = io(seg(t, 0, 0.72));
        else if (k && i + 1 === k) f = io(seg(t, 0, 0.7));
        else if (!a.o && !b.o) o = 0;

        const w = mix(a.w, b.w, f);
        el.style.transform = `translate3d(${mix(a.x, b.x, f)}px, ${mix(a.y, b.y, f)}px, 0) scale(${w / TW})`;
        el.style.opacity = String(o);
        el.style.visibility = o > 0 ? 'visible' : 'hidden';
        el.style.zIndex = String(
          k === 0 ? [t > 0.12 ? 6 : 3, 1, 5, 2, 4][i] : i + 1 === k ? 6 : i + 1 === n && k < N ? 5 : 3
        );
      });

      const near = i => (i === k ? 1 - seg(t, 0, 0.2) : i === n ? seg(t, 0.72, 0.95) : 0);
      const pop = (el, v) => {
        el.style.opacity = String(v);
        el.style.visibility = v > 0 ? 'visible' : 'hidden';
        el.style.transform = `translateY(${(1 - v) * 32}px)`;
      };
      pop(calcB, near(2));
      pop(ph, k === 0 ? Math.max(0, 1 - seg(t, 0, 0.3)) : near(3));

      st.forEach((s, i) => {
        const j = i + 1;
        const inn = j === n ? 1 : 0;
        const v = j === n ? 1 : j === k ? 1 - seg(t, 0, 0.22) : 0;
        s.style.visibility = v > 0 && (j !== n || t > (k && k < N ? 0.42 : 0.6)) ? 'visible' : 'hidden';
        s.style.zIndex = '7';
        [...s.children].forEach((c, m) => {
          const g = inn
            ? out(seg(t, (k && k < N ? 0.44 : 0.62) + m * 0.05, (k && k < N ? 0.74 : 0.84) + m * 0.05))
            : v;
          c.style.opacity = String(g);
          c.style.transform = `translate3d(0, ${inn ? (1 - g) * 42 : -(1 - g) * 24}px, 0)`;
        });
      });

      if (settled !== shown) {
        shown = settled;
        tiles.forEach((el, i) => {
          el.firstElementChild.tabIndex = settled === END || settled > i + 1 || settled === 0 ? 0 : -1;
        });
      }
    };

    measure();
    const set = s => {
      p = s.progress * LEN;
      draw();
    };
    ScrollTrigger.create({ trigger: run, start: 'top top', end: 'bottom bottom', onUpdate: set, onRefresh: set });

    const again = () => {
      measure();
      draw();
      if (stageNav && stageBtns[activeTab - 1]) {
        placePill(stageNav, stagePill, stageBtns[activeTab - 1]);
      }
    };
    new ResizeObserver(again).observe(stage);
    document.fonts?.ready.then(() => {
      again();
      ScrollTrigger.refresh();
    });

    const lenis = window.Lenis ? new Lenis({ lerp: 0.1 }) : null;
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    const topOf = el => {
      let y = 0;
      for (; el; el = el.offsetParent) y += el.offsetTop;
      return y;
    };
    const to = y => (lenis ? lenis.scrollTo(y, { duration: 1.05 }) : scrollTo({ top: y, behavior: 'smooth' }));
    const go = k => to(k ? (at(k - 1) + MOVE + HOLD * 0.3) / LEN * (run.offsetHeight - H) : 0);

    // Product switcher pill buttons + keyboard nav
    if (stageBtns.length) {
      setStageTab(1);
      stageBtns.forEach(btn => {
        btn.addEventListener('click', () => go(parseInt(btn.dataset.go, 10)));
      });
      stageNav.addEventListener('keydown', e => {
        let next = null;
        if (e.key === 'ArrowRight') next = (activeTab % stageBtns.length) + 1;
        else if (e.key === 'ArrowLeft') next = ((activeTab - 2 + stageBtns.length) % stageBtns.length) + 1;
        else if (e.key === 'Home') next = 1;
        else if (e.key === 'End') next = stageBtns.length;
        if (next !== null) {
          e.preventDefault();
          stageBtns[next - 1].focus({ preventScroll: true });
          go(next);
        }
      });
    }

    tiles.forEach((el, i) => {
      const b = el.firstElementChild;
      b.disabled = false;
      b.setAttribute('aria-label', 'Go to ' + b.dataset.name);
      b.addEventListener('click', () => go(i + 1));
    });

    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]:not([href="#ask"])');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const id = a.hash.slice(1);
      history.replaceState(null, '', id === 'top' ? location.pathname : a.hash);
      if (id === 'top') go(0);
      else if (id === 'products') go(1);
      else to(topOf($('#' + id)) - (id === 'talk' ? head.offsetHeight : 64));
      const el = id !== 'top' && document.getElementById(id);
      if (el) {
        if (el.tabIndex < 0) el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }
    });

    // Nav scroll progress gauge matching /about-ruther-bergonia/
    const progressBar = $('.read-progress span');
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15
        }
      });
    }

    root.classList.add('ready');

    // Hash arrivals from inner pages (/#work, /#products, /#talk). /#ask is handled by rubot.js
    const jump = () => {
      const id = location.hash.slice(1);
      const el = id && document.getElementById(id);
      if (!el || id === 'top' || id === 'ask') return;
      ScrollTrigger.refresh();
      const y =
        id === 'products'
          ? (at(0) + MOVE + HOLD * 0.3) / LEN * (run.offsetHeight - H)
          : topOf(el) - (id === 'talk' ? head.offsetHeight : 64);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
    };
    addEventListener('load', jump);
    addEventListener('hashchange', jump);

    // First view: crisp headline settle + tile rise
    gsap.from('.hero > *', { y: 16, duration: 0.72, stagger: 0.05, ease: 'power3.out', clearProps: 'transform' });
    gsap.from('.tile > *', { y: 88, duration: 0.95, stagger: 0.055, delay: 0.08, ease: 'power3.out', clearProps: 'transform', onComplete: draw });

    // SURI showcase depth settle & parallax
    gsap.from('.big .tx > *', {
      y: 22,
      duration: 0.7,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.big', start: 'top 88%', once: true }
    });
    gsap.from('.shot', {
      y: 64,
      ease: 'none',
      scrollTrigger: { trigger: '.big', start: 'top bottom', end: 'center center', scrub: 0.45 }
    });
    gsap.from('.shot img', {
      scale: 1.04,
      ease: 'none',
      scrollTrigger: { trigger: '.big', start: 'top bottom', end: 'center center', scrub: 0.45 }
    });

    // Cohesive section header & sibling card staggers
    gsap.from('.hd > *', {
      y: 22,
      duration: 0.7,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.hd', start: 'top 90%', once: true }
    });
    gsap.from('.cards a', {
      y: 28,
      duration: 0.72,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.cards', start: 'top 90%', once: true }
    });

    // Tabular number count-ups (never hides text)
    $$('.nums dt[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const counter = { v: 0 };
      ScrollTrigger.create({
        trigger: '.nums',
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            v: target,
            duration: 1.1,
            ease: 'power3.out',
            onUpdate: () => {
              el.textContent = Math.round(counter.v).toLocaleString() + suffix;
            },
            onComplete: () => {
              el.textContent = target.toLocaleString() + suffix;
            }
          });
        }
      });
    });

    // Experience & Quick answers subtle row settles
    gsap.from('#experience li', {
      y: 22,
      duration: 0.65,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '#experience ul', start: 'top 90%', once: true }
    });
    gsap.from('#answers details', {
      y: 18,
      duration: 0.6,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '#answers .in > div', start: 'top 90%', once: true }
    });

    // Closing panel orb parallax + form card settle
    gsap.from('.end > i', {
      y: i => [180, -140, 220][i],
      x: i => [-110, 120, 40][i],
      ease: 'none',
      scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'top 18%', scrub: 0.6 }
    });
    gsap.from('#msg', {
      y: 24,
      duration: 0.75,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.end', start: 'top 82%', once: true }
    });

    // Subtle periodic wink on Ru Bot
    const wink = () => {
      gsap.to('.ru g', { scaleY: 0.1, duration: 0.08, yoyo: true, repeat: 1 });
      gsap.delayedCall(gsap.utils.random(3, 6), wink);
    };
    gsap.delayedCall(3, wink);
  }
}
