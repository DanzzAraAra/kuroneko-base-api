import app from '../../index';

export default function handler(req: any, res: any) {
    req.url = (req.url || '/').replace(/^\/api(?=\/|$)/, '') || '/';
    return app(req, res);
}
