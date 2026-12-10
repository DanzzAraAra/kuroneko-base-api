import app from '../index';

export default function handler(req: any, res: any) {
    const url = new URL(req.url || '/', 'http://localhost');
    const apiPath = url.searchParams.get('__path') || '';

    url.searchParams.delete('__path');

    req.url = `/api/${apiPath.replace(/^\/+/, '')}${url.search}`;
    return app(req, res);
}
