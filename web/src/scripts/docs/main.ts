import { fetchConfig, setFavicon } from '@/lib/config';
import { createSidebar } from '../sidebar';
import { driftBlobs, enterFrom, initSmoothScroll, revealOnScroll, scrollToElement } from '../motion';
import { initIconMotion } from '../icon-motion';
import { initBattery, initDevice, startWIBClock } from './device';
import { initIntro } from './intro';
import { renderEndpoint } from './endpoint';
import { playBootSequence, terminalFailure } from './terminal';
import { buildTree, initSearch, markActive, routesById } from './tree';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

initSmoothScroll();
initIconMotion();
driftBlobs('[data-blob]');
revealOnScroll();

const sidebar = createSidebar({
  sidebar: byId('sidebar'),
  overlay: byId('sidebar-overlay'),
  toggle: byId('menu-toggle'),
  close: byId('sidebar-close'),
  desktopQuery: '(min-width: 1024px)'
});

const introView = byId('intro-view');
const endpointView = byId('endpoint-view');
const contentCol = byId('content-col');

function scrollToContent() {
  const headerHeight = byId('site-header').offsetHeight;
  scrollToElement(contentCol, headerHeight + 16);
}

function showIntro() {
  endpointView.classList.add('hidden');
  endpointView.classList.remove('flex');
  endpointView.replaceChildren();
  introView.classList.remove('hidden');
  markActive(null);
  enterFrom(introView, { stagger: 0 });
  sidebar.close();
  scrollToContent();
}

function showEndpoint(id: string) {
  const route = routesById.get(id);
  if (!route) return;

  markActive(id);
  renderEndpoint(route, endpointView);
  introView.classList.add('hidden');
  endpointView.classList.remove('hidden');
  endpointView.classList.add('flex');
  sidebar.close();
  scrollToContent();
}

function applyBrand(name: string, favicon?: string) {
  byId('nav-title').textContent = name;
  byId('sidebar-name').textContent = name;

  if (favicon) {
    setFavicon(favicon);
    const logo = byId<HTMLImageElement>('sidebar-logo');
    logo.src = favicon;
    logo.classList.remove('hidden');
  }
}

async function boot() {
  try {
    const config = await fetchConfig();
    const { settings } = config;

    applyBrand(settings.apiName || 'API', settings.favicon);

    buildTree(config.tags, { onSelect: showEndpoint, onIntro: showIntro });
    initIntro(config);
    initSearch();
    startWIBClock();
    initBattery();
    initDevice();

    await playBootSequence(config);
  } catch (error) {
    terminalFailure(error instanceof Error ? error.message : String(error));

    introView.classList.add('is-revealed');
    const notice = document.createElement('p');
    notice.className = 'text-sm font-bold';
    notice.style.color = '#B91C1C';
    notice.textContent = 'Gagal memuat konfigurasi API. Coba muat ulang halaman.';
    introView.replaceChildren(notice);
  }
}

boot();