import type { ApiConfig } from '@/lib/config';
import { sleep } from '@/lib/format';
import { prefersReducedMotion } from '../motion';

type LogType = 'info' | 'error' | 'success' | 'warn' | 'system';

const colors: Record<LogType, string> = {
  info: 'text-slate-300',
  error: 'text-rose-400',
  success: 'text-emerald-400',
  warn: 'text-amber-400',
  system: 'text-slate-500'
};

const methodColors: Record<string, string> = {
  GET: 'text-sky-400',
  POST: 'text-emerald-400'
};

const logsEl = () => document.getElementById('term-logs');

function span(className: string, text: string) {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  return el;
}

export function terminalLog(message: string | (Node | string)[], type: LogType = 'info') {
  const logs = logsEl();
  if (!logs) return;

  const line = document.createElement('div');
  line.className = `${colors[type]} break-all`;

  if (typeof message === 'string') line.textContent = message;
  else line.append(...message);

  logs.appendChild(line);
    while (logs.childElementCount > 300) logs.firstElementChild?.remove();
  logs.scrollTop = logs.scrollHeight;
}

export function terminalFailure(message: string) {
  const logs = logsEl();
  if (!logs) return;

  logs.replaceChildren(span('text-red-400 font-bold', 'SYSTEM FAILURE'), document.createElement('br'), document.createTextNode(message));
}

export async function playBootSequence(config: ApiConfig) {
  const logs = logsEl();
  if (!logs) return;

  const fast = prefersReducedMotion();
  const wait = (ms: number) => (fast ? Promise.resolve() : sleep(ms));

  const cmdLine = document.createElement('div');
  cmdLine.className = 'text-slate-300 break-all';
  cmdLine.append(span('text-emerald-400', '➜'), ' ', span('text-sky-400', '~'), ' ');

  const typed = span('text-white font-bold', '');
  cmdLine.appendChild(typed);
  logs.appendChild(cmdLine);

  for (const char of 'npm run dev') {
    typed.textContent += char;
    await wait(55);
  }

  await wait(400);

  const version = config.settings.apiVersion || '1.0.0';
  const brandSlug = (config.settings.apiName || 'kuroneko').toLowerCase().replace(/\s+/g, '-');
  terminalLog(`> ${brandSlug}-api@${version} dev`, 'system');
  terminalLog('> ts-node src/index.ts', 'system');

  await wait(500);
  terminalLog('', 'system');

  for (const routes of Object.values(config.tags)) {
    for (const route of routes) {
      const color = methodColors[route.method] ?? 'text-amber-400';
      const method = span(`${color} font-bold w-12 inline-block`, route.method);
      terminalLog(['[ + ] ', method, ` ${route.endpoint} `, span('text-slate-600', '✓')]);
      await wait(14);
    }
  }

  await wait(400);

  terminalLog('', 'system');
  terminalLog(`[ ✓ ] Server running on ${window.location.origin}`, 'success');

  document.getElementById('term-input-line')?.classList.remove('hidden');
}
