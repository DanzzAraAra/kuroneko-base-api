export interface RouteParam {
  name: string;
  required?: boolean;
  description?: string;
}

export interface Route {
  name: string;
  method: string;
  endpoint: string;
  filename?: string;
  description?: string;
  params?: RouteParam[];
}

export interface ApiSettings {
  creator?: string;
  apiName?: string;
  description?: string;
  apiVersion?: string;
  favicon?: string;
  thumbnail?: string;
  channelUrl?: string;
  github?: string;
}

export interface ApiConfig {
  settings: ApiSettings;
  tags: Record<string, Route[]>;
}

export async function fetchConfig(): Promise<ApiConfig> {
  const response = await fetch('/config');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = (await response.json()) as Partial<ApiConfig>;
  return { settings: data.settings ?? {}, tags: data.tags ?? {} };
}

export function setFavicon(href: string) {
  const link = document.getElementById('favicon') as HTMLLinkElement | null;
  if (link) link.href = href;
}

export function methodClass(method: string) {
  switch (method.toUpperCase()) {
    case 'GET':
      return 'get';
    case 'POST':
      return 'post';
    case 'DELETE':
      return 'delete';
    default:
      return 'other';
  }
}
