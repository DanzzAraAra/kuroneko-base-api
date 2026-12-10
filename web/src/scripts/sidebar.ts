import { lockScroll } from './motion';

interface SidebarOptions {
  sidebar: HTMLElement;
  overlay: HTMLElement;
  toggle: HTMLElement;
  close: HTMLElement;
  desktopQuery?: string;
  onOpen?: () => void;
}

export function createSidebar({ sidebar, overlay, toggle, close, desktopQuery, onOpen }: SidebarOptions) {
  const manageAria = sidebar.hasAttribute('aria-hidden');

  const open = () => {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    toggle.setAttribute('aria-expanded', 'true');
    if (manageAria) sidebar.setAttribute('aria-hidden', 'false');
    lockScroll(true);
    onOpen?.();
  };

  const shut = () => {
    if (!sidebar.classList.contains('open')) return;
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    toggle.setAttribute('aria-expanded', 'false');
    if (manageAria) sidebar.setAttribute('aria-hidden', 'true');
    lockScroll(false);
  };

  toggle.addEventListener('click', open);
  close.addEventListener('click', shut);
  overlay.addEventListener('click', shut);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') shut();
  });

  if (desktopQuery) {
    window.matchMedia(desktopQuery).addEventListener('change', (event) => {
      if (event.matches) shut();
    });
  }

  return { open, close: shut };
}
