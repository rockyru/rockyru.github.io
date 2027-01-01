// Shared Google Design / Material 3 Expressive motion for Work, Services, and Case Studies.
// Progressive enhancement: all content stays visible without JS or under reduced motion.
{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const topbar = $('.topbar');

  const placePill = (container, pill, btn) => {
    if (!container || !pill || !btn) return;
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  };

  // 1. Segmented Filter Bar (e.g., /work/ All / University / Products & clients)
  const initFilterBar = () => {
    const bar = $('.seg-bar');
    const indicator = $('.seg-indicator');
    const buttons = $$('.seg-btn');
    if (!bar || !buttons.length) return;

    const items = $$('[data-group]');
    let current = 0;

    const apply = (idx, focusBtn = false) => {
      current = idx;
      const filter = buttons[idx].dataset.filter;
      buttons.forEach((b, i) => {
        const on = i === idx;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        if (on) {
          placePill(bar, indicator, b);
          if (focusBtn) b.focus({ preventScroll: true });
        }
      });

      const shown = [];
      items.forEach(el => {
        const match = filter === 'all' || el.dataset.group === filter;
        el.hidden = !match;
        if (match && !el.classList.contains('work-group-head')) shown.push(el);
      });

      if (!reduced && window.gsap) {
        gsap.fromTo(
          shown,
          { y: 14, opacity: 0.78 },
          { y: 0, opacity: 1, duration: 0.36, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };

    buttons.forEach((btn, i) => btn.addEventListener('click', () => apply(i)));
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

    placePill(bar, indicator, buttons[0]);
    document.fonts?.ready.then(() => placePill(bar, indicator, buttons[current]));
    if (window.ResizeObserver) {
      new ResizeObserver(() => placePill(bar, indicator, buttons[current])).observe(bar);
    }
  };
  initFilterBar();

  // Default active step/TOC state for reduced-motion or no-GSAP fallback
  $$('.m3-steps').forEach(list => {
    const first = list.querySelector('.m3-step');
    if (first && (reduced || !root.classList.contains('live') || !window.gsap || !window.ScrollTrigger)) {
      first.classList.add('is-active');
    }
  });
  const tocLinks = $$('.cs-toc a');
  if (tocLinks.length && (reduced || !root.classList.contains('live') || !window.gsap || !window.ScrollTrigger)) {
    tocLinks[0].classList.add('is-active');
  }

  // 2. Live Scroll Choreography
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
      if (lenis) lenis.scrollTo(y, { duration: 1.0 });
      else scrollTo({ top: y, behavior: 'smooth' });
    };

    // Smooth internal anchor scrolling (never hijack #ask)
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]:not([href="#ask"])');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = a.hash.slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      history.replaceState(null, '', a.hash);
      scrollToY(Math.max(0, topOf(target) - (topbar ? topbar.offsetHeight : 72) - 16));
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

    // Hero entrance (visible default — never animates from opacity 0)
    if ($('.m3-hero')) {
      gsap.from('.m3-hero > *', {
        y: 16,
        duration: 0.7,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    }

    // Framed showcase stage subtle depth parallax
    $$('.m3-parallax').forEach(wrap => {
      const img = wrap.querySelector('.m3-frame > img');
      gsap.from(wrap, {
        y: 34,
        ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'center center', scrub: 0.45 }
      });
      if (img) {
        gsap.from(img, {
          scale: 1.035,
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'center center', scrub: 0.45 }
        });
      }
    });

    $$('.m3-phone').forEach(ph => {
      gsap.from(ph, {
        y: 18,
        ease: 'none',
        scrollTrigger: { trigger: ph.parentElement, start: 'top 92%', end: 'center center', scrub: 0.45 }
      });
    });

    // Sticky stacked cards deck (Services: What every plan includes)
    $$('.deck').forEach(deck => {
      const cards = [...deck.querySelectorAll('.deck-card')];
      for (let i = 0; i < cards.length - 1; i++) {
        const targetScale = 1 - (cards.length - 1 - i) * 0.022;
        gsap.fromTo(
          cards[i],
          { scale: 1 },
          {
            scale: targetScale,
            ease: 'none',
            scrollTrigger: {
              trigger: cards[i + 1],
              start: 'top 80%',
              end: 'top 24%',
              scrub: 0.25,
              invalidateOnRefresh: true
            }
          }
        );
      }
    });

    // Scroll-scrubbed vertical step spines
    $$('.m3-steps').forEach(list => {
      const fill = list.querySelector('.spine-fill');
      const steps = [...list.querySelectorAll('.m3-step')];
      if (fill) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: list, start: 'top 72%', end: 'bottom 58%', scrub: 0.2 }
          }
        );
      }
      steps.forEach(step => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 66%',
          onEnter: () => step.classList.add('is-active'),
          onLeaveBack: () => step.classList.remove('is-active')
        });
      });
      if (steps.length) steps[0].classList.add('is-active');
    });

    // Case study sticky TOC active tracking
    if (tocLinks.length) {
      const sections = tocLinks
        .map(a => ({ a, el: document.querySelector(a.getAttribute('href')) }))
        .filter(x => x.el);

      const activate = a => {
        tocLinks.forEach(l => {
          const on = l === a;
          l.classList.toggle('is-active', on);
          if (on) l.setAttribute('aria-current', 'location');
          else l.removeAttribute('aria-current');
        });
      };
      if (sections.length) activate(sections[0].a);

      sections.forEach(({ a, el }) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => activate(a),
          onEnterBack: () => activate(a)
        });
      });
    }

    // Cohesive sibling staggers (single trigger per group)
    const staggerGroup = (containerSel, childSel, y = 24) => {
      $$(containerSel).forEach(parent => {
        const kids = parent.querySelectorAll(childSel);
        if (!kids.length) return;
        gsap.from(kids, {
          y,
          duration: 0.68,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: parent, start: 'top 90%', once: true }
        });
      });
    };

    staggerGroup('.work-grid', '.work-card', 28);
    staggerGroup('.pain-grid', '.pain-card', 24);
    staggerGroup('.price-grid', '.price-card', 26);
    staggerGroup('.cs-grid2', '.cs-box', 22);
    staggerGroup('.cs-related', 'a', 18);
    staggerGroup('.cs-specs', 'li', 16);
    staggerGroup('.m3-faq', 'details', 14);
    staggerGroup('.cs-metrics', '.cs-metric', 20);

    // Section hairline draws
    $$('.cs-rule').forEach(rule => {
      gsap.from(rule, {
        scaleX: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: rule.parentElement, start: 'top 92%', once: true }
      });
    });

    // Tabular number count-ups
    $$('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const counter = { v: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            v: target,
            duration: 1.0,
            ease: 'power3.out',
            onUpdate: () => {
              el.textContent = prefix + Math.round(counter.v).toLocaleString() + suffix;
            },
            onComplete: () => {
              el.textContent = prefix + target.toLocaleString() + suffix;
            }
          });
        }
      });
    });

    // Closing panel orb parallax
    const endOrbs = $$('.m3-end .end-orb');
    if (endOrbs.length) {
      gsap.from(endOrbs, {
        y: i => [180, -140, 220][i],
        x: i => [-110, 120, 40][i],
        ease: 'none',
        scrollTrigger: { trigger: '.m3-end', start: 'top bottom', end: 'top 18%', scrub: 0.6 }
      });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    root.classList.add('ready');
  }
}
