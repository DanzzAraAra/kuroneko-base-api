import { methodClass } from '@/lib/config';
import { syntaxHighlight } from '@/lib/format';
import { enterFrom } from '../motion';
import { refs, template } from './dom';
import { showToast } from './toast';
import { terminalLog } from './terminal';
import type { RouteEntry } from './tree';

let releaseResources: (() => void) | null = null;

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function buildCopyUrl(route: RouteEntry) {
  if (route.method === 'GET' && route.params?.length) {
    return `${route.endpoint}?${route.params.map((param) => `${param.name}=`).join('&')}`;
  }
  return route.endpoint;
}

export function renderEndpoint(route: RouteEntry, container: HTMLElement) {
  releaseResources?.();

  const card = template('tpl-endpoint');
  const ui = refs(card);
  const inputs = new Map<string, HTMLInputElement>();
  let objectUrl: string | null = null;
  let timer: number | undefined;

  ui.cat.textContent = route.cat;
  ui.method.textContent = route.method;
  ui.method.classList.add(methodClass(route.method));
  ui.url.textContent = route.endpoint;
  ui.name.textContent = route.name;

  if (route.description) {
    ui.desc.textContent = route.description;
    ui.desc.classList.remove('hidden');
  }

  if (route.params?.length) {
    ui.params.classList.remove('hidden');

    route.params.forEach((param, index) => {
      const field = template('tpl-param');
      const parts = refs(field);
      const inputId = `param-${index}-${param.name}`;

      parts.name.textContent = param.name;
      parts.required.classList.toggle('hidden', !param.required);
      parts.label.setAttribute('for', inputId);

      const input = parts.input as HTMLInputElement;
      input.id = inputId;
      input.placeholder = param.description || 'Masukkan nilai...';

      inputs.set(param.name, input);
      ui.params.appendChild(field);
    });
  }

  const revokeImage = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  };

  releaseResources = () => {
    window.clearInterval(timer);
    revokeImage();
  };

  const download = ui.download as HTMLAnchorElement;
  const execIcon = ui.exec.querySelector('i') as HTMLElement;

  const resetOutput = () => {
    revokeImage();
    ui.result.classList.add('hidden');
    ui.output.replaceChildren();
    download.classList.add('hidden');
    download.removeAttribute('href');
    ui.dot.className = 'status-dot status-waiting';
    ui.status.textContent = 'WAITING';
    ui.time.textContent = '--ms';
  };

  ui.copy.addEventListener('click', async () => {
    const copyUrl = buildCopyUrl(route);
    const ok = await copyText(window.location.origin + copyUrl);
    showToast(ok ? 'ENDPOINT COPIED' : 'GAGAL MENYALIN');
    if (ok) terminalLog(`Copied URL: ${copyUrl}`);
  });

  ui['copy-response'].addEventListener('click', async () => {
    const text = ui.output.innerText;
    if (!text) return;
    const ok = await copyText(text);
    showToast(ok ? 'RESPONSE COPIED' : 'GAGAL MENYALIN');
  });

  ui.reset.addEventListener('click', () => {
    resetOutput();
    inputs.forEach((input) => {
      input.value = '';
    });
  });

  ui.exec.addEventListener('click', async () => {
    const button = ui.exec as HTMLButtonElement;
    if (button.disabled) return;

    const params: Record<string, string> = {};
    inputs.forEach((input, name) => {
      const value = input.value.trim();
      if (value) params[name] = value;
    });

    const missing = (route.params ?? []).filter((param) => param.required && !params[param.name]);
    if (missing.length) {
      showToast(`ISI DULU: ${missing.map((param) => param.name).join(', ')}`);
      inputs.get(missing[0].name)?.focus();
      return;
    }

    revokeImage();
    button.disabled = true;
    execIcon.className = 'fa-solid fa-circle-notch fa-spin text-xs';
    ui['exec-label'].classList.add('hidden');
    ui.result.classList.remove('hidden');
    download.classList.add('hidden');
    download.removeAttribute('href');
    ui.status.textContent = 'PROCESSING...';
    ui.dot.className = 'status-dot status-waiting';

    const waiting = document.createElement('span');
    waiting.className = 'text-slate-500 italic';
    waiting.textContent = 'establishing connection...';
    ui.output.replaceChildren(waiting);

    const query = route.method === 'GET' && Object.keys(params).length ? `?${new URLSearchParams(params)}` : '';
    const fetchUrl = route.endpoint + query;
    const init: RequestInit = { method: route.method };

    if (route.method !== 'GET') {
      init.headers = { 'Content-Type': 'application/json' };
      init.body = JSON.stringify(params);
    }

    const startedAt = Date.now();

    window.clearInterval(timer);
    timer = window.setInterval(() => {
      ui.time.textContent = `${Date.now() - startedAt}ms`;
    }, 75);

    try {
      const response = await fetch(fetchUrl, init);
      window.clearInterval(timer);

      const duration = Date.now() - startedAt;
      ui.status.textContent = `${response.status} ${response.statusText}`;
      ui.dot.className = response.ok ? 'status-dot status-success' : 'status-dot status-error';
      ui.time.textContent = `${duration}ms`;

      const type = response.headers.get('content-type') ?? '';

      if (type.includes('json')) {
        ui.output.innerHTML = syntaxHighlight(await response.json());
      } else if (type.startsWith('image')) {
        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);

        download.href = objectUrl;
        download.download = `img-${Date.now()}.jpg`;
        download.classList.remove('hidden');

        const wrap = document.createElement('div');
        wrap.className = 'flex justify-center p-2';
        const img = document.createElement('img');
        img.src = objectUrl;
        img.alt = 'Response';
        img.className = 'max-w-full rounded-xl max-h-[280px]';
        wrap.appendChild(img);
        ui.output.replaceChildren(wrap);
      } else {
        ui.output.textContent = await response.text();
      }
    } catch (error) {
      window.clearInterval(timer);

      const message = error instanceof Error ? error.message : String(error);
      const title = document.createElement('span');
      title.className = 'text-rose-400 font-bold';
      title.textContent = 'CONNECTION_REFUSED';
      const detail = document.createElement('span');
      detail.className = 'text-slate-500';
      detail.textContent = message;
      ui.output.replaceChildren(title, document.createElement('br'), detail);

      ui.status.textContent = 'ERR';
      ui.dot.className = 'status-dot status-error';
      terminalLog(`Fetch Failed: ${message}`, 'error');
    } finally {
      button.disabled = false;
      execIcon.className = 'fa-solid fa-play text-xs';
      ui['exec-label'].classList.remove('hidden');
    }
  });

  container.replaceChildren(card);
  enterFrom(card, { y: 18, stagger: 0 });
}