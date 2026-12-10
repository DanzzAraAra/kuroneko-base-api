import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis;

  lenis = new Lenis({
    autoRaf: false,
    lerp: 0.1,
    smoothWheel: true,
    syncTouch: false,
    anchors: true
  });

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  window.addEventListener(
    'pagehide',
    () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    },
    { once: true }
  );

  return lenis;
}

export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? 'hidden' : '';
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

export function scrollToElement(target: HTMLElement, offset = 0) {
  if (lenis) {
    lenis.scrollTo(target, { offset: -offset, duration: 1 });
    return;
  }
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

export function revealOnScroll(selector = '.reveal', root: ParentNode = document) {
  const targets = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.classList.contains('is-revealed')
  );

  if (!targets.length) return;

  if (prefersReducedMotion()) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  ScrollTrigger.batch(targets, {
    start: 'top 94%',
    once: true,
    onEnter: (batch) => {
      batch.forEach((el) => el.classList.add('is-revealed'));
      gsap.fromTo(
        batch,
        { autoAlpha: 0, y: 26 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.09,
          overwrite: true,
          clearProps: 'opacity,visibility,transform'
        }
      );
    }
  });
}

export function enterFrom(targets: gsap.TweenTarget, vars: gsap.TweenVars = {}) {
  if (prefersReducedMotion()) return gsap.set(targets, { clearProps: 'all' });
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: 22 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.08,
      clearProps: 'opacity,visibility,transform',
      ...vars
    }
  );
}

export function driftBlobs(selector: string) {
  if (prefersReducedMotion()) return;
  gsap.utils.toArray<HTMLElement>(selector).forEach((blob, index) => {
    gsap.to(blob, {
      x: index % 2 === 0 ? 40 : -40,
      y: index % 2 === 0 ? -30 : 36,
      duration: 14 + index * 3,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true
    });
  });
}

export { gsap, ScrollTrigger };
