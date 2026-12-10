import type { ApiConfig } from '@/lib/config';
import { buildExampleSnippets, type LanguageId } from '@/lib/docs-data';

export function initIntro(config: ApiConfig) {
  const cats = Object.keys(config.tags);
  const firstRoute = cats.length ? config.tags[cats[0]][0] : undefined;
  const endpoint = firstRoute ? firstRoute.endpoint : '/api/info/ping';
  const apiName = config.settings.apiName || 'KuroNeko API';
  const apiVersion = config.settings.apiVersion || '1.0.0';
  const total = cats.reduce((sum, cat) => sum + config.tags[cat].length, 0);

  const values: Record<string, string> = {
    name: apiName,
    total: String(total),
    categories: String(cats.length),
    version: apiVersion
  };

  document.querySelectorAll<HTMLElement>('[data-intro]').forEach((el) => {
    el.textContent = values[el.dataset.intro ?? ''] ?? '';
  });

  const snippets = buildExampleSnippets(window.location.origin, endpoint);
  const code = document.getElementById('example-code') as HTMLElement;
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.lang-tab'));

  const select = (lang: LanguageId) => {
    code.textContent = snippets[lang] ?? '';
    tabs.forEach((tab) => {
      const active = tab.dataset.lang === lang;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab.dataset.lang as LanguageId)));
  select('curl');
}
