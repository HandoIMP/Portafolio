import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

const NAVBAR_OFFSET_PX = 96;

function revealImmediately(): void {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    el.setAttribute('data-reveal', 'visible');
    el.style.opacity = '1';
    el.style.visibility = 'visible';
    el.style.transform = 'none';
  });
  document.querySelectorAll<HTMLElement>('[data-reveal-item]').forEach((el) => {
    el.setAttribute('data-reveal-item', 'visible');
    el.style.opacity = '1';
    el.style.visibility = 'visible';
    el.style.transform = 'none';
  });
}

function initSmoothScroll(): ScrollSmoother | null {
  const wrapper = document.getElementById('smooth-wrapper');
  const content = document.getElementById('smooth-content');
  if (!wrapper || !content) return null;

  const existing = ScrollSmoother.get();
  if (existing) existing.kill();

  const smoother = ScrollSmoother.create({
    wrapper,
    content,
    smooth: 1.15,
    effects: true,
    smoothTouch: 0.1,
  });

  // Sticky sidebar support inside ScrollSmoother (e.g. /trabajo/[slug])
  const stickyAside = document.querySelector<HTMLElement>('[data-sticky-aside]');
  const stickyContainer = stickyAside?.closest<HTMLElement>('[data-sticky-container]');
  if (stickyAside && stickyContainer && window.matchMedia('(min-width: 1024px)').matches) {
    ScrollTrigger.create({
      trigger: stickyContainer,
      start: 'top 112px',
      end: () => `+=${Math.max(0, stickyContainer.offsetHeight - stickyAside.offsetHeight)}`,
      pin: stickyAside,
      pinSpacing: false,
      invalidateOnRefresh: true,
    });
  }

  // Smooth anchor scrolling compatible with ScrollSmoother
  document.addEventListener('click', (event) => {
    const targetEl = event.target as HTMLElement | null;
    const anchor = targetEl?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const url = new URL(anchor.href, window.location.origin);
    const samePage =
      url.origin === window.location.origin &&
      url.pathname.replace(/\/+$/, '') === window.location.pathname.replace(/\/+$/, '');

    if (!samePage || !url.hash) return;

    const destination = document.getElementById(url.hash.slice(1));
    if (!destination) return;

    event.preventDefault();
    smoother.scrollTo(destination, true, `top ${NAVBAR_OFFSET_PX}px`);
    if (window.location.hash !== url.hash) {
      history.pushState(null, '', url.hash);
    }
  });

  // Support incoming URL hash navigation (e.g. /contacto -> /#trabajo)
  if (window.location.hash) {
    const initialTarget = document.getElementById(window.location.hash.slice(1));
    if (initialTarget) {
      requestAnimationFrame(() => {
        smoother.scrollTo(initialTarget, false, `top ${NAVBAR_OFFSET_PX}px`);
      });
    }
  }

  // Recalculate document height when accordions (<details>) toggle or content resizes
  document.querySelectorAll('details').forEach((details) => {
    details.addEventListener('toggle', () => {
      ScrollTrigger.refresh();
    });
  });

  if ('ResizeObserver' in window) {
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
    ro.observe(content);
  }

  window.addEventListener(
    'load',
    () => {
      ScrollTrigger.refresh();
    },
    { once: true }
  );

  return smoother;
}

function initScrollReveals(): void {
  const revealBlocks = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  revealBlocks.forEach((el) => {
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform',
        onStart: () => el.setAttribute('data-reveal', 'visible'),
        onComplete: () => el.setAttribute('data-reveal', 'visible'),
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  const revealItems = gsap.utils.toArray<HTMLElement>(
    '[data-reveal-item]:not([data-team-card-item])'
  );
  if (revealItems.length > 0) {
    gsap.set(revealItems, { autoAlpha: 0, y: 20 });
    ScrollTrigger.batch(revealItems, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => {
        batch.forEach((el) => el.setAttribute('data-reveal-item', 'visible'));
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      },
    });
  }
}

function initNavActiveState(): (() => void) | undefined {
  if (document.documentElement.dataset.navActiveEnabled !== 'true') return undefined;

  const links = gsap.utils.toArray<HTMLAnchorElement>('[data-nav-item]');
  const sectionIds = ['equipo', 'trabajo', 'servicios'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));

  if (links.length === 0 || sections.length === 0) return undefined;

  const setActive = (key: string | null) => {
    links.forEach((link) => {
      const match = link.dataset.navItem === key;
      link.classList.toggle('bg-ink', match);
      link.classList.toggle('text-canvas', match);
      link.classList.toggle('text-ink/75', !match);
      if (match) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const updateActive = () => {
    const marker = window.innerHeight * 0.35;
    let activeSection: HTMLElement | null = null;

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom > marker) {
        activeSection = section;
      }
    });

    setActive(activeSection?.id || null);
  };

  const trigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: updateActive,
    onRefresh: updateActive,
  });

  updateActive();

  return () => trigger.kill();
}

function initHeroScrollShade(): void {
  const stages = gsap.utils.toArray<HTMLElement>('[data-hero-stage]');
  stages.forEach((stage) => {
    const shade = stage.querySelector<HTMLElement>('[data-hero-shade]');
    if (!shade) return;

    gsap.fromTo(
      shade,
      { autoAlpha: 0 },
      {
        autoAlpha: 0.62,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: () => `bottom ${Math.min(stage.offsetHeight / 2, window.innerHeight)}px`,
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      }
    );
  });
}

function initTeamCardSpread(): void {
  const groups = gsap.utils.toArray<HTMLElement>('[data-team-cards]');
  groups.forEach((group) => {
    const cards = gsap.utils.toArray<HTMLElement>(
      group.querySelectorAll('[data-team-card-item]')
    );
    if (cards.length === 0) return;

    cards.forEach((card) => card.setAttribute('data-reveal-item', 'visible'));

    gsap.set(cards, {
      zIndex: (index) => cards.length - index,
    });

    const getStackOffset = (index: number) => {
      const groupRect = group.getBoundingClientRect();
      const cardRects = cards.map((card) => {
        const rect = card.getBoundingClientRect();
        const x = Number.parseFloat(String(gsap.getProperty(card, 'x'))) || 0;
        const y = Number.parseFloat(String(gsap.getProperty(card, 'y'))) || 0;

        return {
          left: rect.left - x,
          top: rect.top - y,
          width: rect.width,
          height: rect.height,
        };
      });
      const stackCenterX = groupRect.left + groupRect.width / 2;
      const stackCenterY =
        cardRects.reduce((total, rect) => total + rect.top + rect.height / 2, 0) /
        cardRects.length;
      const cardRect = cardRects[index];

      return {
        x: stackCenterX - (cardRect.left + cardRect.width / 2),
        y:
          stackCenterY -
          (cardRect.top + cardRect.height / 2) +
          (index === 0 ? -12 : 12) +
          58,
      };
    };

    gsap.fromTo(
      cards,
      {
        x: (index) => getStackOffset(index).x,
        y: (index) => getStackOffset(index).y,
      },
      {
        x: 0,
        y: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power2.inOut',
        immediateRender: false,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: group,
          start: 'top 88%',
          end: 'top 28%',
          scrub: true,
          invalidateOnRefresh: true,
        },
      }
    );
  });
}

function initProjectStack(): void {
  const stacks = gsap.utils.toArray<HTMLElement>('[data-project-stack]');

  stacks.forEach((stack) => {
    const cards = gsap.utils.toArray<HTMLElement>(
      stack.querySelectorAll('[data-project-card]')
    );
    if (cards.length < 2) return;

    stack.style.display = 'block';
    stack.style.height = 'clamp(34rem, 72svh, 48rem)';
    stack.style.position = 'relative';

    gsap.set(cards, {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      margin: 0,
      zIndex: (index) => cards.length - index,
      y: (index) => (index === 0 ? 0 : Math.min(index * 9, 45)),
      scale: (index) => 1 - Math.min(index * 0.012, 0.06),
      transformOrigin: 'center top',
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: stack,
        pin: stack,
        start: () => `top ${Math.max(96, (window.innerHeight - stack.offsetHeight) / 2)}px`,
        end: () => `+=${window.innerHeight * (cards.length - 1)}`,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    cards.slice(0, -1).forEach((card, index) => {
      timeline
        .to(
          card,
          {
            yPercent: -120,
            rotation: index % 2 === 0 ? -3 : 3,
            duration: 1,
            ease: 'none',
          },
          index
        )
        .to(
          card,
          {
            autoAlpha: 0,
            duration: 0.2,
            ease: 'power1.in',
          },
          index + 0.8
        )
        .to(
          cards[index + 1],
          {
            y: 0,
            scale: 1,
            duration: 1,
            ease: 'none',
          },
          index
        );
    });
  });
}

interface CharMotionConfig {
  el: HTMLElement;
  baseWeight: number;
  maxWeight: number;
  maxScaleX: number;
  minScaleY: number;
}

function initVariableTypography(): (() => void) | undefined {
  const targets = gsap.utils.toArray<HTMLElement>(
    '#smooth-content h1, #smooth-content section h2'
  );
  if (targets.length === 0) return undefined;

  const cleanups: Array<() => void> = [];

  const setupTarget = (container: HTMLElement) => {
    const split = SplitText.create(container, {
      type: 'words,chars',
      wordsClass: 'hero-word',
      charsClass: 'hero-char',
      aria: 'auto',
    });

    const chars: CharMotionConfig[] = split.chars.map((node) => {
      const el = node as HTMLElement;
      const isAccent = Boolean(el.closest('[data-hero-accent], .heading-accent, .font-serif.italic'));
      const computedWeight = Number.parseFloat(window.getComputedStyle(el).fontWeight) || 500;

      if (isAccent) {
        return {
          el,
          baseWeight: computedWeight,
          maxWeight: 900,
          maxScaleX: 1.18,
          minScaleY: 0.95,
        };
      }

      return {
        el,
        baseWeight: computedWeight,
        maxWeight: 700,
        maxScaleX: 1.16,
        minScaleY: 0.96,
      };
    });

    const radius = 170;

    const resetAll = () => {
      chars.forEach(({ el, baseWeight }) => {
        gsap.to(el, {
          fontWeight: baseWeight,
          fontStretch: '100%',
          scaleX: 1,
          scaleY: 1,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const px = event.clientX;
      const py = event.clientY;

      chars.forEach(({ el, baseWeight, maxWeight, maxScaleX, minScaleY }) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(px - cx, py - cy);
        const raw = Math.max(0, 1 - dist / radius);
        const influence = raw * raw * (3 - 2 * raw); // smoothstep

        const targetWeight = Math.round(baseWeight + (maxWeight - baseWeight) * influence);
        const targetStretch = Math.round(100 + 22 * influence);
        const targetScaleX = 1 + (maxScaleX - 1) * influence;
        const targetScaleY = 1 - (1 - minScaleY) * influence;

        gsap.to(el, {
          fontWeight: targetWeight,
          fontStretch: `${targetStretch}%`,
          scaleX: targetScaleX,
          scaleY: targetScaleY,
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', resetAll);

    cleanups.push(() => {
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', resetAll);
      split.revert();
    });
  };

  let cancelled = false;
  const start = () => {
    if (cancelled) return;
    targets.forEach(setupTarget);
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(start);
  } else {
    start();
  }

  return () => {
    cancelled = true;
    cleanups.forEach((fn) => fn());
  };
}

function initHeroImageTrail(): (() => void) | undefined {
  const stages = gsap.utils.toArray<HTMLElement>('[data-hero-stage]');
  const cleanups: Array<() => void> = [];

  stages.forEach((stage) => {
    const items = gsap.utils.toArray<HTMLElement>(
      stage.querySelectorAll('[data-hero-trail] [data-trail-item]')
    );
    if (items.length === 0) return;

    let activeIndex = 0;
    let zIndex = 1;
    let pointerActive = false;
    let targetX = 0;
    let targetY = 0;
    let followerX = 0;
    let followerY = 0;
    let lastX: number | null = null;
    let lastY: number | null = null;
    const spawnDistance = 125;

    const spawnAt = (x: number, y: number, vx: number, vy: number) => {
      const img = items[activeIndex];
      activeIndex = (activeIndex + 1) % items.length;
      const source = img.getAttribute('src') || '';
      const sizeScale =
        source.endsWith('/sector1.svg') || source.endsWith('/sector6.svg') ? 0.75 : 1;

      gsap.killTweensOf(img);
      gsap.set(img, {
        x,
        y,
        xPercent: -50,
        yPercent: -50,
        scale: 0.72 * sizeScale,
        rotation: gsap.utils.random(-9, 9),
        opacity: 0,
        zIndex: ++zIndex,
      });

      gsap
        .timeline()
        .to(img, {
          opacity: 0.85,
          scale: sizeScale,
          x: x + vx * 0.3,
          y: y + vy * 0.3,
          duration: 0.35,
          ease: 'power3.out',
        })
        .to(
          img,
          {
            opacity: 0,
            duration: 0.45,
            ease: 'power2.out',
          },
          '+=0.1'
        );
    };

    const updateFollower = (_time: number, deltaTime: number) => {
        if (!pointerActive || lastX === null || lastY === null) return;

        const progress = 1 - Math.exp(-deltaTime / 180);
        followerX += (targetX - followerX) * progress;
        followerY += (targetY - followerY) * progress;

        const dx = followerX - lastX;
        const dy = followerY - lastY;
        if (Math.hypot(dx, dy) < spawnDistance) return;

        lastX = followerX;
        lastY = followerY;
        spawnAt(
          followerX,
          followerY,
          gsap.utils.clamp(-80, 80, dx),
          gsap.utils.clamp(-80, 80, dy)
        );
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

        if (!pointerActive) {
          pointerActive = true;
          followerX = x;
          followerY = y;
          targetX = x;
          targetY = y;
        lastX = x;
        lastY = y;
        spawnAt(x, y, 0, 0);
        return;
      }

        targetX = x;
        targetY = y;
    };

    const onPointerLeave = () => {
        pointerActive = false;
      lastX = null;
      lastY = null;
    };

    gsap.ticker.add(updateFollower);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);
    cleanups.push(() => {
        gsap.ticker.remove(updateFollower);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      items.forEach((img) => {
        gsap.killTweensOf(img);
        gsap.set(img, { opacity: 0 });
      });
    });
  });

  if (cleanups.length === 0) return undefined;
  return () => cleanups.forEach((cleanup) => cleanup());
}

export function initSiteMotion(): void {
  const cleanupNavActiveState = initNavActiveState();
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    revealImmediately();
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    initSmoothScroll();
    initScrollReveals();
    initProjectStack();
    initHeroScrollShade();
    initTeamCardSpread();
    const cleanupVariableTypography = initVariableTypography();
    const cleanupTrail = initHeroImageTrail();

    return () => {
      cleanupNavActiveState?.();
      cleanupVariableTypography?.();
      cleanupTrail?.();
      ScrollSmoother.get()?.kill();
    };
  });
}
