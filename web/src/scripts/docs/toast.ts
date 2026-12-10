import { gsap, prefersReducedMotion } from '../motion';

const DURATION = 3;

let timeline: ReturnType<typeof gsap.timeline> | null = null;

export function showToast(message: string) {
  const toast = document.getElementById('custom-toast');
  const label = document.getElementById('toast-message');
  const bar = document.getElementById('toast-progress');
  if (!toast || !label || !bar) return;

  label.textContent = message;
  timeline?.kill();

  const reduced = prefersReducedMotion();
  const offscreen = reduced ? 0 : '120%';

  timeline = gsap.timeline();
  timeline
    .fromTo(toast, { x: offscreen, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: reduced ? 0.01 : 0.45, ease: 'power3.out' })
    .fromTo(bar, { scaleX: 1 }, { scaleX: 0, duration: DURATION, ease: 'none' })
    .to(toast, { x: offscreen, autoAlpha: 0, duration: reduced ? 0.01 : 0.35, ease: 'power2.in' });
}