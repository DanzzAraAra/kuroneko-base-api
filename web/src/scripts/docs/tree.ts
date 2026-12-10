import type { Route } from '@/lib/config';
import { methodClass } from '@/lib/config';
import { gsap, prefersReducedMotion } from '../motion';
import { refs, template } from './dom';

export interface RouteEntry extends Route {
  cat: string;
}

export const routesById = new Map<string, RouteEntry>();

interface TreeHandlers {
  onSelect: (id: string) => void;
  onIntro: () => void;
}

let introButton: HTMLButtonElement;
let handlersRef: TreeHandlers;

const slug = (value: string) => value.replace(/\s+/g, '-');

function setFolderOpen(wrap: HTMLElement, open: boolean, animate = true) {
  const { files, arrow, toggle } = refs(wrap);

  wrap.dataset.open = String(open);
  arrow.classList.toggle('rotate-180', open);
  toggle.setAttribute('aria-expanded', String(open));

  if (!animate || prefersReducedMotion()) {
    gsap.killTweensOf(files);
    gsap.set(files, { clearProps: 'height,opacity,visibility' });
    files.classList.toggle('hidden', !open);
    return;
  }

  if (open) {
    files.classList.remove('hidden');
    gsap.fromTo(
      files,
      { height: 0, autoAlpha: 0 },
      { height: 'auto', autoAlpha: 1, duration: 0.3, ease: 'power2.out', overwrite: true, clearProps: 'height,opacity,visibility' }
    );
    return;
  }

  gsap.to(files, {
    height: 0,
    autoAlpha: 0,
    duration: 0.22,
    ease: 'power2.in',
    overwrite: true,
    onComplete: () => {
      files.classList.add('hidden');
      gsap.set(files, { clearProps: 'height,opacity,visibility' });
    }
  });
}

function buildIntroButton() {
  const button = document.createElement('button');
  button.id = 'sidebar-intro-btn';
  button.type = 'button';
  button.className = 'folder-btn intro-nav-btn active';
  button.dataset.motion = 'bounce';

  const icon = document.createElement('div');
  icon.className = 'folder-icon intro';
  icon.innerHTML = '<i class="fa-solid fa-house" aria-hidden="true"></i>';

  const title = document.createElement('span');
  title.className = 'folder-title';
  title.textContent = 'Introduction';

  button.append(icon, title);
  button.addEventListener('click', () => handlersRef.onIntro());
  return button;
}

export function buildTree(tags: Record<string, Route[]>, handlers: TreeHandlers) {
  const tree = document.getElementById('sidebar-tree') as HTMLElement;
  handlersRef = handlers;
  routesById.clear();
  tree.replaceChildren();

  introButton = buildIntroButton();
  tree.appendChild(introButton);

  for (const [cat, routes] of Object.entries(tags)) {
    const wrap = template('tpl-folder');
    const { toggle, title, count, files } = refs(wrap);

    wrap.dataset.cat = slug(cat);
    wrap.dataset.open = 'false';
    title.textContent = cat;
    count.textContent = String(routes.length);

    routes.forEach((route, index) => {
      const id = slug(`${cat}-${index}`);
      routesById.set(id, { cat, ...route });

      const item = template('tpl-file');
      const parts = refs(item);

      item.dataset.id = id;
      item.dataset.search = `${route.name} ${route.endpoint} ${cat}`.toLowerCase();
      parts.badge.textContent = route.method;
      parts.badge.classList.add(methodClass(route.method));
      parts.name.textContent = route.name;

      item.addEventListener('click', () => handlers.onSelect(id));
      files.appendChild(item);
    });

    toggle.addEventListener('click', () => setFolderOpen(wrap, wrap.dataset.open !== 'true'));
    tree.appendChild(wrap);
  }
}

export function markActive(id: string | null) {
  document.querySelectorAll<HTMLElement>('.file-item').forEach((file) => {
    file.classList.toggle('active', file.dataset.id === id);
  });
  introButton.classList.toggle('active', id === null);

  if (id === null) return;

  const route = routesById.get(id);
  if (!route) return;

  const wrap = document.querySelector<HTMLElement>(`.folder-wrap[data-cat="${slug(route.cat)}"]`);
  if (wrap && wrap.dataset.open !== 'true') setFolderOpen(wrap, true);
}

export function initSearch() {
  const input = document.getElementById('search-input') as HTMLInputElement;
  const noResults = document.getElementById('no-results') as HTMLElement;

  input.addEventListener('input', () => {
    const value = input.value.toLowerCase().trim();
    const wraps = document.querySelectorAll<HTMLElement>('.folder-wrap');

    if (value === '') {
      wraps.forEach((wrap) => {
        wrap.classList.remove('hidden');
        wrap.querySelectorAll('.file-item').forEach((file) => file.classList.remove('hidden'));
        setFolderOpen(wrap, false, false);
      });
      noResults.classList.add('hidden');
      noResults.classList.remove('flex');
      return;
    }

    let anyVisible = false;

    wraps.forEach((wrap) => {
      let matches = 0;

      wrap.querySelectorAll<HTMLElement>('.file-item').forEach((file) => {
        const hit = (file.dataset.search ?? '').includes(value);
        file.classList.toggle('hidden', !hit);
        if (hit) matches++;
      });

      wrap.classList.toggle('hidden', matches === 0);
      if (matches > 0) {
        setFolderOpen(wrap, true, false);
        anyVisible = true;
      }
    });

    noResults.classList.toggle('hidden', anyVisible);
    noResults.classList.toggle('flex', !anyVisible);
  });
}
