export const SITE_NAME = 'BhaktiSwaram';
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || 'https://bhaktiswaram.netlify.app').replace(/\/$/, '');
export const DEFAULT_IMAGE = '/og-image.jpg';
export const absUrl = (path: string) => (path.startsWith('http') ? path : SITE_URL + path);
