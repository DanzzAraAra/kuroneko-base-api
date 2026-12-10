import { gsap, prefersReducedMotion } from './motion';

type Motion = (icon: HTMLElement | SVGElement) => void;

const drawPaths = (icon: Element) => {
  const paths = icon.querySelectorAll<SVGGeometryElement>('[data-draw]');
  if (!paths.length) return false;
  gsap.fromTo(
    paths,
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08, overwrite: true }
  );
  return true;
};

const motions: Record<string, Motion> = {
  draw: (icon) => {
    if (!drawPaths(icon)) gsap.fromTo(icon, { scale: 0.85 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' });
  },
  spin: (icon) => {
    gsap.fromTo(icon, { rotation: 0 }, { rotation: 360, duration: 0.8, ease: 'power3.inOut', overwrite: true });
  },
  spin90: (icon) => {
    gsap.fromTo(icon, { rotation: 0 }, { rotation: 90, duration: 0.45, ease: 'back.out(2)', overwrite: true });
  },
  tilt: (icon) => {
    gsap.fromTo(icon, { rotation: -16 }, { rotation: 0, duration: 0.9, ease: 'elastic.out(1,0.4)', overwrite: true });
  },
  pop: (icon) => {
    gsap.fromTo(icon, { scale: 1.28 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.45)', overwrite: true });
  },
  lift: (icon) => {
    gsap.fromTo(icon, { y: 3 }, { y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)', overwrite: true });
  },
  bounce: (icon) => {
    gsap.fromTo(icon, { y: -4 }, { y: 0, duration: 0.7, ease: 'bounce.out', overwrite: true });
  },
  'nudge-left': (icon) => {
    gsap.fromTo(icon, { x: 4 }, { x: 0, duration: 0.55, ease: 'elastic.out(1,0.5)', overwrite: true });
  },
  'nudge-right': (icon) => {
    gsap.fromTo(icon, { x: -4 }, { x: 0, duration: 0.55, ease: 'elastic.out(1,0.5)', overwrite: true });
  },
  wiggle: (icon) => {
    gsap.fromTo(
      icon,
      { rotation: 0 },
      { keyframes: { rotation: [0, -14, 12, -8, 4, 0] }, duration: 0.6, ease: 'power1.inOut', overwrite: true }
    );
  },
  pulse: (icon) => {
    gsap.fromTo(
      icon,
      { scale: 1 },
      { keyframes: { scale: [1, 1.22, 0.94, 1] }, duration: 0.6, ease: 'power2.inOut', overwrite: true }
    );
  }
};

const iconOf = (host: HTMLElement) => host.querySelector<HTMLElement | SVGElement>('i, svg');

const play = (host: HTMLElement, name: string | undefined) => {
  if (!name) return;
  const icon = iconOf(host);
  const motion = motions[name];
  if (icon && motion) motion(icon);
};

export function initIconMotion() {
  if (prefersReducedMotion()) return;

  document.addEventListener('pointerover', (event) => {
    const host = (event.target as Element | null)?.closest<HTMLElement>('[data-motion]');
    if (!host || host.contains(event.relatedTarget as Node | null)) return;
    play(host, host.dataset.motion);
  });

  document.addEventListener('pointerdown', (event) => {
    const host = (event.target as Element | null)?.closest<HTMLElement>('[data-motion]');
    if (!host) return;
    const icon = iconOf(host);
    if (icon) gsap.fromTo(icon, { scale: 0.8 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', overwrite: 'auto' });
  });
}

export function playIcon(host: HTMLElement, name: string) {
  if (prefersReducedMotion()) return;
  play(host, name);
}

export function drawIn(root: ParentNode = document) {
  const paths = root.querySelectorAll<SVGGeometryElement>('[data-draw]');
  if (!paths.length) return;
  if (prefersReducedMotion()) {
    gsap.set(paths, { strokeDashoffset: 0 });
    return;
  }
  gsap.fromTo(
    paths,
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', stagger: 0.05 }
  );
}
