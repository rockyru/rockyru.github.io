// About page motion: Google Design / Material 3 Expressive choreography.
// Progressive enhancement: content stays visible without JS or with reduced motion.
{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const io = t => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const topbar = $('.topbar');

  // Shared helper to slide a pill indicator under an active tab button
  const placePill = (container, pill, btn) => {
    if (!container || !pill || !btn) return;
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  };

  // Real product screenshot frames in the "What I do" stage
  const shots = $$('.arch-shot');
  const setShot = idx => {
    shots.forEach((shot, i) => {
      const on = i === idx;
      shot.classList.toggle('is-active', on);
      shot.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  };

  // 1. Architecture Discipline Tabs (active in every mode)
  const archPanel = $('.arch-panel');
  const archTabsWrap = $('.arch-tabs');
  const archPill = $('.arch-pill');
  const archTabs = $$('.arch-tab');
  const archSteps = $$('.arch-step');
  let activeArch = 0;

  const setArch = (idx, focusTab = false) => {
    const next = clamp(idx, 0, archSteps.length - 1);
    activeArch = next;
    if (archPanel) archPanel.dataset.active = String(next);
    archTabs.forEach((btn, i) => {
      const on = i === next;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
      if (on) {
        placePill(archTabsWrap, archPill, btn);
        if (archTabsWrap && archTabsWrap.scrollWidth > archTabsWrap.clientWidth) {
          const target = Math.max(0, btn.offsetLeft - 12);
          archTabsWrap.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' });
        }
        if (focusTab) btn.focus({ preventScroll: true });
      }
    });
    archSteps.forEach((s, i) => {
      const on = i === next;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    setShot(next);
  };

  if (archTabs.length) {
    setArch(0);
    document.fonts?.ready.then(() => placePill(archTabsWrap, archPill, archTabs[activeArch]));
    if (archTabsWrap && window.ResizeObserver) {
      new ResizeObserver(() => placePill(archTabsWrap, archPill, archTabs[activeArch])).observe(archTabsWrap);
    }
    archTabsWrap?.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowRight') next = (activeArch + 1) % archTabs.length;
      else if (e.key === 'ArrowLeft') next = (activeArch - 1 + archTabs.length) % archTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = archTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        scrollOrSwitchArch(next, true);
      }
    });
  }

  let desktopGoToArch = null;
  const scrollOrSwitchArch = (idx, fromKey = false) => {
    if (desktopGoToArch) {
      desktopGoToArch(idx);
      if (fromKey && archTabs[idx]) archTabs[idx].focus({ preventScroll: true });
    } else {
      setArch(idx, fromKey);
    }
  };

  archTabs.forEach((btn, i) => {
    btn.addEventListener('click', () => scrollOrSwitchArch(i));
  });

  // 2. Material 3 Segmented Stack Explorer (works with or without motion)
  const stackWrap = $('.stack-groups');
  const stackCards = $$('.stack-group');
  let stackTriggers = [];

  const initStackFilter = () => {
    const bar = $('.seg-bar');
    const indicator = $('.seg-indicator');
    const buttons = $$('.seg-btn');
    if (!bar || !buttons.length || !stackCards.length) return;

    let current = 0;
    const apply = (idx, focusBtn = false) => {
      current = idx;
      const filter = buttons[idx].dataset.filter;
      const filtered = filter !== 'all';
      buttons.forEach((b, i) => {
        const on = i === idx;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        if (on) {
          placePill(bar, indicator, b);
          if (focusBtn) b.focus({ preventScroll: true });
        }
      });

      if (stackWrap) stackWrap.classList.toggle('is-filtered', filtered);
      stackTriggers.forEach(t => filtered ? t.disable(false) : t.enable(false));

      const shown = [];
      stackCards.forEach(g => {
        const match = !filtered || g.dataset.cat === filter;
        g.hidden = !match;
        if (match) shown.push(g);
      });

      if (window.gsap) {
        gsap.set(stackCards, { clearProps: 'transform' });
        if (!reduced) {
          gsap.fromTo(
            shown,
            { y: 12, opacity: 0.72 },
            { y: 0, opacity: 1, duration: 0.34, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        }
      }
      if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
      }
    };

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => apply(i));
    });

    bar.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowRight') next = (current + 1) % buttons.length;
      else if (e.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = buttons.length - 1;
      if (next !== null) {
        e.preventDefault();
        apply(next, true);
      }
    });

    // Initial position
    placePill(bar, indicator, buttons[0]);
    document.fonts?.ready.then(() => placePill(bar, indicator, buttons[current]));
    if (window.ResizeObserver) {
      new ResizeObserver(() => placePill(bar, indicator, buttons[current])).observe(bar);
    }
  };
  initStackFilter();

  // Keep first timeline item marked active on reduced motion / non-GSAP fallback
  const tlItems = $$('.tl-item');
  if (tlItems.length && (reduced || !root.classList.contains('live') || !window.gsap || !window.ScrollTrigger)) {
    tlItems[0].classList.add('is-active');
  }

  // 3. Scroll-Driven Choreography (only when live + GSAP + ScrollTrigger available)
  if (!root.classList.contains('live') || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove('live');
  } else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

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

    const scrollToY = y => {
      if (lenis) lenis.scrollTo(y, { duration: 1.05 });
      else scrollTo({ top: y, behavior: 'smooth' });
    };

    // Smooth internal anchor scrolling (never hijack #ask — owned by rubot.js)
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]:not([href="#ask"])');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = a.hash.slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      history.replaceState(null, '', a.hash);
      scrollToY(Math.max(0, topOf(target) - (topbar ? topbar.offsetHeight : 72) - 8));
    });

    // Reading progress hairline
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

    // Opening hero gentle entrance (never hides opacity to 0)
    gsap.from('.about-hero > *', {
      y: 16,
      duration: 0.72,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    // Desktop-only pinned Architecture Stage choreography via matchMedia
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const run = $('.about-run');
      const stage = $('.about-stage');
      const hero = $('.about-hero');
      const archInner = $('.arch-inner');
      const orbs = $$('.arch-panel .orb');
      if (!run || !stage || !hero || !archPanel || !archInner) return;

      const TINTS = ['#dce8ff', '#e1f3ea', '#fff1cc', '#ece8fb'];
      // Keep orbs strictly in outer perimeter corners so copy stays crisp on clean tint grounds
      const ORBS = [
        [[-0.01, 0.94, 2.5], [0.99, 0.14, 2.5], [0.76, 1.02, 2.0]],
        [[-0.02, 0.98, 2.3], [1.01, 0.12, 2.2], [0.62, 1.04, 2.2]],
        [[-0.02, 0.96, 2.1], [1.00, 0.88, 2.6], [0.42, 1.06, 1.9]],
        [[-0.01, 0.92, 2.4], [0.99, 0.12, 2.4], [0.70, 1.02, 2.1]]
      ];

      let W = 0, H = 0, pan0 = [0, 0, 0, 0, 32], pan1 = [0, 0, 0, 0, 30], peekShiftY = 0;
      let currentStage = 0;

      const measure = () => {
        W = stage.clientWidth;
        H = stage.clientHeight;
        const navH = topbar ? topbar.offsetHeight : 72;
        const side0 = Math.max(24, (W - 1360) / 2);
        const top0 = Math.min(H - 140, navH + hero.offsetHeight + 4);
        pan0 = [top0, side0, -48, side0, 32];
        pan1 = [navH + 10, 16, 16, 16, 30];
        // Offset .arch-inner downward while peeking so "What I do" + tabs frame the top edge cleanly
        const restTop = Math.max(96, (H - archInner.offsetHeight) / 2 + 30);
        peekShiftY = Math.max(0, (top0 + 36) - restTop);
      };

      const render = p => {
        // Phase 0 -> 0.18 expands the panel from peek framing into full framed canvas
        const expand = io(seg(p, 0, 0.18));
        const I = pan0.map((v, i) => mix(v, pan1[i], expand));
        archPanel.style.clipPath = `inset(${I[0]}px ${I[1]}px ${I[2]}px ${I[3]}px round ${I[4]}px)`;
        archInner.style.transform = `translate3d(0, ${(1 - expand) * peekShiftY}px, 0)`;

        hero.style.transform = `translate3d(0, ${-expand * H * 0.42}px, 0)`;
        hero.style.opacity = String(1 - seg(p, 0.02, 0.14));
        hero.style.visibility = p < 0.16 ? 'visible' : 'hidden';

        // Map p in [0.18, 1.0] across 4 disciplines (0..3)
        const sProg = seg(p, 0.18, 0.98) * (TINTS.length - 1);
        const k = Math.min(TINTS.length - 2, Math.floor(sProg));
        const f = io(clamp(sProg - k));
        const nextIdx = clamp(Math.round(sProg), 0, TINTS.length - 1);

        archPanel.style.backgroundColor = gsap.utils.interpolate(TINTS[k], TINTS[k + 1], f);
        orbs.forEach((orb, i) => {
          const a = ORBS[k][i];
          const b = ORBS[k + 1][i];
          orb.style.transform = `translate3d(${mix(a[0], b[0], f) * W}px, ${mix(a[1], b[1], f) * H}px, 0) scale(${mix(a[2], b[2], f)})`;
        });

        if (nextIdx !== currentStage) {
          currentStage = nextIdx;
          setArch(nextIdx);
        }
      };

      measure();
      render(0);

      const st = ScrollTrigger.create({
        trigger: run,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: self => render(self.progress),
        onRefresh: self => {
          measure();
          render(self.progress);
        }
      });

      const ro = new ResizeObserver(() => {
        measure();
        render(st.progress);
        placePill(archTabsWrap, archPill, archTabs[currentStage]);
      });
      ro.observe(stage);

      desktopGoToArch = idx => {
        const total = run.offsetHeight - stage.clientHeight;
        const targetRatio = 0.18 + (idx / (TINTS.length - 1)) * 0.8;
        scrollToY(topOf(run) + total * targetRatio);
      };

      return () => {
        desktopGoToArch = null;
        ro.disconnect();
        st.kill();
        archPanel.style.clipPath = '';
        archPanel.style.backgroundColor = '';
        archInner.style.transform = '';
        hero.style.transform = '';
        hero.style.opacity = '';
        hero.style.visibility = '';
        orbs.forEach(o => { o.style.transform = ''; });
      };
    });

    // Career Timeline scroll-scrubbed spine & live year counter
    const track = $('.hist-track');
    const spineFill = $('.spine-fill');
    const yearEl = $('.hist-year span');
    let shownYear = yearEl ? yearEl.textContent : '';

    const setYear = yr => {
      if (!yearEl || !yr || yr === shownYear) return;
      shownYear = yr;
      gsap.to(yearEl, {
        y: -14,
        opacity: 0,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: () => {
          yearEl.textContent = yr;
          gsap.fromTo(
            yearEl,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.24, ease: 'power3.out' }
          );
        }
      });
    };

    if (track && spineFill) {
      gsap.fromTo(
        spineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: track,
            start: 'top 65%',
            end: 'bottom 55%',
            scrub: 0.2
          }
        }
      );
    }

    tlItems.forEach((item, i) => {
      const yr = item.dataset.year;
      ScrollTrigger.create({
        trigger: item,
        start: 'top 64%',
        end: 'bottom 42%',
        onEnter: () => {
          tlItems.forEach(x => x.classList.remove('is-active'));
          item.classList.add('is-active');
          setYear(yr);
        },
        onEnterBack: () => {
          tlItems.forEach(x => x.classList.remove('is-active'));
          item.classList.add('is-active');
          setYear(yr);
        },
        onLeaveBack: () => {
          if (i === 0) {
            item.classList.add('is-active');
            setYear(yr);
          }
        }
      });
    });

    if (tlItems.length) tlItems[0].classList.add('is-active');

    // Sticky stacked cards deck: gentle physical depth scaling as subsequent cards arrive
    const initStackDeck = () => {
      if (!stackWrap || stackCards.length < 2) return;
      for (let i = 0; i < stackCards.length - 1; i++) {
        const targetScale = 1 - (stackCards.length - 1 - i) * 0.022;
        const tween = gsap.fromTo(
          stackCards[i],
          { scale: 1 },
          {
            scale: targetScale,
            ease: 'none',
            scrollTrigger: {
              trigger: stackCards[i + 1],
              start: 'top 80%',
              end: 'top 24%',
              scrub: 0.25,
              invalidateOnRefresh: true
            }
          }
        );
        if (tween.scrollTrigger) stackTriggers.push(tween.scrollTrigger);
      }
    };
    initStackDeck();

    // Subtle scroll rises (never zero opacity so content stays visible if skipped)
    $$('.prod-link').forEach(el => {
      gsap.from(el, {
        y: 26,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true }
      });
    });

    // Principle hairline draw-in + gentle text rise
    $$('.prin-item').forEach(item => {
      const rule = item.querySelector('.prin-rule');
      if (rule) {
        gsap.from(rule, {
          scaleX: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: item, start: 'top 90%', once: true }
        });
      }
      gsap.from(item.querySelector('.prin-body'), {
        y: 22,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: item, start: 'top 92%', once: true }
      });
    });

    // Closing panel orb parallax (bookends homepage motion)
    const endOrbs = $$('.about-end .end-orb');
    if (endOrbs.length) {
      gsap.from(endOrbs, {
        y: i => [180, -140, 220][i],
        x: i => [-110, 120, 40][i],
        ease: 'none',
        scrollTrigger: {
          trigger: '.about-end',
          start: 'top bottom',
          end: 'top 18%',
          scrub: 0.6
        }
      });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    root.classList.add('ready');
  }
}
