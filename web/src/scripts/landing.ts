import { fetchConfig, setFavicon, type ApiConfig } from '@/lib/config';
import { sleep } from '@/lib/format';
import { createSidebar } from './sidebar';
import { driftBlobs, enterFrom, gsap, initSmoothScroll, prefersReducedMotion } from './motion';
import { drawIn, initIconMotion } from './icon-motion';

const MIN_LOAD_MS = 800;
const FALLBACK_THUMB = 'https://placehold.co/600x400/F3EEFE/7C4DFF?text=API';

const byId = <T extends Element>(id: string) => document.getElementById(id) as unknown as T;

const startedAt = Date.now();

initSmoothScroll();
initIconMotion();
driftBlobs('[data-blob]');

createSidebar({
  sidebar: byId('sidebar'),
  overlay: byId('sidebar-overlay'),
  toggle: byId('menu-toggle'),
  close: byId('sidebar-close'),
  onOpen: () => {
    const items = gsap.utils.toArray<HTMLElement>('.nav-item');
    if (!prefersReducedMotion()) {
      gsap.fromTo(items, { x: -18, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, stagger: 0.07, delay: 0.12, ease: 'power3.out', clearProps: 'all' });
    }
  }
});

const shareButton = byId<HTMLButtonElement>('share-btn');
const shareIcon = byId<SVGElement>('share-icon');
const shareDone = byId<SVGElement>('share-done');

shareButton.addEventListener('click', async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url: window.location.href });
    } catch {
      return;
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(window.location.href);
  } catch {
    return;
  }

  shareIcon.classList.add('hidden');
  shareDone.classList.remove('hidden');
  drawIn(shareDone);

  window.setTimeout(() => {
    shareDone.classList.add('hidden');
    shareIcon.classList.remove('hidden');
    drawIn(shareIcon);
  }, 1500);
});

function applyConfig(config: ApiConfig | null) {
  const settings = config?.settings ?? {};
  const name = settings.apiName || 'KuroNeko';

  byId('dash-title').textContent = name;
  byId('dash-desc').textContent = config ? (settings.description ?? '') : 'Simple Dashboard Template';
  byId('header-name').textContent = name;
  byId('sidebar-name').textContent = name;

  const channel = byId<HTMLAnchorElement>('btn-channel');
  if (settings.channelUrl) channel.href = settings.channelUrl;
  else channel.style.display = 'none';

  const source = byId<HTMLAnchorElement>('btn-source');
  if (settings.github) source.href = settings.github;
  else source.style.display = 'none';

  const thumb = byId<HTMLImageElement>('dash-thumb');
  if (settings.thumbnail) {
    thumb.onerror = () => {
      thumb.onerror = null;
      thumb.src = FALLBACK_THUMB;
    };
    thumb.src = settings.thumbnail;
  } else {
    thumb.src = FALLBACK_THUMB;
  }

  if (settings.favicon) {
    setFavicon(settings.favicon);
    for (const id of ['header-logo', 'sidebar-logo']) {
      const logo = byId<HTMLImageElement>(id);
      logo.src = settings.favicon;
      logo.classList.remove('hidden');
    }
  }
}

async function reveal() {
  const loader = byId('loader');
  const content = byId('content');

  if (!prefersReducedMotion()) {
    await new Promise<void>((resolve) => {
      gsap.to(loader, { autoAlpha: 0, y: -8, duration: 0.25, ease: 'power2.in', onComplete: () => resolve() });
    });
  }

  loader.classList.add('hidden');
  content.classList.remove('hidden');

  const items = gsap.utils.toArray<HTMLElement>('[data-enter]');
  enterFrom(items, { stagger: 0.12, duration: 0.8 });

  if (!prefersReducedMotion()) {
    gsap.fromTo('#hero-underline', { scaleX: 0 }, { scaleX: 1, duration: 0.7, delay: 0.35, ease: 'power3.out' });
  }

  drawIn(document.getElementById('site-header') ?? document);
}

async function boot() {
  let config: ApiConfig | null = null;

  try {
    config = await fetchConfig();
  } catch {
    config = null;
  }

  applyConfig(config);

  const remaining = Math.max(0, (config ? MIN_LOAD_MS : 1000) - (Date.now() - startedAt));
  await sleep(remaining);
  await reveal();
}

boot();
