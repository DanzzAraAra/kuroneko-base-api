interface BatteryManager extends EventTarget {
  level: number;
  charging: boolean;
}

type NavigatorWithBattery = Navigator & { getBattery?: () => Promise<BatteryManager> };

const byId = (id: string) => document.getElementById(id);

export function startWIBClock() {
  const timeEl = byId('server-time');
  const dateEl = byId('server-date');

  const update = () => {
    const now = new Date();
    if (timeEl) timeEl.textContent = now.toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false });
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    }
  };

  update();
  const timer = window.setInterval(update, 1000);
  window.addEventListener('pagehide', () => window.clearInterval(timer), { once: true });
}

export async function initBattery() {
  const el = byId('stat-battery');
  if (!el) return;

  const nav = navigator as NavigatorWithBattery;
  if (!nav.getBattery) {
    el.textContent = 'N/A';
    return;
  }

  try {
    const battery = await nav.getBattery();
    const update = () => {
      el.textContent = `${Math.round(battery.level * 100)}%${battery.charging ? ' ⚡' : ''}`;
    };
    update();
    battery.addEventListener('levelchange', update);
    battery.addEventListener('chargingchange', update);
  } catch {
    el.textContent = '--%';
  }
}

export function initDevice() {
  const el = byId('stat-device');
  if (!el) return;

  const ua = navigator.userAgent.toLowerCase();
  let device = 'Unknown';

  if (ua.includes('windows phone')) device = 'Windows Phone';
  else if (ua.includes('windows')) device = 'Windows';
  else if (ua.includes('android')) device = 'Android';
  else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) device = 'iOS';
  else if (ua.includes('mac')) device = 'MacOS';
  else if (ua.includes('linux')) device = 'Linux';

  el.textContent = device;
}
