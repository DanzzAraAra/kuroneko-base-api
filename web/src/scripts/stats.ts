import { driftBlobs, gsap, initSmoothScroll, prefersReducedMotion, revealOnScroll } from './motion';
import { initIconMotion } from './icon-motion';

interface StatsPayload {
  status: boolean;
  server: {
    hostname: string;
    arch: string;
    uptime: string;
    node_version: string;
    memory: { total: string; used: string; free: string; percent: number };
    cpu: { model: string; speed: string; cores: number; load: string };
  };
}

const UPDATE_INTERVAL_MS = 1000;

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const setText = (id: string, value: string) => {
  byId(id).textContent = value;
};

initSmoothScroll();
initIconMotion();
driftBlobs('[data-blob]');
revealOnScroll();

const uptimeBar = document.querySelector<HTMLElement>('[data-uptime-bar]');
if (uptimeBar && !prefersReducedMotion()) {
  gsap.from(uptimeBar, { scaleX: 0, duration: 1.1, delay: 0.5, ease: 'power3.out' });
}

const ramBar = byId('ram-bar');
const ramTrack = byId('ram-track');

function render(data: StatsPayload) {
  const s = data.server;
  const cores = Math.max(1, s.cpu.cores);
  const load = Math.min(100, (parseFloat(s.cpu.load) / cores) * 100);

  setText('uptime', s.uptime);
  setText('platform', s.hostname);
  setText('arch', s.arch);
  setText('node-ver', s.node_version);
  setText('cpu-model', `${s.cpu.model} (${s.cpu.cores} Cores)`);
  setText('cpu-load', `${load.toFixed(1)}%`);
  setText('mem-used', s.memory.used);
  setText('mem-total', s.memory.total);
  setText('mem-free', s.memory.free);
  setText('ram-percent', `${s.memory.percent}%`);

  ramBar.style.width = `${s.memory.percent}%`;
  ramTrack.setAttribute('aria-valuenow', String(s.memory.percent));
  ramBar.classList.toggle('danger', s.memory.percent > 90);
  ramBar.classList.toggle('warn', s.memory.percent > 70 && s.memory.percent <= 90);
}

let inflight = false;

async function fetchStats() {
  if (inflight || document.hidden) return;
  inflight = true;

  try {
    const response = await fetch('/stats/data');
    const data = (await response.json()) as StatsPayload;
    if (data.status) render(data);
  } catch {
    return;
  } finally {
    inflight = false;
  }
}

fetchStats();
const timer = window.setInterval(fetchStats, UPDATE_INTERVAL_MS);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) fetchStats();
});

window.addEventListener('pagehide', () => window.clearInterval(timer), { once: true });
