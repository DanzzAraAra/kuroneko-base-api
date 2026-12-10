import app from '../index';

export default function handler(req: any, res: any) {
    const url = new URL(req.url || '/', 'http://localhost');
    const apiPath = url.searchParams.get('__path') || '';

    url.searchParams.delete('__path');

    const routePath = apiPath.replace(/^\/+/, '');
    const publicPaths = ['config', 'stats/data', 'src'];

    req.url = publicPaths.some(p => routePath === p || routePath.startsWith(`${p}/`))
        ? `/${routePath}${url.search}`
        : `/api/${routePath}${url.search}`;
    return app(req, res);
}
